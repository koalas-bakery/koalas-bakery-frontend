"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { useCartStore } from "./Cart";
import { useBakeryStore } from "@/store/useBakeryStore";
import { useUiStore } from "@/store/useUiStore";
import { Sparkles } from "lucide-react";

export default function Menu({ initialProducts = [] }) {
  const products = useBakeryStore((state) => state.products);
  const productLoaded = useBakeryStore((state) => state.productLoaded);
  const productLoading = useBakeryStore((state) => state.productLoading);
  const fetchProducts = useBakeryStore((state) => state.fetchProducts);
  const fetchProductDetail = useBakeryStore(
    (state) => state.fetchProductDetail,
  );
  const productMap = useBakeryStore((state) => state.productMap);
  const setProducts = useBakeryStore((state) => state.setProducts);
  const selectedItem = useUiStore((state) => state.selectedProduct);
  const openProduct = useUiStore((state) => state.openProduct);
  const closeProduct = useUiStore((state) => state.closeProduct);

  const [selectedSize, setSelectedSize] = useState("1lb");
  const [selectedType, setSelectedType] = useState("All");
  const [error, setError] = useState("");
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    if (initialProducts?.length && !productLoaded) {
      setProducts(initialProducts);
      return;
    }

    if (productLoaded || productLoading) return;

    fetchProducts().catch(() => {
      setError("The menu is temporarily unavailable.");
    });
  }, [
    fetchProducts,
    initialProducts,
    productLoaded,
    productLoading,
    setProducts,
  ]);

  // Dynamically extract unique product types
  const types = [
    "All",
    ...Array.from(new Set(products.map((item) => item.type).filter(Boolean))),
  ];

  // Replace your existing `const displayProducts = products;` with this:
  const displayProducts =
    selectedType === "All"
      ? products
      : products.filter((item) => item.type === selectedType);

  const selectProduct = async (product) => {
    const cachedProduct = productMap[product.id] || product;
    openProduct(cachedProduct);

    try {
      const details = await fetchProductDetail(product.id);
      openProduct({ ...cachedProduct, ...details });
    } catch {
      setError("This product is temporarily unavailable.");
    }
  };

  const closeModal = () => {
    closeProduct();
    setSelectedSize("1lb");
  };

  const handleAddToCart = () => {
    if (!selectedItem) return;

    addToCart({
      ...selectedItem,
      size: selectedItem.type === "cake" ? selectedSize : null,
      price:
        selectedItem.type === "cake" && selectedSize === "2lb"
          ? selectedItem.price * 2
          : selectedItem.price,
    });
    closeModal();
  };

  return (
    <section className="relative w-full bg-[#FFF7E9] px-6 py-24" id="menu">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          {/* Dynamic Title */}
          <h2 className="font-dynapuff text-3xl font-semibold text-[#5D2B1C] md:text-5xl capitalize">
            Our Signature Treats
          </h2>

          <div className="flex items-center justify-center gap-2 mt-6">
            <p className="text-[#A45B3D] font-fredoka font-medium text-base">
              Best you'll ever have!
            </p>
            <Sparkles className="size-5 text-[#E2944B]" />
          </div>

          {/* Product Type Options List */}
          {types.length > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {types.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`rounded-full px-5 py-2 text-base font-fredoka font-semibold capitalize transition-all cursor-pointer ${
                    selectedType === type
                      ? "bg-[#E2944B] text-white"
                      : " text-[#7C5B5E]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}
        </div>
        {error && (
          <p className="mb-6 text-center font-semibold text-red-600">{error}</p>
        )}

        {productLoading && displayProducts.length === 0 && (
          <p className="text-center font-semibold text-[#7C5B5E]">
            Loading menu...
          </p>
        )}

        <div className="grid grid-cols-2 gap-4 sm:gap-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-20">
          {displayProducts.map((item) => (
            <div
              key={item.id}
              onClick={() => selectProduct(item)}
              className="group flex flex-col overflow-hidden transition-all duration-200"
            >
              <div className="relative aspect-square md:aspect-[4/5] w-full bg-[#DBE4EA]/50 overflow-hidden rounded-4xl">
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#7C5B5E]/40 hover:scale-105 transition-transform duration-300">
                  [ Image: {item.name} ]
                </div>
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* Reduced padding and responsive text sizes for 2-col mobile screens */}
              <div className="flex flex-1 flex-col p-3 sm:p-5 text-center">
                <h3 className="font-dynapuff text-sm sm:text-xl font-medium text-[#5D2B1C] leading-tight">
                  {item.name}
                </h3>
                <p className="mt-auto pt-2 sm:pt-4 text-sm sm:text-lg font-fredoka font-semibold text-[#E2944B]">
                  Rs. {item.price.toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog
        open={!!selectedItem}
        onOpenChange={(open) => !open && closeModal()}
      >
        <DialogContent className="sm:max-w-4xl w-[95vw] md:w-full p-0 overflow-hidden rounded-3xl bg-[#FDFDFD] gap-0 [&>button]:hidden sm:rounded-3xl">
          {selectedItem && (
            <div className="relative flex w-full flex-col md:flex-row items-stretch md:h-[540px]">
              {/* Custom Close Button */}
              <button
                onClick={closeModal}
                className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#F8F3EE] text-[#7C5B5E] transition-colors hover:bg-[#DBE4EA] border-2 border-[#7C5B5E]"
              >
                <span className="font-bold">✕</span>
              </button>

              {/* Left: Full Height Portrait Image Container */}
              <div className="relative h-80 w-full md:h-full md:w-1/2 bg-[#DBE4EA]/50">
                <Image
                  src={selectedItem.image}
                  alt={selectedItem.name}
                  fill
                  priority
                  className="object-cover"
                />
              </div>

              {/* Right: Details Container */}
              <div className="flex w-full flex-col justify-between p-6 md:w-1/2 md:p-10 overflow-y-auto">
                <div>
                  <DialogTitle className="font-display text-2xl font-bold text-[#7C5B5E] md:text-3xl">
                    {selectedItem.name}
                  </DialogTitle>
                  <p className="mt-4 text-sm font-semibold leading-relaxed text-[#7C5B5E]/80">
                    {selectedItem.description}
                  </p>
                  {/* {selectedItem.size && (
                    <div className="mt-4 inline-block self-start px-3 py-1 text-xs font-bold rounded-full bg-[#F2E4E3] text-[#7C5B5E]">
                      {selectedItem.size}
                    </div>
                  )} */}
                  {/* Size selection for Cakes */}
                  {selectedItem.type === "cake" && (
                    <div className="mt-6">
                      <p className="mb-2 text-sm font-bold text-[#7C5B5E]">
                        Select Size:
                      </p>
                      <div className="flex gap-3">
                        {["1lb", "2lb"].map((size) => (
                          <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            className={`rounded-xl border-2 px-4 py-2 text-xs font-bold transition-all ${
                              selectedSize === size
                                ? "border-[#FF8370] bg-[#FF8370]/10 text-[#FF8370]"
                                : "border-[#DBE4EA] text-[#7C5B5E]/60 hover:border-[#7C5B5E]"
                            }`}
                          >
                            {size} Cake
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#DBE4EA]/50 pt-4">
                  <span className="text-3xl font-bold text-[#FF8370]">
                    Rs.{" "}
                    {(selectedItem.type === "cake" && selectedSize === "2lb"
                      ? selectedItem.price * 2
                      : selectedItem.price
                    ).toFixed(2)}
                  </span>
                  <Button
                    className="flex-1 cursor-pointer rounded-full bg-[#FF7E6B] px-6 py-2.5 font-bold text-white transition-all hover:-translate-y-[2px] hover:bg-[#FF7E6B]"
                    size="lg"
                    onClick={handleAddToCart}
                  >
                    Add to Cart
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
