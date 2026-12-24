import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-5xl text-brand-600">404</p>
      <h1 className="mt-3 font-display text-2xl">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-ink-500">The link may be old, or the product may no longer be available.</p>
      <Link href="/products" className="btn-primary mt-6">
        Browse all products
      </Link>
    </div>
  );
}
