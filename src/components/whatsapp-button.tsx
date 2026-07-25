"use client";

import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "1234567890";
const MESSAGE = encodeURIComponent("Hello LEVOR, I'd like to inquire about your jewellery.");

export function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${MESSAGE}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-7 right-7 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg shadow-black/30 transition-transform hover:scale-110 active:scale-95"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle size={26} className="text-white" />
      <span className="absolute top-0 right-0 h-3 w-3 rounded-full border-2 border-background bg-[#25D366] animate-pulse" />
    </a>
  );
}