"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { ApiError, adminApi } from "@/helpers/api";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "../ui/switch";
import { Spinner } from "../ui/spinner";
import ImageCropper from "./ImageCropper";

const EMPTY_VARIANT = {
  variant_id: null,
  size: "",
  price: "",
  stock: "",
  max_purchasable_limit: "",
  is_active: true,
};

const EMPTY_FORM = {
  name: "",
  type: "",
  accent_color: "",
  description: "",
  image_key: "",
  is_active: true,
  variants: [{ ...EMPTY_VARIANT }],
};

export default function ProductsTab({ products, onProductsChange, onLogout }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [sortOrder, setSortOrder] = useState("Low Stock/Out of stock");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);

  const validateProductFields = () => {
    const name = formData.name.trim();
    const description = formData.description.trim();
    const type = formData.type.trim();
    const accent_color = formData.accent_color.trim();

    if (name.length < 3 || name.length > 35) {
      toast.add({
        title: "Product name must be 3–35 characters",
        type: "error",
      });
      return false;
    }

    if (description.length < 30 || description.length > 90) {
      toast.add({
        title: "Description must be 30–90 characters",
        type: "error",
      });
      return false;
    }

    if (!editingProduct && !imageFile) {
      toast.add({
        title: "Product image is required",
        type: "error",
      });
      return false;
    }

    if (type.length < 3 || type.length > 12) {
      toast.add({
        title: "Product type must be 3–12 characters",
        type: "error",
      });
      return false;
    }

    if (!/^#[0-9A-Fa-f]{6}$/.test(accent_color)) {
      toast.add({
        title: "Accent Color must be a valid hex code",
        type: "error",
      });
      return false;
    }

    return true;
  };

  const validateVariants = () => {
    if (!formData.variants.length) {
      toast.add({
        title: "At least one variant is required",
        type: "error",
      });
      return false;
    }

    for (const variant of formData.variants) {
      // // Existing inactive variant can remain inactive.
      // if (editingProduct && variant.variant_id && !variant.is_active) {
      //   continue;
      // }

      const size = variant.size.trim();
      const price = Number(variant.price);
      const stock = Number(variant.stock);
      const limit = Number(variant.max_purchasable_limit);

      if (size.length < 1 || size.length > 20) {
        toast.add({
          title: "Variant size must be 1–20 characters",
          type: "error",
        });
        return false;
      }

      if (
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isInteger(Math.round(price * 100))
      ) {
        toast.add({
          title: "Enter a valid price",
          type: "error",
        });
        return false;
      }

      if (!Number.isInteger(stock) || stock < 0) {
        toast.add({
          title: "Enter a valid stock amount",
          type: "error",
        });
        return false;
      }

      if (!Number.isInteger(limit) || limit <= 0) {
        toast.add({
          title: "Enter a valid purchase limit",
          type: "error",
        });
        return false;
      }
    }

    if (!formData.variants.some((variant) => variant.is_active)) {
      toast.add({
        title: "At least one active variant is required",
        type: "error",
      });
      return false;
    }

    return true;
  };

  const buildCreatePayload = () => ({
    name: formData.name,
    description: formData.description,
    type: formData.type,
    accent_color: formData.accent_color,
    variants: formData.variants.map((variant) => ({
      size: variant.size,
      price: Number(variant.price),
      stock: Number(variant.stock),
      max_purchasable_limit: Number(variant.max_purchasable_limit),
    })),
  });

  const buildUpdatePayload = () => {
    const payload = {};

    if (formData.name !== editingProduct.name) {
      payload.name = formData.name;
    }

    if (formData.description !== editingProduct.description) {
      payload.description = formData.description;
    }

    if (formData.type !== editingProduct.type) {
      payload.type = formData.type;
    }

    if (formData.is_active !== editingProduct.is_active) {
      payload.is_active = formData.is_active;
    }

    const originalVariants = new Map(
      editingProduct.product_variants.map((variant) => [variant.id, variant]),
    );

    const variants = [];

    for (const variant of formData.variants) {
      // New variant
      if (!variant.variant_id) {
        variants.push({
          size: variant.size,
          price: Number(variant.price),
          stock: Number(variant.stock),
          max_purchasable_limit: Number(variant.max_purchasable_limit),
        });

        continue;
      }

      const original = originalVariants.get(variant.variant_id);

      if (!original) continue;

      const change = {
        variant_id: variant.variant_id,
      };

      if (variant.size !== original.size) {
        change.size = variant.size;
      }

      if (Number(variant.price) !== Number(original.price)) {
        change.price = Number(variant.price);
      }

      if (Number(variant.stock) !== Number(original.stock)) {
        change.stock = Number(variant.stock);
      }

      if (
        Number(variant.max_purchasable_limit) !==
        Number(original.max_purchasable_limit)
      ) {
        change.max_purchasable_limit = Number(variant.max_purchasable_limit);
      }

      if (variant.is_active !== original.is_active) {
        change.is_active = variant.is_active;
      }

      if (Object.keys(change).length > 1) {
        variants.push(change);
      }
    }

    if (variants.length) {
      payload.variants = variants;
    }

    return payload;
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();

    if (saving) return;

    const isEdit = Boolean(editingProduct);

    if (!validateProductFields()) return;
    if (!validateVariants()) return;

    const payload = isEdit ? buildUpdatePayload() : buildCreatePayload();

    if (isEdit && !imageFile && Object.keys(payload).length === 0) {
      toast.add({
        title: "No changes to save",
        type: "error",
      });
      return;
    }

    setSaving(true);

    try {
      let uploadedImageKey = null;

      if (imageFile) {
        const { upload_url, key } = await adminApi.uploadImage(
          imageFile.size,
          imageFile.type,
        );

        const uploadResponse = await fetch(upload_url, {
          method: "PUT",
          headers: {
            "Content-Type": imageFile.type,
          },
          body: imageFile,
        });

        if (!uploadResponse.ok) {
          throw new Error("IMAGE_UPLOAD_FAILED");
        }

        uploadedImageKey = key;

        payload.image_key = uploadedImageKey;

        if (isEdit) {
          payload.old_image_key = editingProduct.image_key;
        }
      }

      if (isEdit) {
        const updatedProduct = await adminApi.updateProduct(
          editingProduct.id,
          payload,
        );

        onProductsChange((current) =>
          current.map((product) =>
            product.id === editingProduct.id ? updatedProduct : product,
          ),
        );

        toast.add({
          title: "Product updated",
          type: "success",
        });
      } else {
        const createdProduct = await adminApi.createProduct(payload);

        onProductsChange((current) => [createdProduct, ...current]);

        toast.add({
          title: "Product created",
          type: "success",
        });
      }

      closeProductModal();
    } catch (error) {
      console.error(error);

      if (error instanceof ApiError) {
        if (error.status === 401) {
          toast.add({
            title: "Admin session expired",
            type: "error",
          });
          onLogout();
          return;
        }

        toast.add({
          title: error.message,
          type: "error",
        });

        return;
      }

      if (error instanceof Error && error.message === "IMAGE_UPLOAD_FAILED") {
        toast.add({
          title: "Failed to upload product image",
          type: "error",
        });
        return;
      }

      toast.add({
        title: isEdit ? "Failed to update product" : "Failed to create product",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData(EMPTY_FORM);
    setImageFile(null);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setImageFile(null);

    setFormData({
      name: product.name,
      type: product.type,
      accent_color: product.accent_color,
      description: product.description,
      image_key: product.image_key,
      is_active: product.is_active,
      variants: product.product_variants.map((variant) => ({
        variant_id: variant.id,
        size: String(variant.size),
        price: String(variant.price),
        stock: String(variant.stock),
        max_purchasable_limit: String(variant.max_purchasable_limit),
        is_active: variant.is_active,
      })),
    });

    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const closeProductModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setImageFile(null);
    setImagePreviewUrl(null);
    resetForm();
  };

  const updateProductField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateVariantField = (index, field, value) => {
    setFormData((current) => {
      const variants = [...current.variants];
      variants[index] = {
        ...variants[index],
        [field]: value,
      };

      return {
        ...current,
        variants,
      };
    });
  };

  const addVariant = () => {
    setFormData((current) => ({
      ...current,
      variants: [...current.variants, { ...EMPTY_VARIANT }],
    }));
  };

  const getActiveVariants = (product) =>
    (product.product_variants || []).filter((variant) => variant.is_active);

  const getDisplayPrice = (product) => {
    const variants = getActiveVariants(product);

    if (!variants.length) {
      return "0.00";
    }

    const min = Math.min(...variants.map((variant) => Number(variant.price)));

    return min.toFixed(2);
  };

  const displayedProducts = [...products].filter((product) => {
    if (sortOrder === "Inactive") {
      return !product.is_active;
    }

    return true;
  });

  if (sortOrder === "Low Stock/Out of stock") {
    displayedProducts.sort((a, b) => {
      const aStock = Math.min(
        ...a.product_variants
          .filter((variant) => variant.is_active)
          .map((variant) => variant.stock),
      );

      const bStock = Math.min(
        ...b.product_variants
          .filter((variant) => variant.is_active)
          .map((variant) => variant.stock),
      );

      return aStock - bStock;
    });
  }

  if (sortOrder === "Price (lowest to highest)") {
    displayedProducts.sort((a, b) => {
      const aPrice = Math.min(
        ...a.product_variants
          .filter((variant) => variant.is_active)
          .map((variant) => Number(variant.price)),
      );

      const bPrice = Math.min(
        ...b.product_variants
          .filter((variant) => variant.is_active)
          .map((variant) => Number(variant.price)),
      );

      return aPrice - bPrice;
    });
  }

  return (
    <>
      <div className="my-8 flex items-center justify-between">
        <Select value={sortOrder} onValueChange={setSortOrder}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>

          <SelectContent
            position="popper"
            alignItemWithTrigger={false}
            align="start"
          >
            <SelectGroup>
              <SelectItem value="Low Stock/Out of stock">
                Low Stock/Out of stock
              </SelectItem>

              <SelectItem value="Price (lowest to highest)">
                Price (lowest to highest)
              </SelectItem>

              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        {/* PRODUCT DIALOG */}
        <Dialog
          open={isModalOpen}
          onOpenChange={(open) => {
            if (!open) {
              closeProductModal();
            }
          }}
        >
          <DialogTrigger
            onClick={() => {
              openCreateModal();
            }}
            className="inline-flex items-center justify-center p-3 bg-[#F8aD5DD] text-[#3A2218] rounded-full hover:bg-[#DCEBF3] hover:-rotate-3 hover:shadow-[0_0_15px_rgba(220,235,243,0.6)] cursor-pointer transition-all duration-300 w-fit"
          >
            <Plus className="size-5" strokeWidth={2.5} />
          </DialogTrigger>

          <DialogContent className="font-fredoka font-medium text-[#552C1E] overflow-x-hidden sm:!max-w-xl">
            <DialogHeader>
              <DialogTitle className="font-dynapuff text-2xl font-semibold">
                {editingProduct ? "Edit Product" : "New Product"}
              </DialogTitle>
            </DialogHeader>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <form
                id="product-form"
                onSubmit={handleSaveProduct}
                className="space-y-4 p-1 font-medium text-base"
              >
                {/* NAME */}
                <div>
                  <label className="mb-1 block text-xs sm:text-sm">
                    Product Name
                  </label>

                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => updateProductField("name", e.target.value)}
                    className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                  />
                </div>

                {/* TYPE */}
                <div>
                  <label className="mb-1 block text-xs sm:text-sm">Type</label>

                  <input
                    type="text"
                    required
                    value={formData.type}
                    onChange={(e) => updateProductField("type", e.target.value)}
                    placeholder="e.g. cookies, brownies, cakes"
                    maxLength={12}
                    className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                  />
                </div>

                {/* IMAGE */}
                <div>
                  <label className="mb-1 block text-xs sm:text-sm">Image</label>

                  <ImageCropper
                    existingImageUrl={
                      imagePreviewUrl ||
                      (editingProduct
                        ? `${process.env.NEXT_PUBLIC_R2_URL}/${formData.image_key}`
                        : null)
                    }
                    onImageReady={(file, stats) => {
                      setImageFile(file); // Save it in your form state; upload on form submission.
                      setImagePreviewUrl(URL.createObjectURL(file));
                      console.log(stats);
                    }}
                    onError={(message) => console.error(message)}
                  />
                </div>

                {/* DESCRIPTION */}
                <div>
                  <label className="mb-1 block text-xs sm:text-sm">
                    Description
                  </label>

                  <textarea
                    rows="3"
                    required
                    value={formData.description}
                    onChange={(e) =>
                      updateProductField("description", e.target.value)
                    }
                    className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-shadow duration-300 focus:ring-2 focus:ring-[#c7c6c6]"
                  />
                </div>

                {/* accent color */}
                <div>
                  <label className="mb-1 block text-xs sm:text-sm">
                    Accent Color
                  </label>

                  <input
                    type="text"
                    required
                    value={formData.accent_color}
                    onChange={(e) =>
                      updateProductField("accent_color", e.target.value)
                    }
                    placeholder="choose a light pastel color hex code"
                    maxLength={7}
                    className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                  />
                </div>

                {editingProduct && (
                  <div className="flex items-center">
                    <label className="mr-2">Active</label>

                    <Switch
                      checked={formData.is_active}
                      onCheckedChange={(checked) =>
                        updateProductField("is_active", checked)
                      }
                    />
                  </div>
                )}

                {/* VARIANTS */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-lg font-semibold">Variants</label>

                    <div className="relative group">
                      <button
                        className="inline-flex items-center justify-center
                      rounded-lg border border-[#7C5B5E]/10 p-1.5 px-3
                      transition-colors hover:bg-slate-500/5"
                        onClick={addVariant}
                      >
                        <Plus className="size-4" strokeWidth={2} />
                        <span className="ml-1 text-sm">Add variant</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 pr-2">
                    {formData.variants.map((variant, index) => (
                      <div
                        key={variant.id || `new-${index}`}
                        className="rounded-xl border border-[#7C5B5E]/15 p-3"
                      >
                        <span className="text-sm">Variant {index + 1}</span>

                        <div className="grid grid-cols-2 gap-3 mt-4">
                          <div>
                            <label className="mb-1 block text-xs sm:text-sm">
                              Size
                            </label>

                            <input
                              type="text"
                              required
                              value={variant.size}
                              onChange={(e) =>
                                updateVariantField(
                                  index,
                                  "size",
                                  e.target.value,
                                )
                              }
                              placeholder="e.g. 1lb"
                              className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-xs sm:text-sm">
                              Price (Rs)
                            </label>

                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              required
                              value={variant.price}
                              onChange={(event) =>
                                updateVariantField(
                                  index,
                                  "price",
                                  event.target.value,
                                )
                              }
                              className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-xs sm:text-sm">
                              Stock
                            </label>

                            <input
                              type="number"
                              min="0"
                              step="1"
                              required
                              value={variant.stock}
                              onChange={(event) =>
                                updateVariantField(
                                  index,
                                  "stock",
                                  event.target.value,
                                )
                              }
                              className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-xs sm:text-sm">
                              Max Purchasable limit
                            </label>

                            <input
                              type="number"
                              min="1"
                              step="1"
                              required
                              value={variant.max_purchasable_limit}
                              onChange={(event) =>
                                updateVariantField(
                                  index,
                                  "max_purchasable_limit",
                                  event.target.value,
                                )
                              }
                              className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                            />
                          </div>

                          {variant.variant_id && (
                            <div className="flex items-center">
                              <label className="mr-2">Active</label>

                              <Switch
                                checked={variant.is_active}
                                onCheckedChange={(checked) =>
                                  updateVariantField(
                                    index,
                                    "is_active",
                                    checked,
                                  )
                                }
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            </div>
            <DialogFooter>
              <button
                type="submit"
                form="product-form"
                disabled={saving}
                className="w-full cursor-pointer rounded-xl bg-[#3E2723] px-6 py-3 text-sm md:text-base font-semibold text-white transition-all duration-300 hover:-rotate-1 hover:shadow-[0_0_15px_rgba(180,80,20,0.6)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none"
              >
                {saving ? (
                  <Spinner className="size-5 sm:size-6 text-white mx-auto" />
                ) : editingProduct ? (
                  "Update product"
                ) : (
                  "Add to menu"
                )}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* PRODUCTS */}
      <div className="grid grid-cols-2 gap-2 xs:grid-cols-2 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
        {displayedProducts.map((product) => {
          const activeVariants = getActiveVariants(product);

          return (
            <div
              key={product.id}
              className="flex flex-col transition-all duration-200 bg-white rounded-2xl p-1 sm:p-3"
            >
              {/* IMAGE */}
              <div
                onClick={() => openEditModal(product)}
                className="group relative aspect-square w-full cursor-pointer overflow-hidden rounded-xl bg-[#EAE0D5]"
              >
                <div className="pointer-events-none absolute inset-0 z-10 bg-black/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <Image
                  src={`${process.env.NEXT_PUBLIC_R2_URL}/${product.image_key}`}
                  alt={product.name}
                  fill
                  sizes="1px"
                  className="object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* CARD BODY */}
              <div className="flex flex-1 flex-col px-1 pt-5 text-left">
                <div className="flex items-baseline justify-between gap-2 text-lg lg:text-xl font-semibold sm:font-bold">
                  <h3 className="font-dynapuff leading-tight text-[#5D2B1C]">
                    {product.name}
                  </h3>

                  <span className="hidden shrink-0 text-[#E2944B] sm:block">
                    Rs. {getDisplayPrice(product)}
                  </span>
                </div>

                <span className="mt-1 block text-[#E2944B] sm:hidden text-base xs:text-lg lg:text-xl font-bold">
                  Rs. {getDisplayPrice(product)}
                </span>

                <div className="text-[#7C5B5E] mt-2 flex flex-col gap-3">
                  <p className="text-sm">
                    {activeVariants.length} active variant
                    {activeVariants.length > 1 ? "s" : ""}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-xs xl:text-sm font-fredoka font-semibold capitalize tracking-wide text-amber-800">
                      {product.type}
                    </span>

                    {!product.is_active && (
                      <span className="w-fit rounded-full border px-2.5 py-0.5 text-xs xl:text-sm font-fredoka font-semibold capitalize tracking-wide bg-red-100 text-red-800 border-red-200">
                        Inactive
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {displayedProducts.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center">
          <p className="font-medium text-base text-bakery-divider">
            No products found.
          </p>
        </div>
      )}
    </>
  );
}
