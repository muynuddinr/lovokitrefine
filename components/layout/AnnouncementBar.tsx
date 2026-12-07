import Link from "next/link";
import { ShieldCheck, Truck, FileText } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="bg-[#111111] text-white border-b border-[#222222]">
      <div className="container-shell flex h-9 items-center justify-between text-[11px] sm:text-xs">
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F5B900]" />
            Authorized Industrial Partner: OWON · MATRIX · Hantek
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-white/75">
            <FileText className="h-3 w-3 text-[#F5B900]" />
            100% GST Tax Invoice Ready
          </span>
          <span className="hidden lg:inline-flex items-center gap-1.5 text-white/75">
            <Truck className="h-3 w-3 text-[#F5B900]" />
            Pan-India Insured Dispatch
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-4 shrink-0 text-white/80">
          <Link href="/orders/track" className="transition hover:text-[#F5B900]">
            Track Order
          </Link>
          <span className="text-white/25">|</span>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 transition hover:text-[#F5B900]"
          >
            <ShieldCheck className="h-3 w-3 text-[#F5B900]" />
            Bulk & Lab Quotes
          </Link>
        </div>
      </div>
    </div>
  );
}
