import { create } from "zustand";
import { productsApi, ordersApi } from "@/lib/api";

const normalizeProduct = (product = {}) => {
  const image = product.image_url || product.image || "/products/default.avif";
  const size = Array.isArray(product.size) ? product.size[0] ?? "" : product.size ?? "";

  return {
    ...product,
    image,
    image_url: product.image_url || image,
    size,
  };
};

const mergeProduct = (current = {}, incoming = {}) => {
  const merged = {
    ...normalizeProduct(current),
    ...normalizeProduct(incoming),
    id: current.id ?? incoming.id,
  };

  return {
    ...merged,
    image: merged.image_url || merged.image || "/products/default.avif",
  };
};

export const useBakeryStore = create((set, get) => ({
      products: [],
      productMap: {},
      productLoading: false,
      productLoaded: false,
      productError: null,
      detailRequests: {},

      setProducts: (data) => {
        const normalizedProducts = Array.isArray(data) ? data.map(normalizeProduct) : [];
        const map = normalizedProducts.reduce((accumulator, product) => {
          accumulator[product.id] = product;
          return accumulator;
        }, {});

        set({
          products: normalizedProducts,
          productMap: map,
          productLoaded: true,
          productError: null,
        });

        return normalizedProducts;
      },

      fetchProducts: async (force = false) => {
        if (!force && (get().productLoading || get().productLoaded || get().products.length > 0)) {
          return get().products;
        }

        set({ productLoading: true, productError: null });

        try {
          const data = await productsApi.list();
          const normalizedProducts = Array.isArray(data) ? data.map(normalizeProduct) : [];
          const map = normalizedProducts.reduce((accumulator, product) => {
            accumulator[product.id] = product;
            return accumulator;
          }, {});

          set({
            products: normalizedProducts,
            productMap: map,
            productLoading: false,
            productLoaded: true,
            productError: null,
          });

          return normalizedProducts;
        } catch (error) {
          set({
            productLoading: false,
            productError: error?.message || "Could not load the menu.",
          });
          throw error;
        }
      },

      fetchProductDetail: async (id) => {
        const cached = get().productMap[id];
        if (cached && cached.hasFullDetails) {
          return cached;
        }

        if (get().detailRequests[id]) {
          return get().detailRequests[id];
        }

        const request = productsApi
          .get(id)
          .then((detail) => {
            const mergedProduct = mergeProduct(cached || {}, detail);
            const mergedProductWithDetails = { ...mergedProduct, hasFullDetails: true };

            set((state) => {
              const nextMap = {
                ...state.productMap,
                [id]: mergedProductWithDetails,
              };

              const nextProducts = state.products.some((product) => product.id === id)
                ? state.products.map((product) => (product.id === id ? mergedProductWithDetails : product))
                : [...state.products, mergedProductWithDetails];

              return {
                productMap: nextMap,
                products: nextProducts,
                detailRequests: { ...state.detailRequests, [id]: null },
              };
            });

            return mergedProductWithDetails;
          })
          .catch((error) => {
            set((state) => ({
              detailRequests: { ...state.detailRequests, [id]: null },
            }));
            throw error;
          });

        set((state) => ({
          detailRequests: { ...state.detailRequests, [id]: request },
        }));

        return request;
      },

      adminProducts: [],
      adminProductMap: {},
      adminProductLoading: false,
      adminProductLoaded: false,
      adminProductError: null,
      adminProductDetailRequests: {},

      replaceAdminProducts: (products) => {
        const normalizedProducts = Array.isArray(products)
          ? products.map(normalizeProduct)
          : [];
        const map = normalizedProducts.reduce((accumulator, product) => {
          accumulator[product.id] = product;
          return accumulator;
        }, {});

        set({
          adminProducts: normalizedProducts,
          adminProductMap: map,
          adminProductLoaded: true,
        });
      },

      upsertAdminProduct: (product) => {
        const normalizedProduct = normalizeProduct(product);
        set((state) => {
          const nextProducts = state.adminProducts.some(
            (currentProduct) => currentProduct.id === normalizedProduct.id,
          )
            ? state.adminProducts.map((currentProduct) =>
                currentProduct.id === normalizedProduct.id
                  ? { ...currentProduct, ...normalizedProduct }
                  : currentProduct,
              )
            : [...state.adminProducts, normalizedProduct];

          return {
            adminProducts: nextProducts,
            adminProductMap: {
              ...state.adminProductMap,
              [normalizedProduct.id]: normalizedProduct,
            },
            adminProductLoaded: true,
          };
        });
      },

      removeAdminProduct: (id) => {
        set((state) => {
          const nextProducts = state.adminProducts.filter((product) => product.id !== id);
          const nextMap = { ...state.adminProductMap };
          delete nextMap[id];

          return {
            adminProducts: nextProducts,
            adminProductMap: nextMap,
          };
        });
      },

      fetchAdminProducts: async (force = false) => {
        if (!force && (get().adminProductLoading || get().adminProductLoaded || get().adminProducts.length > 0)) {
          return get().adminProducts;
        }

        set({ adminProductLoading: true, adminProductError: null });

        try {
          const data = await productsApi.list();
          const normalizedProducts = Array.isArray(data) ? data.map(normalizeProduct) : [];
          const map = normalizedProducts.reduce((accumulator, product) => {
            accumulator[product.id] = product;
            return accumulator;
          }, {});

          set({
            adminProducts: normalizedProducts,
            adminProductMap: map,
            adminProductLoading: false,
            adminProductLoaded: true,
            adminProductError: null,
          });

          return normalizedProducts;
        } catch (error) {
          set({
            adminProductLoading: false,
            adminProductError: error?.message || "Could not load admin products.",
          });
          throw error;
        }
      },

      fetchAdminProductDetail: async (id) => {
        const cached = get().adminProductMap[id];
        if (cached && cached.hasFullDetails) {
          return cached;
        }

        if (get().adminProductDetailRequests[id]) {
          return get().adminProductDetailRequests[id];
        }

        const request = productsApi
          .get(id)
          .then((detail) => {
            const mergedProduct = mergeProduct(cached || {}, detail);
            const productWithDetails = { ...mergedProduct, hasFullDetails: true };

            set((state) => {
              const nextMap = {
                ...state.adminProductMap,
                [id]: productWithDetails,
              };

              const nextProducts = state.adminProducts.some((product) => product.id === id)
                ? state.adminProducts.map((product) => (product.id === id ? productWithDetails : product))
                : [...state.adminProducts, productWithDetails];

              return {
                adminProductMap: nextMap,
                adminProducts: nextProducts,
                adminProductDetailRequests: { ...state.adminProductDetailRequests, [id]: null },
              };
            });

            return productWithDetails;
          })
          .catch((error) => {
            set((state) => ({
              adminProductDetailRequests: { ...state.adminProductDetailRequests, [id]: null },
            }));
            throw error;
          });

        set((state) => ({
          adminProductDetailRequests: { ...state.adminProductDetailRequests, [id]: request },
        }));

        return request;
      },

      adminOrders: [],
      adminOrderCache: {},
      adminOrderLoading: false,
      adminOrderError: null,

      replaceAdminOrders: (orders) => set({ adminOrders: orders }),

      cacheAdminOrders: (secret, orders) =>
        set((state) => ({
          adminOrders: orders,
          adminOrderCache: {
            ...state.adminOrderCache,
            [secret.trim()]: orders,
          },
        })),

      updateAdminOrder: (id, updates) => {
        set((state) => ({
          adminOrders: state.adminOrders.map((order) =>
            order.id === id ? { ...order, ...updates } : order,
          ),
        }));
      },

      fetchAdminOrders: async (secret, force = false) => {
        const cacheKey = secret?.trim() || "";
        if (!cacheKey) return [];
        if (!force && get().adminOrderCache[cacheKey]) {
          return get().adminOrderCache[cacheKey];
        }

        set({ adminOrderLoading: true, adminOrderError: null });

        try {
          const orders = await ordersApi.listAll(cacheKey);
          set((state) => ({
            adminOrders: orders,
            adminOrderCache: { ...state.adminOrderCache, [cacheKey]: orders },
            adminOrderLoading: false,
            adminOrderError: null,
          }));
          return orders;
        } catch (error) {
          set({
            adminOrders: [],
            adminOrderLoading: false,
            adminOrderError: error?.message || "Could not load admin orders.",
          });
          throw error;
        }
      },
}));
