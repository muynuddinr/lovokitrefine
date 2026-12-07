import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#777777]">
      <Link href="/" className="transition hover:text-[#111111]">
        Home
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-[#777777]/60" />
            {item.href && !isLast ? (
              <Link href={item.href} className="transition hover:text-[#111111]">
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-[#111111]">{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
