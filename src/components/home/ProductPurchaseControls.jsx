"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { useShopStore, SHOP_ERROR_CODES } from "@/stores/useShopStore";

function isValidVariant(variant) {
  if (!variant || typeof variant !== "object") return false;

  const price = Number(variant.price);
  const stock = Number(variant.stock);
  const limit = Number(variant.max_purchasable_limit);

  return (
    typeof variant.id === "string" &&
    variant.id.length > 0 &&
    typeof variant.size === "string" &&
    variant.is_active !== false &&
    Number.isFinite(price) &&
    price >= 0 &&
    Number.isSafeInteger(stock) &&
    stock >= 0 &&
    Number.isSafeInteger(limit) &&
    limit > 0
  );
}

export default function ProductPurchaseControls({ product }) {
  const addToCart = useShopStore((state) => state.addToCart);
  const upsertProduct = useShopStore((state) => state.upsertProduct);
  const cart = useShopStore((state) => state.cart);

  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [readyProductId, setReadyProductId] = useState(null);
  const [registrationError, setRegistrationError] = useState(false);

  const variants = useMemo(() => {
    if (!Array.isArray(product?.product_variants)) return [];

    return product.product_variants
      .filter(isValidVariant)
      .map((variant) => ({
        ...variant,
        price: Number(variant.price),
        stock: Number(variant.stock),
        max_purchasable_limit: Number(variant.max_purchasable_limit),
      }))
      .sort((a, b) => a.price - b.price);
  }, [product?.product_variants]);

  const lowestPricedVariantId = variants[0]?.id ?? null;

  useEffect(() => {
    let cancelled = false;

    setReadyProductId(null);
    setRegistrationError(false);

    try {
      if (!product || typeof product.id !== "string" || !product.id) {
        throw new Error("Invalid product data.");
      }

      // Cache the full product without replacing other cached products.
      // This makes local cart operations possible without extra requests.
      upsertProduct(product);

      if (!cancelled) {
        setReadyProductId(product.id);
      }
    } catch (error) {
      console.error("Failed to register product details:", error);

      if (!cancelled) {
        setRegistrationError(true);

        toast.add({
          title: "Unable to prepare this product for purchase.",
          description: "Please refresh the page and try again.",
          type: "error",
        });
      }
    }

    return () => {
      cancelled = true;
    };
  }, [product, upsertProduct]);

  // Keep the current selection when possible. If a refreshed product no
  // longer contains that variant, fall back to the cheapest available one.
  useEffect(() => {
    if (!variants.some((variant) => variant.id === selectedVariantId)) {
      setSelectedVariantId(lowestPricedVariantId);
    }
  }, [variants, selectedVariantId, lowestPricedVariantId]);

  const selectedVariant =
    variants.find((variant) => variant.id === selectedVariantId) ??
    variants[0] ??
    null;

  const activeVariantId = selectedVariant?.id ?? null;
  const isProductActive = product?.is_active !== false;

  const existingCartItem = cart.find(
    (item) =>
      item.productId === product.id && item.variantId === activeVariantId,
  );

  const cartQuantity = existingCartItem?.quantity ?? 0;

  const validCartQuantity =
    Number.isSafeInteger(cartQuantity) && cartQuantity >= 0;

  const variantMaxQuantity = selectedVariant
    ? Math.min(selectedVariant.stock, selectedVariant.max_purchasable_limit)
    : 0;

  const remainingQuantity = validCartQuantity
    ? Math.max(variantMaxQuantity - cartQuantity, 0)
    : 0;

  const canAddToCart =
    readyProductId === product.id &&
    !registrationError &&
    isProductActive &&
    Boolean(selectedVariant) &&
    validCartQuantity &&
    Number.isSafeInteger(quantity) &&
    quantity > 0 &&
    remainingQuantity > 0 &&
    quantity <= remainingQuantity;

  function showAddError(error) {
    let message = "Failed to add this item. Please try again.";

    switch (error?.code) {
      case SHOP_ERROR_CODES.PRODUCT_NOT_FOUND:
        message =
          "Product information is unavailable. Please refresh the page.";
        break;

      case SHOP_ERROR_CODES.PRODUCT_UNAVAILABLE:
      case SHOP_ERROR_CODES.VARIANT_NOT_FOUND:
      case SHOP_ERROR_CODES.VARIANT_UNAVAILABLE:
        message = "This product or variant is no longer available.";
        break;

      case SHOP_ERROR_CODES.INVALID_QUANTITY:
        message = "Please select a valid quantity.";
        break;

      case SHOP_ERROR_CODES.OUT_OF_STOCK:
        message = "This item is currently out of stock.";
        break;

      case SHOP_ERROR_CODES.INSUFFICIENT_STOCK:
      case SHOP_ERROR_CODES.QUANTITY_LIMIT_EXCEEDED: {
        const allowed = Number.isSafeInteger(error?.availableQuantity)
          ? Math.max(error.availableQuantity - cartQuantity, 0)
          : 0;

        message =
          allowed > 0
            ? `You can add ${allowed} more of this item.`
            : "The maximum available quantity has been reached.";
        break;
      }

      case SHOP_ERROR_CODES.INVALID_PRODUCT_RESPONSE:
        message =
          "Product information could not be validated. Please refresh the page.";
        break;
    }

    toast.add({
      title: message,
      type: "error",
    });
  }

  function handleAddToCart() {
    if (!canAddToCart || !selectedVariant) {
      if (!validCartQuantity) {
        toast.add({
          title: "Your cart data appears invalid.",
          description: "Review your cart before adding more items.",
          type: "error",
        });
      }

      return;
    }

    try {
      addToCart(product.id, selectedVariant.id, quantity);

      toast.add({
        title: `${product.name} added to cart`,
        type: "success",
      });

      setQuantity(1);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
      showAddError(error);
    }
  }

  if (!isProductActive || !selectedVariant) {
    return (
      <p className="mt-8 font-medium">This product is currently unavailable.</p>
    );
  }

  return (
    <div className="mt-8">
      <p className="mb-2 text-sm font-medium">Size</p>

      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => (
          <button
            key={variant.id}
            type="button"
            aria-pressed={activeVariantId === variant.id}
            onClick={() => {
              setSelectedVariantId(variant.id);
              setQuantity(1);
            }}
            className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors sm:text-base"
            style={{
              backgroundColor:
                activeVariantId === variant.id
                  ? "#FFFFFF"
                  : "rgba(255,255,255,0.35)",
            }}
          >
            {variant.size}
          </button>
        ))}
      </div>

      <p className="mt-8 font-dynapuff text-3xl font-bold">
        Rs. {selectedVariant.price.toFixed(2)}
      </p>

      <div className="mt-8 flex items-center gap-3">
        <div className="flex shrink-0 items-center justify-center gap-1 rounded-full p-1 bg-white">
          <button
            type="button"
            disabled={quantity <= 1}
            onClick={() => setQuantity((current) => Math.max(current - 1, 1))}
            className="inline-flex select-none items-center justify-center rounded-full p-2 text-bakery-darkest transition-colors duration-200 hover:bg-[#FCE8E1] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
            aria-label="Decrease quantity"
          >
            <Minus className="size-4" />
          </button>

          <span className="w-6 text-center font-semibold" aria-live="polite">
            {quantity}
          </span>

          <button
            type="button"
            disabled={
              selectedVariant.stock <= 0 ||
              !validCartQuantity ||
              quantity >= remainingQuantity
            }
            onClick={() =>
              setQuantity((current) => Math.min(current + 1, remainingQuantity))
            }
            className="inline-flex select-none items-center justify-center rounded-full p-2 text-bakery-darkest transition-colors duration-200 hover:bg-[#DCEBF3] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
            aria-label="Increase quantity"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={!canAddToCart}
          onClick={handleAddToCart}
          className="flex-1 w-full cursor-pointer rounded-2xl bg-[#3E2723] px-6 py-4 text-sm md:text-base font-semibold text-bakery-bg transition-all duration-300 hover:-rotate-1 hover:shadow-[0_0_15px_rgba(62,39,35,0.2)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none"
        >
          {registrationError
            ? "Unavailable"
            : readyProductId !== product.id
              ? "Preparing..."
              : selectedVariant.stock <= 0
                ? "Out of stock"
                : !validCartQuantity
                  ? "Review cart"
                  : remainingQuantity <= 0
                    ? "Max limit reached"
                    : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
