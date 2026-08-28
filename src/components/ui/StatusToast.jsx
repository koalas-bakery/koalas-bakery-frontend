"use client";

import { Check, X } from "lucide-react";

export default function StatusToast({ status, message }) {
  if (!status || !message) return null;

  const success = status === "success";
  const Icon = success ? Check : X;

  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-white shadow-lg ${
        success ? "bg-emerald-600" : "bg-red-600"
      }`}
    >
      <Icon className="size-4" />
      {message}
    </div>
  );
}
