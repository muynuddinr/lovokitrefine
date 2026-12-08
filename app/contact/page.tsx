"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const ENQUIRY_CATEGORIES = [
  "Product & Technical Advice",
  "Bulk / Institutional Quote",
  "University & Polytechnic Lab Tender",
  "Order Status & Warranty Support",
  "Datasheet & Calibration Request",
];

function ContactFormInner() {
  const params = useSearchParams();
  const { user } = useCustomerAuth();

  const initialModel = params.get("model") || "";
  const initialEnquiry = params.get("enquiry") || "";

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [orgDraft, setOrgDraft] = useState<string | null>(null);

  const name = nameDraft ?? user?.full_name ?? "";
  const email = emailDraft ?? user?.email ?? "";
  const phone = phoneDraft ?? user?.phone_number ?? "";
  const organization = orgDraft ?? user?.company_name ?? "";

  const [category, setCategory] = useState(
    initialEnquiry.includes("bulk") || initialEnquiry.includes("lab")
      ? "Bulk / Institutional Quote"
      : ENQUIRY_CATEGORIES[0]
  );
  const [subject, setSubject] = useState(
    initialModel
      ? `Technical Enquiry: ${initialModel}`
      : ENQUIRY_CATEGORIES[0]
  );
  const [message, setMessage] = useState(
    initialModel
      ? `Requesting specification / quote details for: ${initialModel}`
      : ""
  );
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">(
    "idle"
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [refCode, setRefCode] = useState("");
  const [serverNote, setServerNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedEmail || trimmedMsg.length < 5) {
      setStatus("error");
      setErrorMessage(
        "Please enter your full name, valid email address, and at least 5 characters in your message."
      );
      return;
    }

    setStatus("submitting");
    setErrorMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: phone.trim(),
          company: organization.trim(),
          type: category,
          subject: subject.trim() || category,
          message: trimmedMsg,
        }),
      });
      const data = (await res.json()) as {
        reference?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setStatus("error");
        setErrorMessage(
          data.error || "Unable to submit enquiry. Please verify your details."
        );
        return;
      }
      setRefCode(data.reference || "LKC-NEW");
      setServerNote(
        data.message ||
          "Your enquiry has been saved to our engineering queue."
      );
      setStatus("done");
    } catch {
      setStatus("error");
      setErrorMessage(
        "Network error while saving your enquiry. Please try again."
      );
    }
  };

  return (
    <div className="container-shell grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-7 sm:p-8 space-y-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Direct Channels
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#111111]">
              Engineering &amp; Sales Desk
            </h2>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <Mail className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="font-semibold text-[#111111]">
                  Email Support &amp; RFQs
                </p>
                <a
                  href="mailto:sales@lovosis.in"
                  className="text-[#777777] hover:text-[#111111]"
                >
                  sales@lovosis.in
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <Phone className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="font-semibold text-[#111111]">Technical Desk</p>
                <p className="text-[#777777]">
                  +91 20 4852 1900 (Sales &amp; Lab Quotes)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <Clock className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="font-semibold text-[#111111]">Business Hours</p>
                <p className="text-[#777777]">
                  Mon–Sat · 9:30 AM – 6:30 PM IST
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <MapPin className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="font-semibold text-[#111111]">
                  Operations &amp; Dispatch
                </p>
                <p className="text-[#777777]">
                  Industrial Instrumentation Hub, India — Pan-India Supply
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-9">
          {status === "done" ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5B900] text-[#111111]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#111111]">
                Enquiry Saved ({refCode})
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#777777]">
                {serverNote}
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setMessage("");
                }}
                className="mt-6 rounded-full border border-[#111111] px-6 py-2.5 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">
                  Send an Enquiry or Request a Quote
                </h2>
                <p className="mt-1 text-xs text-[#777777]">
                  Include model numbers or BOM quantities for faster formal GST
                  quotations.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    Work / Institutional Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    placeholder="you@organization.com"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhoneDraft(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    Company / University
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrgDraft(e.target.value)}
                    placeholder="Organization name"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    Enquiry Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setCategory(nextCat);
                      if (
                        ENQUIRY_CATEGORIES.includes(subject) ||
                        !subject.trim()
                      ) {
                        setSubject(nextCat);
                      }
                    }}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  >
                    {ENQUIRY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    Subject *
                  </label>
                  <input
                    required
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Quote for OWON SDS1202"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111]">
                  Technical Requirements / Message *
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share required instruments, model numbers, quantity, or target measurement specs..."
                  className="mt-1.5 w-full rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              {status === "error" && (
                <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F5B900] px-7 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-60"
              >
                {status === "submitting" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {status === "submitting" ? "Saving Enquiry..." : "Submit Enquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Contact Us" }]} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Contact LOVOKIT
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777] sm:text-base">
            Connect with our engineering team for instrument recommendations,
            institutional quotations, datasheet packages, and post-order
            support.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <Suspense
          fallback={
            <div className="container-shell text-sm text-[#777777]">
              Loading contact form...
            </div>
          }
        >
          <ContactFormInner />
        </Suspense>
      </section>
    </div>
  );
}
