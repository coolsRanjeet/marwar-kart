"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { ProductModal } from "@/components/admin/ProductModal";
import { ProductsTable } from "@/components/admin/ProductsTable";
import { productToInput } from "@/lib/db/product-builder";
import type { AdminProductInput } from "@/lib/validation";
import type { AdminProduct, MarginType } from "@/types";

export function ProductsPanel() {
  const { repos, products, reloadProducts, fail, ok } = useAdmin();
  const [modal, setModal] = useState<{ product: AdminProduct | null } | null>(null);

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      await reloadProducts();
      ok(success);
    } catch (error) {
      fail(error);
    }
  };

  const save = async (input: AdminProductInput) => {
    const editing = modal?.product ?? null;
    if (editing) await repos.products.update(editing.id, input);
    else await repos.products.create(input);
    await reloadProducts();
    ok(editing ? "Product updated" : "Product added");
    setModal(null);
  };

  const seed = repos.products.seedSamples?.bind(repos.products);

  return (
    <>
      <ProductsTable
        products={products}
        onAdd={() => setModal({ product: null })}
        onEdit={(p) => setModal({ product: p })}
        onToggleStock={(p, inStock) => void run(() => repos.products.setInStock(p.id, inStock), inStock ? "Marked in stock" : "Marked out of stock")}
        onQuickPricing={async (p, marginType: MarginType, marginValue: number) => {
          await repos.products.update(p.id, { ...productToInput(p), marginType, marginValue });
          await reloadProducts();
          ok("Pricing updated");
        }}
        onDuplicate={(p) => void run(() => repos.products.duplicate(p.id), "Duplicated as out of stock. Edit it to publish.")}
        onDelete={(p) => {
          if (window.confirm(`Delete "${p.title}"? This cannot be undone.`)) {
            void run(() => repos.products.remove(p.id), "Product deleted");
          }
        }}
        onSeed={seed ? () => void run(seed, "Sample products loaded") : undefined}
      />
      {modal && <ProductModal product={modal.product} onClose={() => setModal(null)} onSave={save} />}
    </>
  );
}
