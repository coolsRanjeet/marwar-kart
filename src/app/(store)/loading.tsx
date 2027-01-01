import { ProductGridSkeleton } from "@/components/store/ProductGridSkeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="skeleton h-8 w-48" />
      <div className="skeleton mt-4 h-11 w-full" />
      <div className="mt-6">
        <ProductGridSkeleton />
      </div>
    </div>
  );
}
