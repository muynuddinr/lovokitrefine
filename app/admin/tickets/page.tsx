"use client";

import { useState } from "react";
import { LifeBuoy, Search, Send } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { AdminSupportTicket } from "@/lib/types/admin";
import { cn } from "@/lib/utils";

const TICKET_STATUSES: AdminSupportTicket["status"][] = [
  "Open",
  "In Progress",
  "Resolved",
];

export default function AdminTicketsPage() {
  const { tickets, updateTicket } = useAdminStore();
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [activeTicketId, setActiveTicketId] = useState<string | null>(
    tickets[0]?.id ?? null
  );
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] =
    useState<AdminSupportTicket["status"]>("In Progress");

  const filtered = tickets.filter((t) => {
    const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      t.ticketNumber.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const activeTicket =
    filtered.find((t) => t.id === activeTicketId) ?? filtered[0] ?? null;

  const handleSelectTicket = (ticket: AdminSupportTicket) => {
    setActiveTicketId(ticket.id);
    setReplyText(ticket.lastReply);
    setReplyStatus(ticket.status);
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    updateTicket(activeTicket.id, replyStatus, replyText.trim() || activeTicket.lastReply);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          Technical Support Tickets
        </h1>
        <p className="text-sm text-[#777777]">
          Manage calibration requests, SCPI software tickets, and warranty escalations.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticket #, customer, or technical subject..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", ...TICKET_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                statusFilter === st
                  ? "bg-[#111111] text-white"
                  : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777] hover:text-[#111111]"
              )}
            >
              {st === "ALL" ? "All Tickets" : st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-3 lg:col-span-6">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-[#EAEAEA] bg-white py-12 text-center text-sm text-[#777777]">
              <LifeBuoy className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
              No support tickets found.
            </div>
          ) : (
            filtered.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTicket(t)}
                className={cn(
                  "w-full rounded-3xl border bg-white p-5 text-left transition-all",
                  activeTicket?.id === t.id
                    ? "border-2 border-[#111111]"
                    : "border-[#EAEAEA] hover:border-[#111111]/40"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#111111]">
                    {t.ticketNumber}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                        t.priority === "High"
                          ? "bg-red-50 text-red-700"
                          : "bg-[#F7F7F5] text-[#777777]"
                      )}
                    >
                      {t.priority} Priority
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                        t.status === "Resolved"
                          ? "bg-emerald-50 text-emerald-700"
                          : t.status === "In Progress"
                            ? "bg-[#F5B900]/25 text-[#111111]"
                            : "bg-[#111111] text-white"
                      )}
                    >
                      {t.status}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-sm font-bold text-[#111111]">
                  {t.subject}
                </p>
                <p className="mt-1 text-xs text-[#777777]">
                  {t.customerName} ({t.email}) · Assigned to {t.assignee}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Right Detail / Reply Drawer */}
        <div className="lg:col-span-6">
          {activeTicket && (
            <form
              onSubmit={handleSubmitReply}
              className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4"
            >
              <div className="border-b border-[#EAEAEA] pb-4">
                <p className="font-mono text-xs text-[#777777]">
                  {activeTicket.ticketNumber}
                </p>
                <h2 className="mt-1 text-lg font-bold text-[#111111]">
                  {activeTicket.subject}
                </h2>
                <p className="mt-1 text-xs text-[#777777]">
                  Customer: {activeTicket.customerName} · {activeTicket.email}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-[#111111]">
                  Current Engineer Response Note
                </p>
                <p className="mt-1.5 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-3.5 text-xs text-[#444444]">
                  {activeTicket.lastReply}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111]">
                  Update Status
                </label>
                <select
                  value={replyStatus}
                  onChange={(e) =>
                    setReplyStatus(e.target.value as AdminSupportTicket["status"])
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs font-semibold"
                >
                  {TICKET_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111]">
                  Reply / Internal Technical Resolution
                </label>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write troubleshooting instructions or resolution..."
                  className="mt-1.5 w-full rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-3.5 text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#F5B900] text-xs font-bold text-[#111111] hover:bg-[#eab100]"
              >
                <Send className="h-3.5 w-3.5" />
                Save Ticket Reply &amp; Status
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
