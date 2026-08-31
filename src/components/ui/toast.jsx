"use client";

import * as ToastPrimitive from "@radix-ui/react-toast";
import { X } from "lucide-react";
import { cn } from "@/utils/utils";

export function ToastProvider({ children }) {
  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {children}
      <ToastPrimitive.Viewport className="fixed bottom-0 left-1/2 z-[100] flex w-full max-w-md -translate-x-1/2 flex-col gap-2 p-4 outline-none" />
    </ToastPrimitive.Provider>
  );
}

export function Toast({ className, variant = "default", ...props }) {
  return (
    <ToastPrimitive.Root
      className={cn(
        "relative flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-sm shadow-lg",
        variant === "destructive"
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-[#DBE4EA] bg-white text-[#7C5B5E]",
        className,
      )}
      {...props}
    />
  );
}

export function ToastTitle(props) {
  return <ToastPrimitive.Title className="font-bold" {...props} />;
}

export function ToastDescription(props) {
  return <ToastPrimitive.Description className="mt-1 text-sm opacity-80" {...props} />;
}

export function ToastClose(props) {
  return (
    <ToastPrimitive.Close
      className="rounded-md p-1 opacity-70 hover:opacity-100"
      {...props}
    >
      <X className="size-4" />
      <span className="sr-only">Close</span>
    </ToastPrimitive.Close>
  );
}
