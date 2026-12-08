"use client";

import { useState } from "react";
import { ScrollText, Search } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";

const PAGE_SIZE = 20;

export default function AdminActivityLogsPage() {
  const { activityLogs } = useAdminStore();
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const modules = Array.from(new Set(activityLogs.map((l) => l.module)));

  const filtered = activityLogs.filter((log) => {
    const matchesModule =
      moduleFilter === "ALL" || log.module === moduleFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      log.actor.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      log.target.toLowerCase().includes(q);
    return matchesModule && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Admin Activity Logs
          </h1>
          <p className="text-sm text-[#777777]">
            Real-time audit trail of catalog updates, imports, price changes, and order actions.
          </p>
        </div>
        <span className="rounded-full border border-[#EAEAEA] bg-white px-4 py-2 font-mono text-xs font-bold text-[#111111]">
          {activityLogs.length} Events Recorded
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search actor, action, or affected target..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => {
            setModuleFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-xs font-semibold text-[#111111]"
        >
          <option value="ALL">All Modules</option>
          {modules.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Logs Table */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#777777]">
            <ScrollText className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No activity events match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  <th className="py-3 pr-3">Timestamp</th>
                  <th className="py-3 pr-3">Actor &amp; Role</th>
                  <th className="py-3 pr-3">Module</th>
                  <th className="py-3 pr-3">Action</th>
                  <th className="py-3">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {paginated.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 pr-3 font-mono text-[#777777]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#111111]">{log.actor}</p>
                      <p className="text-[10px] text-[#777777]">{log.role}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-0.5 text-[10px] font-bold text-[#111111]">
                        {log.module}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-medium text-[#111111]">
                      {log.action}
                    </td>
                    <td className="py-3 font-mono text-[#777777]">{log.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemLabel="events"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
