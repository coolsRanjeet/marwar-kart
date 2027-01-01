import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { categoryHref } from "@/lib/constants";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-4">
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-9 text-white sm:px-12 sm:py-14">
        <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-gold-400/20 blur-3xl" aria-hidden />
        <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">New season picks</p>
        <h1 className="relative mt-2 max-w-lg text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
          Everyday style, honestly priced.
        </h1>
        <p className="relative mt-3 max-w-md text-sm text-white/75 sm:text-base">
          Footwear, ethnic wear, home essentials and accessories. Pay on delivery and return within 7 days.
        </p>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <Link href="/products" className="btn bg-brand-500 text-ink-900 hover:bg-brand-400">
            Shop now <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href={categoryHref("Ethnic Wear")} className="btn border border-white/30 text-white hover:bg-white/10">
            Ethnic Wear
          </Link>
        </div>
      </div>
    </section>
  );
}
