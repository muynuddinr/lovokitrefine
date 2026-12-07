import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel = "View All",
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-1.5 inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#777777]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F5B900]" />
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-sm leading-relaxed text-[#777777] sm:text-base">
            {description}
          </p>
        )}
      </div>

      {actionHref && (
        <Link
          href={actionHref}
          className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#EAEAEA] bg-white px-4 py-2 text-xs font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-[#F7F7F5] sm:self-auto"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
