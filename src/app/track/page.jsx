import { Suspense } from "react";
import TrackOrdersPage from "@/components/orders/trackOrders";

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <TrackOrdersPage />
    </Suspense>
  );
}
