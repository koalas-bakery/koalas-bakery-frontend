"use client";

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastTitle,
} from "./toast";
import { useToast } from "./use-toast";

export default function Toaster() {
  const { toasts } = useToast();

  return toasts.map((item) => (
    <Toast key={item.id} variant={item.variant}>
      <div>
        {item.title && <ToastTitle>{item.title}</ToastTitle>}
        {item.description && <ToastDescription>{item.description}</ToastDescription>}
      </div>
      <ToastClose />
    </Toast>
  ));
}
