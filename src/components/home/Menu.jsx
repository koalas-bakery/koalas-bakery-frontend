// Menu.jsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { useCartStore } from "./Cart";
import { productsApi } from "@/lib/api";

const menuItems = [
  {
    id: 1,
    type: "cake",
    name: "Classic Brownies",
    description:
      "Rich, fudgy brownies generously drizzled with extra premium chocolate syrup. A gooey delight perfect for sweet cravings.",
    price: 1500,
    size: null,
    baseQuantity: 6,
    image: "/products/brownies.avif",
  },
  {
    id: 2,
    type: "cake",
    name: "Chocolate Chip Cookies",
    description:
      "Classic golden-baked cookies loaded with semi-sweet chocolate chips. Crispy on the edges with a perfectly chewy center.",
    price: 500,
    size: null,
    baseQuantity: 5,
    image: "/products/chocolate-chip-cookies.avif",
  },
  {
    id: 3,
    type: "cookie",
    name: "Double Chocolate Cookies",
    description:
      "Decadent dark chocolate chip cookies baked with a molten, rich chocolate fudge center that melts in your mouth.",
    price: 700,
    size: null,
    baseQuantity: 5,
    image: "/products/double-chocolate-cookies.avif",
  },
  {
    id: 4,
    type: "cookie",
    name: "Double Chocolate Oreo Cookies",
    description:
      "Decadent chocolate cookies stuffed with crushed Oreos for an ultimate crunch.",
    price: 600,
    size: null,
    baseQuantity: 5,
    image: "/products/double-chocolate-oreo-cookies.avif",
  },
  {
    id: 5,
    type: "muffin",
    name: "Classic Muffins",
    description:
      "Soft, fluffy vanilla bakery muffins crowned with freshly roasted, crushed pistachios for the perfect crunch.",
    price: 500,
    size: null,
    baseQuantity: 4,
    image: "/products/classic-muffins.avif",
  },
  {
    id: 6,
    type: "muffin",
    name: "Double Chocolate Muffins",
    description:
      "Double chocolate sponge muffins stuffed with a rich, gooey chocolate ganache center.",
    price: 700,
    size: null,
    baseQuantity: 4,
    image: "/products/double-chocolate-muffins.avif",
  },
  {
    id: 7,
    type: "cake",
    name: "Oreo Delight",
    description:
      "A rich, moist cake layered with signature cream and overloaded with Oreo chunks.",
    price: 2000,
    baseQuantity: 1,
    size: "1lb Cake",
    image: "/products/oreo-delight.avif",
  },
  {
    id: 8,
    type: "cake",
    name: "Koala's Cocoa Hug",
    description:
      "Our signature cocoa cake, delivering the warmest, richest chocolate experience.",
    price: 2200,
    baseQuantity: 1,
    size: "1lb Cake",
    image: "/products/cocoa-hug.avif",
  },
];

export default function Menu() {
  const [products, setProducts] = useState(menuItems);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedSize, setSelectedSize] = useState("1lb");
  const [error, setError] = useState("");
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    productsApi
      .list()
      .then((data) => {
        setProducts(
          data.map((product) => ({
            ...product,
            image: product.image_url,
            size: Array.isArray(product.size) ? product.size[0] : product.size,
          })),
        );
      })
      .catch(() => setError("The menu is temporarily unavailable."));
  }, []);

  const selectProduct = async (product) => {
    setSelectedItem(product);
    try {
      const details = await productsApi.getFull(product.id);
      setSelectedItem((current) => (current ? { ...current, ...details } : current));
    } catch {
      setError("This product is temporarily unavailable.");
    }
  };

  const closeModal = () => {
    setSelectedItem(null);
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
    <section className="relative w-full bg-[#FDFDFD] px-6 py-24" id="menu">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-bold text-[#7C5B5E] md:text-4xl">
            Our Menu
          </h2>
        </div>
        {error && <p className="mb-6 text-center font-semibold text-red-600">{error}</p>}

        <div className="grid grid-cols-2 gap-4 sm:gap-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {products.map((item) => (
            <div
              key={item.id}
              onClick={() => selectProduct(item)}
              className="group cursor-pointer flex flex-col overflow-hidden rounded-3xl bg-[#F8F3EE] transition-all duration-200 hover:-translate-y-1 shadow-sm"
            >
              <div className="relative aspect-square md:aspect-[4/5] w-full bg-[#DBE4EA]/50 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#7C5B5E]/40 group-hover:scale-105 transition-transform duration-300">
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
                <h3 className="font-display text-sm sm:text-lg font-bold text-[#7C5B5E] leading-tight">
                  {item.name}
                </h3>
                <p className="mt-auto pt-2 sm:pt-4 text-sm sm:text-lg font-bold text-[#FF8370]">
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
