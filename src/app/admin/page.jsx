"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Package,
  ShoppingBag,
  Plus,
  Trash2,
  Edit3,
  Key,
  RefreshCw,
  X,
} from "lucide-react";
import { productsApi, ordersApi, ApiError } from "@/lib/api";
import StatusToast from "@/components/ui/StatusToast";
import { useBakeryStore } from "@/store/useBakeryStore";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminPage() {
  const [adminSecret, setAdminSecret] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("orders");

  const adminProducts = useBakeryStore((state) => state.adminProducts);
  const adminProductLoaded = useBakeryStore((state) => state.adminProductLoaded);
  const adminProductLoading = useBakeryStore((state) => state.adminProductLoading);
  const fetchAdminProducts = useBakeryStore((state) => state.fetchAdminProducts);
  const fetchAdminProductDetail = useBakeryStore(
    (state) => state.fetchAdminProductDetail,
  );
  const adminOrders = useBakeryStore((state) => state.adminOrders);
  const adminOrderCache = useBakeryStore((state) => state.adminOrderCache);
  const adminOrderLoading = useBakeryStore((state) => state.adminOrderLoading);
  const fetchAdminOrders = useBakeryStore((state) => state.fetchAdminOrders);
  const cacheAdminOrders = useBakeryStore((state) => state.cacheAdminOrders);
  const upsertAdminProduct = useBakeryStore((state) => state.upsertAdminProduct);
  const replaceAdminProducts = useBakeryStore((state) => state.replaceAdminProducts);
  const removeAdminProduct = useBakeryStore((state) => state.removeAdminProduct);
  const updateAdminOrder = useBakeryStore((state) => state.updateAdminOrder);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Product Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    type: "cake",
    size: "",
    description: "",
    image_url: "",
    price: "",
    stock: "",
    max_purchasable_limit: "20",
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    const secret = adminSecret.trim();
    if (!secret) return;

    setLoading(true);
    setError("");

    try {
      const orders = await ordersApi.listAll(secret);
      cacheAdminOrders(secret, orders);
      setAdminSecret(secret);
      setIsAuthenticated(true);
    } catch {
      setError("That secret key is not valid.");
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setAdminSecret("");
    setIsAuthenticated(false);
  };

  const fetchData = useCallback(
    async (force = false) => {
      if (!adminSecret) return;
      setLoading(true);
      setError("");

      try {
        const [prodData, ordData] = await Promise.all([
          fetchAdminProducts(force),
          fetchAdminOrders(adminSecret, force),
        ]);

      if (!Array.isArray(prodData)) {
        throw new Error("Could not load products.");
      }

      if (!Array.isArray(ordData)) {
        throw new Error("Could not load orders.");
      }
      } catch (err) {
        const unauthorized = err instanceof ApiError && err.status === 401;
        setError(unauthorized ? "That secret key is not valid." : "");
        setNotice({
          status: "error",
          message: unauthorized
            ? "Your admin session is no longer valid."
            : "Could not load the admin data.",
        });
        if (err instanceof ApiError && err.status === 401) {
          setIsAuthenticated(false);
          setAdminSecret("");
        }
      } finally {
        setLoading(false);
      }
    },
    [adminSecret, fetchAdminOrders, fetchAdminProducts],
  );

  useEffect(() => {
    if (!isAuthenticated) return;

    const hasCachedProducts = adminProductLoaded;
    const hasCachedOrders = Boolean(adminOrderCache[adminSecret]);

    if (hasCachedProducts && hasCachedOrders) {
      return;
    }

    queueMicrotask(fetchData);
    let timeoutId;
    const resetInactivityTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setNotice({ status: "error", message: "You were logged out for inactivity." });
        handleLogout();
      }, 2 * 60 * 1000);
    };
    const activityEvents = ["mousedown", "keydown", "touchstart", "scroll"];
    activityEvents.forEach((event) =>
      window.addEventListener(event, resetInactivityTimer),
    );
    resetInactivityTimer();

    return () => {
      clearTimeout(timeoutId);
      activityEvents.forEach((event) =>
        window.removeEventListener(event, resetInactivityTimer),
      );
    };
  }, [adminOrderCache, adminProductLoaded, adminSecret, fetchData, isAuthenticated]);

  useEffect(() => {
    if (!notice) return;
    const timeoutId = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timeoutId);
  }, [notice]);

  // Product CRUD
  const openProductModal = async (product = null) => {
    if (product) {
      try {
        const fullProduct = await fetchAdminProductDetail(product.id);
        setEditingProduct(fullProduct);
        setFormData({
          name: fullProduct.name || "",
          type: fullProduct.type || "cake",
          size: Array.isArray(fullProduct.size)
            ? fullProduct.size.join(", ")
            : fullProduct.size || "",
          description: fullProduct.description || "",
          image_url: fullProduct.image_url || "",
          price: fullProduct.price || "",
          stock: fullProduct.stock || "",
          max_purchasable_limit: fullProduct.max_purchasable_limit || "20",
        });
      } catch {
        setNotice({ status: "error", message: "Could not load product details." });
        return;
      }
    } else {
      setEditingProduct(null);
      setFormData({
        name: "",
        type: "cake",
        size: "",
        description: "",
        image_url: "",
        price: "",
        stock: "",
        max_purchasable_limit: "20",
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...formData,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock, 10),
      max_purchasable_limit: parseInt(formData.max_purchasable_limit, 10),
        size: formData.size.trim() ? [formData.size.trim()] : [],
        is_active: editingProduct ? editingProduct.is_active : true,
      };

    const previousProducts = adminProducts;
    const optimisticId = editingProduct?.id || `optimistic-${Date.now()}`;
    const optimisticProduct = {
      ...(editingProduct || {}),
      ...payload,
      id: optimisticId,
    };
    upsertAdminProduct(optimisticProduct);

    try {
        const savedProduct = editingProduct
          ? await productsApi.update(editingProduct.id, payload, adminSecret)
          : await productsApi.create(payload, adminSecret);
        const resolvedProduct = savedProduct?.product || savedProduct;
        if (resolvedProduct?.id) {
          if (!editingProduct) removeAdminProduct(optimisticId);
          upsertAdminProduct(resolvedProduct);
        }

      setIsModalOpen(false);
      setNotice({ status: "success", message: "Product saved successfully." });
    } catch (err) {
      replaceAdminProducts(previousProducts);
      setNotice({ status: "error", message: "Could not save the product." });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    const previousProducts = adminProducts;
    removeAdminProduct(id);
    try {
      await productsApi.remove(id, adminSecret);
      setNotice({ status: "success", message: "Product removed successfully." });
    } catch (err) {
      replaceAdminProducts(previousProducts);
      setNotice({ status: "error", message: "Could not remove the product." });
    }
  };

  const requestDeleteProduct = (product) => setDeleteTarget(product);

  // Order Status Updates
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const previousOrders = adminOrders;
    updateAdminOrder(orderId, { status: newStatus });
    try {
      await ordersApi.updateStatus(orderId, newStatus, adminSecret);
      setNotice({ status: "success", message: "Order status updated." });
    } catch (err) {
      useBakeryStore.getState().replaceAdminOrders(previousOrders);
      setNotice({ status: "error", message: "Could not update the order status." });
    }
  };

  // Login Gate
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4 font-semibold text-[#7C5B5E]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl border-2 border-[#DBE4EA] bg-[#FDFDFD] p-8 shadow-sm"
        >
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#F2E4E3]">
              <Key className="size-7 text-[#7C5B5E]" />
            </div>
            <h1 className="text-2xl font-bold text-[#7C5B5E]">Admin Login</h1>
            <p className="mt-1 text-sm text-[#7C5B5E]/70">
              Enter secret key to access bakery management
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-center text-sm font-bold text-red-600">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#7C5B5E]">
                Secret Key
              </label>
              <input
                type="password"
                required
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                placeholder="Enter BAKERY_ADMIN_SECRET"
                className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-4 py-3 text-[#7C5B5E] outline-none transition-colors focus:border-[#FF7E6B]"
              />
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-full bg-[#FF7E6B] py-3.5 text-base font-bold text-white transition-all hover:bg-[#FF8370]"
            >
              Access Dashboard
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="container mx-auto min-h-screen px-4 py-8 font-semibold text-[#7C5B5E]">
      {/* Top Header */}
      <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b-2 border-[#DBE4EA]/60 pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#7C5B5E]">Admin Control</h1>
          <p className="text-sm text-[#7C5B5E]/70">
            Manage bakery products, live orders, and stock limits
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchData(true)}
            disabled={loading}
            className="flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#DBE4EA] bg-[#F8F3EE] px-4 py-2 text-sm font-bold text-[#7C5B5E] transition-colors hover:bg-[#DBE4EA]"
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            onClick={handleLogout}
            className="cursor-pointer rounded-full bg-[#F2E4E3] px-4 py-2 text-sm font-bold text-[#7C5B5E] transition-colors hover:bg-red-100 hover:text-red-600"
          >
            Lock Dashboard
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex border-b-2 border-[#DBE4EA]">
        <button
          onClick={() => setActiveTab("orders")}
          className={`flex cursor-pointer items-center gap-2.5 border-b-4 px-6 py-3 text-lg font-bold transition-all ${
            activeTab === "orders"
              ? "border-[#FF7E6B] text-[#FF7E6B]"
              : "border-transparent text-[#7C5B5E]/60 hover:text-[#7C5B5E]"
          }`}
        >
          <ShoppingBag className="size-5" />
          Orders ({adminOrders.length})
        </button>

        <button
          onClick={() => setActiveTab("products")}
          className={`flex cursor-pointer items-center gap-2.5 border-b-4 px-6 py-3 text-lg font-bold transition-all ${
            activeTab === "products"
              ? "border-[#FF7E6B] text-[#FF7E6B]"
              : "border-transparent text-[#7C5B5E]/60 hover:text-[#7C5B5E]"
          }`}
        >
          <Package className="size-5" />
          Products ({adminProducts.length})
        </button>
      </div>

      {/* ORDERS TAB */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {adminOrders.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#DBE4EA] py-16 text-center text-[#7C5B5E]/60">
              No orders found.
            </div>
          ) : (
            <div className="grid gap-4">
              {adminOrders.map((order) => {
                const statusColors = {
                  placed: "bg-amber-100 text-amber-800 border-amber-300",
                  preparing: "bg-blue-100 text-blue-800 border-blue-300",
                  completed:
                    "bg-emerald-100 text-emerald-800 border-emerald-300",
                  cancelled: "bg-red-100 text-red-800 border-red-300",
                };

                return (
                  <div
                    key={order.id}
                    className="flex flex-col gap-4 rounded-2xl border-2 border-[#DBE4EA] bg-[#FDFDFD] p-6 shadow-sm md:flex-row md:items-center md:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-lg font-bold text-[#FF7E6B]">
                          {order.order_number}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-0.5 text-xs font-bold capitalize ${
                            statusColors[order.status] || "bg-gray-100"
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className="text-xs text-[#7C5B5E]/60">
                          {new Date(order.created_at).toLocaleString()}
                        </span>
                      </div>

                      <div className="text-sm font-bold text-[#7C5B5E]">
                        {order.customer_name} • {order.phone}
                      </div>
                      <div className="text-xs text-[#7C5B5E]/80">
                        {order.address}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 pt-2">
                        {order.items?.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg bg-[#F8F3EE] px-3 py-1 text-xs font-bold text-[#7C5B5E]"
                          >
                            {item.product?.name || item.product_id} × {item.quantity}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-3 border-t-2 border-[#DBE4EA] pt-4 md:items-end md:border-t-0 md:pt-0">
                      <div className="text-xl font-bold text-[#FF7E6B]">
                        Rs. {Number(order.total_price).toFixed(2)}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(order.id, e.target.value)
                          }
                          className="cursor-pointer rounded-full border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-1.5 text-xs font-bold text-[#7C5B5E] outline-none"
                        >
                          <option value="placed">Placed</option>
                          <option value="preparing">Preparing</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              onClick={() => openProductModal()}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-[#FF7E6B] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#FF8370]"
            >
              <Plus className="size-5" />
              Add New Product
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {adminProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#DBE4EA] bg-[#FDFDFD] p-5 shadow-sm"
              >
                <div>
                  <div className="relative mb-4 h-40 w-full overflow-hidden rounded-xl border-2 border-[#DBE4EA]/50 bg-[#DBE4EA]/20">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[#7C5B5E]/50">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#7C5B5E]">
                      {product.name}
                    </h3>
                    <span className="rounded-full bg-[#F2E4E3] px-2.5 py-0.5 text-xs font-bold uppercase text-[#7C5B5E]">
                      {product.type}
                    </span>
                  </div>

                  {product.size && (
                    <span className="mt-1 inline-block text-xs font-bold text-[#FF7E6B]">
                      Size: {product.size}
                    </span>
                  )}

                  <p className="mt-2 text-xs text-[#7C5B5E]/70 line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="mt-4 border-t-2 border-[#DBE4EA]/60 pt-4">
                  <div className="mb-3 flex items-center justify-between text-sm">
                    <span className="text-lg font-bold text-[#FF7E6B]">
                      Rs. {Number(product.price).toFixed(2)}
                    </span>
                    <span className="text-xs font-bold text-[#7C5B5E]">
                      Stock: {product.stock} | Max/Order:{" "}
                      {product.max_purchasable_limit}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openProductModal(product)}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#DBE4EA] bg-[#F8F3EE] py-2 text-xs font-bold text-[#7C5B5E] hover:bg-[#DBE4EA]"
                    >
                      <Edit3 className="size-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => requestDeleteProduct(product)}
                      className="cursor-pointer rounded-full border-2 border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRODUCT DIALOG / MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border-2 border-[#7C5B5E] bg-[#FDFDFD] p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#DBE4EA] pb-3">
              <h2 className="text-xl font-bold text-[#7C5B5E]">
                {editingProduct ? "Edit Product" : "Create Product"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1 text-[#7C5B5E] hover:bg-[#F8F3EE]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#7C5B5E]">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-2 text-sm text-[#7C5B5E] outline-none focus:border-[#FF7E6B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#7C5B5E]">
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-2 text-sm text-[#7C5B5E] outline-none focus:border-[#FF7E6B]"
                  >
                    <option value="cake">Cake</option>
                    <option value="muffin">Muffin</option>
                    <option value="cookie">Cookie</option>
                    <option value="pastry">Pastry</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#7C5B5E]">
                    Size (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1lb, 2lb"
                    value={formData.size}
                    onChange={(e) =>
                      setFormData({ ...formData, size: e.target.value })
                    }
                    className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-2 text-sm text-[#7C5B5E] outline-none focus:border-[#FF7E6B]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#7C5B5E]">
                  Image URL
                </label>
                <input
                  type="text"
                  placeholder="/images/cake.jpg"
                  value={formData.image_url}
                  onChange={(e) =>
                    setFormData({ ...formData, image_url: e.target.value })
                  }
                  className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-2 text-sm text-[#7C5B5E] outline-none focus:border-[#FF7E6B]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#7C5B5E]">
                    Price (Rs)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-2 text-sm text-[#7C5B5E] outline-none focus:border-[#FF7E6B]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#7C5B5E]">
                    Stock
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                    className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-2 text-sm text-[#7C5B5E] outline-none focus:border-[#FF7E6B]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#7C5B5E]">
                    Max / Phone
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.max_purchasable_limit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        max_purchasable_limit: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-2 text-sm text-[#7C5B5E] outline-none focus:border-[#FF7E6B]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#7C5B5E]">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full rounded-xl border-2 border-[#DBE4EA] bg-[#F8F3EE] px-3 py-2 text-sm text-[#7C5B5E] outline-none focus:border-[#FF7E6B]"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 cursor-pointer rounded-full border-2 border-[#DBE4EA] bg-[#F8F3EE] py-2.5 text-sm font-bold text-[#7C5B5E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 cursor-pointer rounded-full bg-[#FF7E6B] py-2.5 text-sm font-bold text-white hover:bg-[#FF8370]"
                >
                  {loading ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogTitle>Delete product?</DialogTitle>
          <p className="text-sm text-[#7C5B5E]/70">
            This will remove {deleteTarget?.name || "this product"} from the menu.
          </p>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-full border-2 border-[#DBE4EA] px-4 py-2 text-sm font-bold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                const id = deleteTarget?.id;
                setDeleteTarget(null);
                if (id) handleDeleteProduct(id);
              }}
              className="rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white"
            >
              Delete
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <StatusToast status={notice?.status} message={notice?.message} />
    </div>
  );
}
