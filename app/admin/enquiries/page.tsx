"use client";

import { useState } from "react";
import { CheckCircle2, Mail, MessageSquare, Phone, Search } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { EnquiryStatus } from "@/lib/types/admin";

const STATUSES: ("All" | EnquiryStatus)[] = [
  "All",
  "New",
  "In Review",
  "Quoted",
  "Closed",
];

export default function AdminEnquiriesPage() {
  const { enquiries, updateEnquiry } = useAdminStore();
  const [statusFilter, setStatusFilter] = useState<"All" | EnquiryStatus>("All");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(enquiries[0]?.id ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  const filtered = enquiries.filter((e) => {
    if (statusFilter !== "All" && e.status !== statusFilter) return false;
    if (search.trim()) {
      const text = [e.reference, e.name, e.organization, e.subject, e.productModel]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!text.includes(search.trim().toLowerCase())) return false;
    }
    return true;
  });

  const active =
    filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? enquiries[0] ?? null;

  const [draftStatus, setDraftStatus] = useState<EnquiryStatus | null>(null);
  const [draftNotes, setDraftNotes] = useState<string | null>(null);

  const effectiveStatus = draftStatus ?? active?.status ?? "New";
  const effectiveNotes = draftNotes ?? active?.adminNotes ?? "";

  const selectEnquiry = (id: string) => {
    setSelectedId(id);
    const found = enquiries.find((e) => e.id === id);
    if (found) {
      setDraftStatus(found.status);
      setDraftNotes(found.adminNotes);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          Enquiries &amp; Lab Quote Requests
        </h1>
        <p className="mt-1 text-xs text-[#777777] sm:text-sm">
          Review contact submissions, university tenders, and bulk instrumentation RFQs.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-[#111111] text-white"
                  : "border border-[#EAEAEA] bg-white text-[#777777] hover:border-[#111111]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, org, model..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-white pl-10 pr-4 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-2.5 lg:col-span-5">
          {filtered.map((enq) => (
            <button
              key={enq.id}
              type="button"
              onClick={() => selectEnquiry(enq.id)}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                active?.id === enq.id
                  ? "border-[#111111] bg-white shadow-xs"
                  : "border-[#EAEAEA] bg-white/70 hover:border-[#111111]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-[#111111]">
                  {enq.reference} · {enq.type}
                </span>
                <span className="rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  {enq.status}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#111111]">{enq.subject}</p>
              <p className="mt-1 text-xs text-[#777777]">
                {enq.name} · {enq.organization}
              </p>
            </button>
          ))}
        </div>

        {/* Right Inspector */}
        <div className="lg:col-span-7">
          {active ? (
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAEAEA] pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-[#777777]">
                    {active.reference} · {active.type}
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[#111111]">
                    {active.subject}
                  </h2>
                </div>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Updated
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-xs sm:grid-cols-2">
                <p className="font-semibold text-[#111111]">
                  {active.name} ({active.organization})
                </p>
                <p className="flex items-center gap-1.5 text-[#777777]">
                  <Mail className="h-3.5 w-3.5" /> {active.email}
                </p>
                <p className="flex items-center gap-1.5 font-mono text-[#777777]">
                  <Phone className="h-3.5 w-3.5" /> {active.phone}
                </p>
                {active.productModel && (
                  <p className="font-mono font-semibold text-[#111111]">
                    Models: {active.productModel}
                  </p>
                )}
              </div>

              <div>
                <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-[#777777]">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Customer Message
                </p>
                <p className="mt-2 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-sm leading-relaxed text-[#111111]">
                  {active.message}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateEnquiry(active.id, effectiveStatus, effectiveNotes);
                  setSavedNotice(true);
                  setTimeout(() => setSavedNotice(false), 2000);
                }}
                className="space-y-4 border-t border-[#EAEAEA] pt-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Enquiry Status</label>
                    <select
                      value={effectiveStatus}
                      onChange={(e) => setDraftStatus(e.target.value as EnquiryStatus)}
                      className="mt-1.5 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs font-semibold"
                    >
                      {STATUSES.filter((s) => s !== "All").map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Admin Internal Notes</label>
                  <textarea
                    rows={3}
                    value={effectiveNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    placeholder="Record proforma quote #, lead time, or follow-up dates..."
                    className="mt-1.5 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                >
                  Save Enquiry Update
                </button>
              </form>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-10 text-center text-sm text-[#777777]">
              Select an enquiry to view details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
