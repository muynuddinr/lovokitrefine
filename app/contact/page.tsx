"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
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
  const initialModel = params.get("model") || "";
  const initialEnquiry = params.get("enquiry") || "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [category, setCategory] = useState(
    initialEnquiry.includes("bulk") || initialEnquiry.includes("lab")
      ? "Bulk / Institutional Quote"
      : ENQUIRY_CATEGORIES[0]
  );
  const [message, setMessage] = useState(
    initialModel ? `Requesting specification / quote details for: ${initialModel}` : ""
  );
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [refCode, setRefCode] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          organization,
          category,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setRefCode(data.reference || "ENQ-NEW");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="container-shell grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Left Info */}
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
                <p className="font-semibold text-[#111111]">Email Support &amp; RFQs</p>
                <a
                  href="mailto:support@lovokit.com"
                  className="text-[#777777] hover:text-[#111111]"
                >
                  support@lovokit.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <Phone className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="font-semibold text-[#111111]">Technical Desk</p>
                <p className="text-[#777777]">+91 20 4852 1900 (Sales &amp; Lab Quotes)</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <Clock className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="font-semibold text-[#111111]">Business Hours</p>
                <p className="text-[#777777]">Mon–Sat · 9:30 AM – 6:30 PM IST</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <MapPin className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="font-semibold text-[#111111]">Operations &amp; Dispatch</p>
                <p className="text-[#777777]">
                  Industrial Instrumentation Hub, Pune, Maharashtra — Pan-India Supply
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div className="lg:col-span-7">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-9">
          {status === "done" ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5B900] text-[#111111]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#111111]">
                Enquiry Received ({refCode})
              </h2>
              <p className="mt-2 max-w-md mx-auto text-sm text-[#777777]">
                Thank you. Our instrumentation specialist will review your request and
                respond within one business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setMessage("");
                }}
                className="mt-6 rounded-full border border-[#111111] px-6 py-2.5 text-xs font-semibold text-[#111111]"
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
                  Include model numbers or BOM quantities for faster formal GST quotations.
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
                    onChange={(e) => setName(e.target.value)}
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
                    onChange={(e) => setEmail(e.target.value)}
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
                    onChange={(e) => setPhone(e.target.value)}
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
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Organization name"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111]">
                  Enquiry Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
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
                <p className="text-xs text-red-600">
                  Something went wrong. Please verify your details and try again.
                </p>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F5B900] px-7 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {status === "submitting" ? "Submitting..." : "Submit Enquiry"}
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
            Connect with our engineering team for instrument recommendations, institutional
            quotations, datasheet packages, and post-order support.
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
