"use client";

import { toast } from "@/components/ui/toast";
import InstagramIcon from "@hugeicons/core-free-icons/InstagramIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { Mail, Phone } from "lucide-react";

export default function ContactButtons() {
  return (
    <div className="flex items-center justify-center gap-5">
      <a
        href="https://www.instagram.com/koalabakez"
        target="_blank"
        rel="noopener noreferrer"
      >
        <HugeiconsIcon
          className="size-5.5"
          icon={InstagramIcon}
          strokeWidth={2.6}
        />
      </a>

      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText("+923122595248");
          toast.add({
            title: "Copied to clipboard!",
            description: "Phone number copied: +92 312 2595 248",
            type: "success",
          });
        }}
        className="tracking-wide cursor-pointer"
      >
        <Phone className="size-5" strokeWidth={2.6} />
      </button>

      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText("contact@koalasbakery.com");
          toast.add({
            title: "Copied to clipboard!",
            description: "Email copied: contact@koalasbakery.com",
            type: "success",
          });
        }}
        className="tracking-wider cursor-pointer"
      >
        <Mail className="size-5" strokeWidth={2.6} />
      </button>
    </div>
  );
}
