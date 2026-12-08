"use client";

import { useState } from "react";
import { Download, Mail, Search } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";

const PAGE_SIZE = 15;

export default function AdminNewsletterPage() {
  const { subscribers } = useAdminStore();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.trim().toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const exportCsv = () => {
    const csv = [
      ["Email", "Source", "SubscribedAt", "Status"],
      ...subscribers.map((s) => [s.email, s.source, s.subscribedAt, s.status]),
    ]
      .map((r) => r.join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lovokit-newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Newsletter Subscribers
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Engineers, lab procurement leads, and educators subscribed to technical
            bulletins.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111]"
        >
          <Download className="h-4 w-4" />
          Export Subscribers CSV
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search subscriber email..."
          className="h-10 w-full rounded-full border border-[#EAEAEA] bg-white pl-10 pr-4 text-xs"
        />
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        {paginated.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#777777]">
            <Mail className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No newsletter subscribers match your search.
          </div>
        ) : (
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EAEAEA] bg-[#F7F7F5] font-mono text-[10px] uppercase text-[#777777]">
            <tr>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-4 py-3.5">Capture Source</th>
              <th className="px-4 py-3.5">Subscribed Date</th>
              <th className="px-5 py-3.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEAEA]">
            {paginated.map((sub) => (
              <tr key={sub.id} className="hover:bg-[#F7F7F5]/60">
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#111111]">
                    <Mail className="h-3.5 w-3.5 text-[#777777]" />
                    {sub.email}
                  </span>
                </td>
                <td className="px-4 py-4 text-[#777777]">{sub.source}</td>
                <td className="px-4 py-4 font-mono text-[#777777]">
                  {new Date(sub.subscribedAt).toLocaleDateString("en-IN")}
                </td>
                <td className="px-5 py-4 text-right">
                  <span className="rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {sub.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemLabel="subscribers"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
