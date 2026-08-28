import OrderStatusPage from "@/components/orders/Orders";
import { Suspense } from "react";

export default function Orders() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <OrderStatusPage />
    </Suspense>
  );
}
