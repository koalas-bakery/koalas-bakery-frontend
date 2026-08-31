"use client";

import { useEffect } from "react";
import { useToast } from "./use-toast";

export default function StatusToast({ status, message }) {
  const { toast } = useToast();

  useEffect(() => {
    if (!status || !message) return;
    toast({
      title: status === "success" ? "Success" : "Something went wrong",
      description: message,
      variant: status === "success" ? "default" : "destructive",
    });
  }, [message, status, toast]);

  return null;
}
