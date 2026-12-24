import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 text-white">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-gold-400/25 blur-2xl"
        aria-hidden
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">New season picks</p>
        <h1 className="mt-3 max-w-xl font-display text-4xl font-bold leading-tight sm:text-5xl">
          Handpicked style from the heart of Marwar
        </h1>
        <p className="mt-4 max-w-md text-base text-white/85">
          Footwear, ethnic wear, home essentials and accessories at honest prices. Pay on delivery, return within 7 days.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/products" className="btn bg-white text-brand-700 hover:bg-sand-100">
            Shop now <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/products?category=Ethnic%20Wear" className="btn border border-white/50 text-white hover:bg-white/10">
            Ethnic Wear
          </Link>
        </div>
      </div>
    </section>
  );
}
