"use client";

import { useState } from "react";
import { Edit2, MapPin, Plus, Trash2 } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";

interface AddressEntry {
  id: string;
  label: string;
  recipient: string;
  line: string;
  cityStatePin: string;
  phone: string;
  isDefault: boolean;
}

const INITIAL_ADDRESSES: AddressEntry[] = [
  {
    id: "addr-1",
    label: "R&D Lab / Receiving Dock",
    recipient: "Arvind Kulkarni · Apex Power Systems",
    line: "Plot 42, Electronics Estate, MIDC Bhosari",
    cityStatePin: "Pune, Maharashtra - 411026",
    phone: "+91 98220 45190",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Billing & Corporate Office",
    recipient: "Accounts Payable · Apex Power Systems",
    line: "Suite 508, Baner Business Bay, Baner Road",
    cityStatePin: "Pune, Maharashtra - 411045",
    phone: "+91 20 4850 1122",
    isDefault: false,
  },
];

function readAddresses(): AddressEntry[] {
  if (typeof window === "undefined") return INITIAL_ADDRESSES;
  try {
    const raw = window.localStorage.getItem("lovokit_addresses_v1");
    if (!raw) return INITIAL_ADDRESSES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ADDRESSES;
  } catch {
    return INITIAL_ADDRESSES;
  }
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<AddressEntry[]>(readAddresses);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [recipient, setRecipient] = useState("");
  const [line, setLine] = useState("");
  const [cityStatePin, setCityStatePin] = useState("");
  const [phone, setPhone] = useState("");

  const persist = (next: AddressEntry[]) => {
    setAddresses(next);
    try {
      window.localStorage.setItem("lovokit_addresses_v1", JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const startNew = () => {
    setEditingId(null);
    setLabel("");
    setRecipient("");
    setLine("");
    setCityStatePin("");
    setPhone("");
    setFormOpen(true);
  };

  const startEdit = (addr: AddressEntry) => {
    setEditingId(addr.id);
    setLabel(addr.label);
    setRecipient(addr.recipient);
    setLine(addr.line);
    setCityStatePin(addr.cityStatePin);
    setPhone(addr.phone);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      persist(
        addresses.map((a) =>
          a.id === editingId
            ? { ...a, label, recipient, line, cityStatePin, phone }
            : a
        )
      );
    } else {
      persist([
        ...addresses,
        {
          id: `addr-${Date.now()}`,
          label: label || "Lab Address",
          recipient,
          line,
          cityStatePin,
          phone,
          isDefault: addresses.length === 0,
        },
      ]);
    }
    setFormOpen(false);
    setEditingId(null);
  };

  return (
    <AccountShell
      title="Saved Addresses"
      subtitle="Add, edit, delete, and select your default shipping and GST billing addresses."
    >
      <div className="space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => (formOpen ? setFormOpen(false) : startNew())}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B900] px-5 py-2.5 text-xs font-semibold text-[#111111]"
          >
            <Plus className="h-4 w-4" />
            {formOpen ? "Cancel" : "Add New Address"}
          </button>
        </div>

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <h3 className="sm:col-span-2 text-sm font-bold text-[#111111]">
              {editingId ? "Edit Address" : "Add New Address"}
            </h3>
            <input
              required
              placeholder="Address Label (e.g. Plant QA Lab)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="h-11 rounded-xl border border-[#EAEAEA] bg-white px-4 text-sm"
            />
            <input
              required
              placeholder="Recipient Name"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="h-11 rounded-xl border border-[#EAEAEA] bg-white px-4 text-sm"
            />
            <input
              required
              placeholder="Street / Building / Industrial Plot"
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className="h-11 rounded-xl border border-[#EAEAEA] bg-white px-4 text-sm sm:col-span-2"
            />
            <input
              required
              placeholder="City, State - PIN"
              value={cityStatePin}
              onChange={(e) => setCityStatePin(e.target.value)}
              className="h-11 rounded-xl border border-[#EAEAEA] bg-white px-4 text-sm"
            />
            <input
              required
              placeholder="Contact Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-11 rounded-xl border border-[#EAEAEA] bg-white px-4 text-sm"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-full bg-[#111111] px-6 py-2.5 text-xs font-semibold text-white"
              >
                {editingId ? "Update Address" : "Save Address"}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-col justify-between rounded-3xl border border-[#EAEAEA] bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                    <MapPin className="h-3.5 w-3.5 text-[#F5B900]" />
                    {addr.label}
                  </span>
                  {addr.isDefault && (
                    <span className="rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                      Default
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm font-semibold text-[#111111]">
                  {addr.recipient}
                </p>
                <p className="mt-1 text-xs text-[#777777]">{addr.line}</p>
                <p className="text-xs text-[#777777]">{addr.cityStatePin}</p>
                <p className="mt-2 font-mono text-xs text-[#111111]">{addr.phone}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EAEAEA] pt-3">
                {!addr.isDefault ? (
                  <button
                    type="button"
                    onClick={() =>
                      persist(
                        addresses.map((a) => ({ ...a, isDefault: a.id === addr.id }))
                      )
                    }
                    className="text-xs font-semibold text-[#111111] hover:underline"
                  >
                    Set as Default
                  </button>
                ) : (
                  <span className="text-[11px] text-[#777777]">Primary Shipping</span>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startEdit(addr)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#777777] hover:text-[#111111]"
                    aria-label="Edit address"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      persist(addresses.filter((a) => a.id !== addr.id))
                    }
                    className="text-[#777777] hover:text-[#111111]"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AccountShell>
  );
}
