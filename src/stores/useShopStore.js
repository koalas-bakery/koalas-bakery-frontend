import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { productsApi, cartApi } from "@/helpers/api";

export const SHOP_ERROR_CODES = {
  PRODUCT_NOT_FOUND: "PRODUCT_NOT_FOUND",
  PRODUCT_UNAVAILABLE: "PRODUCT_UNAVAILABLE",
  VARIANT_NOT_FOUND: "VARIANT_NOT_FOUND",
  VARIANT_UNAVAILABLE: "VARIANT_UNAVAILABLE",
  INVALID_QUANTITY: "INVALID_QUANTITY",
  OUT_OF_STOCK: "OUT_OF_STOCK",
  INSUFFICIENT_STOCK: "INSUFFICIENT_STOCK",
  QUANTITY_LIMIT_EXCEEDED: "QUANTITY_LIMIT_EXCEEDED",
  INVALID_PRODUCTS_RESPONSE: "INVALID_PRODUCTS_RESPONSE",
  INVALID_PRODUCT_RESPONSE: "INVALID_PRODUCT_RESPONSE",
  INVALID_CART_QUOTE: "INVALID_CART_QUOTE",
};

let productsRequest = null;
let cartQuoteRequestVersion = 0;

function shopError(code, message, details = {}) {
  const error = new Error(message);
  error.name = "ShopError";
  error.code = code;
  Object.assign(error, details);
  return error;
}

function normalizeProductSummaries(data) {
  if (!Array.isArray(data)) {
    throw shopError(
      SHOP_ERROR_CODES.INVALID_PRODUCTS_RESPONSE,
      "Invalid products response.",
    );
  }

  return data
    .filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        item.id &&
        typeof item.name === "string" &&
        typeof item.description === "string" &&
        typeof item.image_key === "string",
    )
    .map(({ id, name, description, image_key }) => ({
      id,
      name,
      description,
      image_key,
    }));
}

function normalizeVariant(variant) {
  if (!variant || typeof variant !== "object") return null;

  const price = Number(variant.price);
  const stock = Number(variant.stock);
  const limit = Number(variant.max_purchasable_limit);

  if (
    typeof variant.id !== "string" ||
    !variant.id ||
    typeof variant.size !== "string" ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isSafeInteger(stock) ||
    stock < 0 ||
    !Number.isSafeInteger(limit) ||
    limit <= 0
  ) {
    return null;
  }

  return { ...variant, price, stock, max_purchasable_limit: limit };
}

function normalizeProductDetails(data) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    typeof data.id !== "string" ||
    !data.id ||
    typeof data.name !== "string" ||
    typeof data.image_key !== "string" ||
    !Array.isArray(data.product_variants)
  ) {
    throw shopError(
      SHOP_ERROR_CODES.INVALID_PRODUCT_RESPONSE,
      "Invalid product response.",
    );
  }

  const variants = data.product_variants.map(normalizeVariant);
  if (variants.some((variant) => !variant)) {
    throw shopError(
      SHOP_ERROR_CODES.INVALID_PRODUCT_RESPONSE,
      "Invalid product variant data.",
    );
  }

  return { ...data, product_variants: variants };
}

function key(productId, variantId) {
  return `${productId}:${variantId}`;
}

function findVariant(product, variantId) {
  return product?.product_variants?.find((variant) => variant.id === variantId);
}

function availability(variant, quantity) {
  if (variant.stock === 0) return SHOP_ERROR_CODES.OUT_OF_STOCK;
  if (quantity > variant.stock) return SHOP_ERROR_CODES.INSUFFICIENT_STOCK;
  if (quantity > variant.max_purchasable_limit) {
    return SHOP_ERROR_CODES.QUANTITY_LIMIT_EXCEEDED;
  }
  return "AVAILABLE";
}

// A local projection of the cart. This NEVER makes an HTTP request.
// Existing quote metadata is retained if no more recent product data is available.
function projectCartQuote(cart, previousQuote, detailsById) {
  const oldItems = new Map(
    previousQuote.map((item) => [
      key(item.product_id, item.product_variant_id),
      item,
    ]),
  );

  const items = cart.map((entry) => {
    const old = oldItems.get(key(entry.productId, entry.variantId));
    const product = detailsById[entry.productId];
    const variant = findVariant(product, entry.variantId);

    if (product && variant) {
      const { product_variants: _variants, ...productInfo } = product;
      return {
        ...(old ?? {}),
        product_id: entry.productId,
        product_variant_id: entry.variantId,
        quantity: entry.quantity,
        product: productInfo,
        variant,
        status: availability(variant, entry.quantity),
        line_total: Number((variant.price * entry.quantity).toFixed(2)),
      };
    }

    if (old) {
      const price = Number(old.variant?.price);
      return {
        ...old,
        quantity: entry.quantity,
        line_total: Number.isFinite(price)
          ? Number((price * entry.quantity).toFixed(2))
          : old.line_total,
        // Don't turn a previously unavailable line into an available one.
        status: old.status === "AVAILABLE" ? "UNAVAILABLE" : old.status,
      };
    }

    return {
      product_id: entry.productId,
      product_variant_id: entry.variantId,
      quantity: entry.quantity,
      status: "UNAVAILABLE",
      product: null,
      variant: null,
      line_total: 0,
    };
  });

  const complete = items.every((item) => item.product && item.variant);
  return { items, complete };
}

function mergeQuotedVariant(detailsById, quoteItem) {
  const product = quoteItem?.product;
  const variant = normalizeVariant(quoteItem?.variant);
  if (!product || typeof product.id !== "string" || !product.id || !variant) {
    return detailsById;
  }

  const existing = detailsById[product.id];
  const variants = new Map(
    (existing?.product_variants ?? []).map((item) => [item.id, item]),
  );
  variants.set(variant.id, variant);

  try {
    const merged = normalizeProductDetails({
      ...(existing ?? {}),
      ...product,
      product_variants: [...variants.values()],
    });
    return { ...detailsById, [product.id]: merged };
  } catch {
    // Some quote responses contain only partial product metadata.
    // Keep the quote for display without corrupting the full-product cache.
    return detailsById;
  }
}

function assertPurchasable(detailsById, productId, variantId, quantity) {
  const product = detailsById[productId];
  if (!product) {
    throw shopError(
      SHOP_ERROR_CODES.PRODUCT_NOT_FOUND,
      "Product information is unavailable.",
    );
  }
  if (product.is_active === false) {
    throw shopError(
      SHOP_ERROR_CODES.PRODUCT_UNAVAILABLE,
      "This product is unavailable.",
    );
  }

  const variant = findVariant(product, variantId);
  if (!variant) {
    throw shopError(
      SHOP_ERROR_CODES.VARIANT_NOT_FOUND,
      "Product variant not found.",
    );
  }
  if (variant.is_active === false) {
    throw shopError(
      SHOP_ERROR_CODES.VARIANT_UNAVAILABLE,
      "This variant is unavailable.",
    );
  }

  const status = availability(variant, quantity);
  if (status !== "AVAILABLE") {
    throw shopError(
      status,
      status === SHOP_ERROR_CODES.OUT_OF_STOCK
        ? "This item is out of stock."
        : status === SHOP_ERROR_CODES.INSUFFICIENT_STOCK
          ? "There is not enough stock available."
          : "The maximum purchase limit has been reached.",
      {
        availableQuantity: Math.max(
          Math.min(variant.stock, variant.max_purchasable_limit),
          0,
        ),
      },
    );
  }
}

function commitCart(set, get, nextCart) {
  // An older in-flight quote must never overwrite more recent cart actions.
  cartQuoteRequestVersion += 1;
  const state = get();
  const projection = projectCartQuote(
    nextCart,
    state.cartQuote,
    state.productDetailsById,
  );

  set({
    cart: nextCart,
    cartQuote: projection.items,
    cartQuoteLoaded:
      nextCart.length === 0 || (state.cartQuoteLoaded && projection.complete),
    cartQuoteLoading: false,
    cartQuoteError: null,
  });
}

export const useShopStore = create(
  persist(
    (set, get) => ({
      // GET /api/products: lightweight summaries, held in memory across navigation.
      productSummaries: [],
      productsLoaded: false,
      productsLoading: false,
      productsError: null,

      // GET /api/products/:slug: separate in-memory details cache.
      productDetailsById: {},

      // Only IDs/quantities are persisted to localStorage.
      cart: [],

      // Last server quote, locally projected onto the current cart.
      cartQuote: [],
      cartQuoteLoaded: false,
      cartQuoteLoading: false,
      cartQuoteError: null,

      setServerProducts: (data) => {
        const summaries = normalizeProductSummaries(data);
        set({
          productSummaries: summaries,
          productsLoaded: true,
          productsLoading: false,
          productsError: null,
        });
      },

      fetchProducts: async (force = false) => {
        if (!force && get().productsLoaded) return get().productSummaries;
        if (productsRequest) return productsRequest;

        set({ productsLoading: true, productsError: null });
        productsRequest = (async () => {
          try {
            const response = await productsApi.all();
            const summaries = normalizeProductSummaries(response);
            set({
              productSummaries: summaries,
              productsLoaded: true,
              productsError: null,
            });
            return summaries;
          } catch (error) {
            set({ productsError: error });
            throw error;
          } finally {
            set({ productsLoading: false });
            productsRequest = null;
          }
        })();
        return productsRequest;
      },

      refreshProducts: () => get().fetchProducts(true),

      // Called when the server-fetched individual product reaches the client.
      upsertProduct: (data) => {
        const product = normalizeProductDetails(data);
        set((state) => {
          const productDetailsById = {
            ...state.productDetailsById,
            [product.id]: product,
          };
          const projection = projectCartQuote(
            state.cart,
            state.cartQuote,
            productDetailsById,
          );
          return {
            productDetailsById,
            cartQuote: projection.items,
            cartQuoteLoaded: state.cartQuoteLoaded,
          };
        });
        return product;
      },

      // Call explicitly when the cart initially loads, and again on checkout entry.
      // Cart mutations never invoke this action automatically.
      fetchCartQuote: async () => {
        const cartSnapshot = get().cart.map((item) => ({ ...item }));

        if (!cartSnapshot.length) {
          cartQuoteRequestVersion += 1;
          set({
            cartQuote: [],
            cartQuoteLoaded: true,
            cartQuoteLoading: false,
            cartQuoteError: null,
          });
          return [];
        }

        const version = ++cartQuoteRequestVersion;
        set({ cartQuoteLoading: true, cartQuoteError: null });

        try {
          const response = await cartApi.quote(
            cartSnapshot.map((item) => ({
              product_id: item.productId,
              product_variant_id: item.variantId,
              quantity: item.quantity,
            })),
          );

          if (version !== cartQuoteRequestVersion) return get().cartQuote;
          if (!response || !Array.isArray(response.items)) {
            throw shopError(
              SHOP_ERROR_CODES.INVALID_CART_QUOTE,
              "Invalid cart quote response.",
            );
          }

          const expected = new Set(
            cartSnapshot.map((i) => key(i.productId, i.variantId)),
          );
          const received = new Set();
          for (const item of response.items) {
            const itemKey = key(item?.product_id, item?.product_variant_id);
            if (
              !expected.has(itemKey) ||
              received.has(itemKey) ||
              item?.quantity !==
                cartSnapshot.find(
                  (i) => key(i.productId, i.variantId) === itemKey,
                )?.quantity ||
              typeof item?.status !== "string"
            ) {
              throw shopError(
                SHOP_ERROR_CODES.INVALID_CART_QUOTE,
                "Invalid cart quote item.",
              );
            }
            received.add(itemKey);
          }
          if (received.size !== expected.size) {
            throw shopError(
              SHOP_ERROR_CODES.INVALID_CART_QUOTE,
              "Incomplete cart quote.",
            );
          }

          set((state) => {
            let details = state.productDetailsById;
            for (const item of response.items) {
              details = mergeQuotedVariant(details, item);
            }
            return {
              cartQuote: response.items,
              productDetailsById: details,
              cartQuoteLoaded: true,
              cartQuoteLoading: false,
              cartQuoteError: null,
            };
          });
          return response.items;
        } catch (error) {
          if (version !== cartQuoteRequestVersion) return get().cartQuote;
          // Keep locally available cart information visible after a network failure.
          set({ cartQuoteLoading: false, cartQuoteError: error });
          throw error;
        }
      },

      addToCart: (productId, variantId, quantity = 1) => {
        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
          throw shopError(
            SHOP_ERROR_CODES.INVALID_QUANTITY,
            "Invalid quantity.",
          );
        }

        const { cart, productDetailsById } = get();
        const previous = cart.find(
          (item) =>
            item.productId === productId && item.variantId === variantId,
        );
        const nextQuantity = (previous?.quantity ?? 0) + quantity;
        if (!Number.isSafeInteger(nextQuantity)) {
          throw shopError(
            SHOP_ERROR_CODES.INVALID_QUANTITY,
            "Invalid quantity.",
          );
        }
        assertPurchasable(
          productDetailsById,
          productId,
          variantId,
          nextQuantity,
        );

        commitCart(
          set,
          get,
          previous
            ? cart.map((item) =>
                item.productId === productId && item.variantId === variantId
                  ? { ...item, quantity: nextQuantity }
                  : item,
              )
            : [...cart, { productId, variantId, quantity }],
        );
      },

      removeFromCart: (productId, variantId) => {
        const cart = get().cart;
        if (
          !cart.some(
            (item) =>
              item.productId === productId && item.variantId === variantId,
          )
        )
          return;
        commitCart(
          set,
          get,
          cart.filter(
            (item) =>
              !(item.productId === productId && item.variantId === variantId),
          ),
        );
      },

      incrementQuantity: (productId, variantId) => {
        get().addToCart(productId, variantId, 1);
      },

      decrementQuantity: (productId, variantId) => {
        const item = get().cart.find(
          (i) => i.productId === productId && i.variantId === variantId,
        );
        if (!item) return;
        get().setQuantity(productId, variantId, item.quantity - 1);
      },

      setQuantity: (productId, variantId, quantity) => {
        if (!Number.isSafeInteger(quantity) || quantity < 0) {
          throw shopError(
            SHOP_ERROR_CODES.INVALID_QUANTITY,
            "Invalid quantity.",
          );
        }
        if (quantity === 0) {
          get().removeFromCart(productId, variantId);
          return;
        }

        const { cart, productDetailsById } = get();
        const exists = cart.some(
          (item) =>
            item.productId === productId && item.variantId === variantId,
        );
        if (!exists) {
          throw shopError(
            SHOP_ERROR_CODES.PRODUCT_NOT_FOUND,
            "Cart item not found.",
          );
        }
        const existing = cart.find(
          (item) =>
            item.productId === productId && item.variantId === variantId,
        );
        // Allow reducing a previously quoted quantity even if stock or limits
        // have since dropped. Increases still require current product details.
        if (quantity > existing.quantity) {
          assertPurchasable(productDetailsById, productId, variantId, quantity);
        }

        commitCart(
          set,
          get,
          cart.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity }
              : item,
          ),
        );
      },

      clearCart: () => commitCart(set, get, []),

      getCartQuantity: (productId, variantId) =>
        get().cart.find(
          (item) =>
            item.productId === productId && item.variantId === variantId,
        )?.quantity ?? 0,
    }),
    {
      name: "koalas-bakery-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ cart: state.cart }),
      version: 1,
    },
  ),
);
