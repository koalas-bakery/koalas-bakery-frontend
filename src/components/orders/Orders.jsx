"use client";

import { CheckCircle, ChefHat, PackageSearch, Truck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OrderStatusPage() {
  // Mock data - replace with actual db fetch later
  const orderNumber = "#ORD-99382";
  const currentStep = 2; // 1: Placed, 2: Baking, 3: Delivering, 4: Done

  const steps = [
    { id: 1, label: "Order Placed", icon: PackageSearch },
    { id: 2, label: "Baking Now", icon: ChefHat },
    { id: 3, label: "Out for Delivery", icon: Truck },
    { id: 4, label: "Delivered", icon: CheckCircle },
  ];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FDFDFD] p-6">
      <div className="w-full max-w-2xl rounded-3xl bg-[#F8F3EE] p-8 md:p-12 text-center shadow-sm">
        <h1 className="mb-2 font-display text-3xl font-bold text-[#7C5B5E]">
          Track Your Order
        </h1>
        <p className="mb-12 font-bold text-[#7C5B5E]/60">
          Order ID: {orderNumber}
        </p>

        {/* Progress Tracker */}
        <div className="relative mb-12 flex justify-between">
          {/* Background Track line */}
          <div className="absolute left-0 top-1/2 -z-10 h-1 w-full -translate-y-1/2 bg-[#DBE4EA]" />

          {/* Active Track line (adjust width based on currentStep) */}
          <div
            className="absolute left-0 top-1/2 -z-10 h-1 -translate-y-1/2 bg-[#FF8370] transition-all duration-500"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          />

          {steps.map((step) => {
            const Icon = step.icon;
            const isActive = step.id <= currentStep;
            const isCurrent = step.id === currentStep;

            return (
              <div key={step.id} className="flex flex-col items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-4 transition-colors duration-300 ${
                    isActive
                      ? "border-[#FF8370] bg-[#FF8370] text-white"
                      : "border-[#DBE4EA] bg-white text-[#DBE4EA]"
                  } ${isCurrent ? "scale-110 shadow-lg shadow-[#FF8370]/30" : ""}`}
                >
                  <Icon size={20} strokeWidth={isActive ? 3 : 2} />
                </div>
                <span
                  className={`text-xs font-bold md:text-sm ${
                    isActive ? "text-[#7C5B5E]" : "text-[#7C5B5E]/40"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6 text-left border-2 border-[#DBE4EA]/50">
          <h3 className="mb-2 font-bold text-[#7C5B5E]">Estimated Delivery</h3>
          <p className="text-2xl font-bold text-[#FF8370]">
            Today, 4:30 PM - 5:00 PM
          </p>
        </div>

        <div className="mt-8">
          <Link href="/">
            <Button
              variant="ghost"
              className="font-bold text-[#7C5B5E] hover:bg-[#DBE4EA]/30"
            >
              Return to Menu
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
