"use client";

import { useCallback, useEffect, useState } from "react";
import { Lock, Package, ReceiptText, RefreshCw } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, adminApi } from "@/helpers/api";
import OrdersTab from "./Orders";
import ProductsTab from "./Products";

export default function Dashboard({ onLogout }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("orders");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(
    async (refresh = false) => {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const [productsData, ordersData] = await Promise.all([
          adminApi.products(),
          adminApi.orders(),
        ]);

        setProducts(Array.isArray(productsData) ? productsData : []);
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          toast.add({
            title: "Admin session expired",
            type: "error",
          });

          onLogout();
          return;
        }

        toast.add({
          title: refresh
            ? "Failed to refresh dashboard"
            : "Failed to load dashboard",
          type: "error",
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [onLogout],
  );

  const handleLogout = useCallback(async () => {
    onLogout();

    try {
      await adminApi.logout();
    } catch {
      // Session is already removed from the UI.
    }
  }, [onLogout]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const timeoutId = setTimeout(
      () => {
        toast.add({
          title: "Session expired",
          type: "error",
        });

        onLogout();
      },
      30 * 60 * 1000,
    );

    return () => clearTimeout(timeoutId);
  }, [onLogout]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="size-6 sm:size-7 text-bakery-darkest" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white px-4 font-fredoka text-bakery-darker xs:px-6 pt-28 sm:pt-36 pb-10 md:px-10 lg:px-16 2xl:px-26">
      <div className="mb-4 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-dynapuff text-3xl font-bold">
            Admin Control
          </h1>

          <p className="mt-2 text-base font-medium text-[#7C5B5E]/80">
            Manage bakery products, live orders, and stock limits
          </p>
        </div>

        <div className="flex items-center justify-end">
          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center p-3 bg-[#F8aD5DD] text-[#3A2218] rounded-full hover:bg-[#DCEBF3] hover:-rotate-3 hover:shadow-[0_0_15px_rgba(220,235,243,0.6)] cursor-pointer transition-all duration-300 w-fit mr-3"
          >
            <RefreshCw
              strokeWidth={1.8}
              className={`size-5 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>

          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center p-3 bg-[#F8aD5DD] text-[#3A2218] rounded-full hover:-rotate-3 hover:shadow-[0_0_15px_rgba(239,68,68,0.15)] cursor-pointer transition-all duration-300 w-fit hover:border-red-300/20 hover:bg-red-100"
          >
            <Lock className="size-5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-start xs:justify-start gap-2">
        <button
          onClick={() => setActiveTab("orders")}
          className={`flex items-center justify-center gap-1.5 rounded-full px-5 py-2 text-base font-medium capitalize transition-all cursor-pointer ${
            activeTab === "orders"
              ? "bg-[#E2944B] text-white border-2 border-transparent"
              : "border-2 border-[#7C5B5E]/10 text-[#7C5B5E]"
          }`}
        >
          <ReceiptText className="size-4" />
          Orders ({orders.length})
        </button>

        <button
          onClick={() => setActiveTab("products")}
          className={`flex items-center justify-center gap-1.5 rounded-full px-5 py-2 text-base font-medium capitalize transition-all cursor-pointer ${
            activeTab === "products"
              ? "bg-[#E2944B] text-white border-2 border-transparent"
              : "border-2 border-[#7C5B5E]/10 text-[#7C5B5E]"
          }`}
        >
          <Package className="size-4" />
          Products ({products.length})
        </button>
      </div>

      {activeTab === "orders" ? (
        <OrdersTab
          orders={orders}
          onOrdersChange={setOrders}
          onLogout={onLogout}
        />
      ) : (
        <ProductsTab
          products={products}
          onProductsChange={setProducts}
          onLogout={onLogout}
        />
      )}
    </div>
  );
}
