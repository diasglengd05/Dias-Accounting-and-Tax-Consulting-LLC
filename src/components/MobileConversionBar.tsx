import React from "react";
import { MessageCircle } from "lucide-react";

interface MobileConversionBarProps {
  onNavigate?: (path: string) => void;
}

const MOBILE_WHATSAPP_URL =
  "https://wa.me/971529226958?text=Hi%20Glen%2C%20I%20visited%20diasuae.ae%20and%20would%20like%20a%20fixed-fee%20UAE%20tax%20%26%20accounting%20quote.";

export const MobileConversionBar: React.FC<MobileConversionBarProps> = () => {
  return (
    <div
      role="region"
      aria-label="WhatsApp quick quote"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 h-[64px] bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] shadow-[0_-6px_20px_rgba(7,13,25,0.08)] px-4 flex items-center justify-center pb-[env(safe-area-inset-bottom)]"
    >
      <a
        href={MOBILE_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full max-w-md h-11 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 active:scale-[0.99] transition-colors shadow-xs"
      >
        <MessageCircle className="w-4 h-4 text-[#C5A059] shrink-0" aria-hidden="true" />
        <span>WhatsApp Glen Dias · Fixed-Fee Quote</span>
      </a>
    </div>
  );
};

export default MobileConversionBar;

