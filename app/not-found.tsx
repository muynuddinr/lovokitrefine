import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="bg-white py-20 lg:py-28">
      <div className="container-shell max-w-lg text-center">
        <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#777777]">
            Error 404
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#111111]">
            Page Not Found
          </h1>
          <p className="mt-2 text-sm text-[#777777]">
            The instrument or page you requested could not be located. Browse our active
            catalogue or return to the homepage.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
            >
              Browse Shop
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-full border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
