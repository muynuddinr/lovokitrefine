"use client";

export function AdminPagination({
  page,
  totalPages,
  totalItems,
  itemLabel = "records",
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  itemLabel?: string;
  onPageChange: (next: number) => void;
}) {
  if (totalPages <= 1) return null;
  const safePage = Math.min(Math.max(1, page), totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAEAEA] px-5 py-3.5 text-xs">
      <span className="text-[#777777]">
        Page {safePage} of {totalPages} ({totalItems} {itemLabel})
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          className="rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1 font-semibold text-[#111111] transition hover:border-[#111111] disabled:opacity-40"
        >
          Prev
        </button>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          className="rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1 font-semibold text-[#111111] transition hover:border-[#111111] disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
