"use client";

import { Loader2, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AdminDataProvider, useAdmin } from "@/components/admin/AdminContext";
import { AdminLogin } from "@/components/admin/AdminLogin";

const TABS = [
  { href: "/admin", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/import", label: "Import" },
  { href: "/admin/settings", label: "Settings" },
] as const;

function StorageBanner() {
  const { mode } = useAdmin();
  if (mode === "supabase") return null;
  return (
    <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
      Supabase isn&apos;t connected. Product edits and imports are saved in this browser only and don&apos;t change what customers
      see. Settings and orders live in server memory and reset on restart. See the README to connect Supabase.
    </p>
  );
}

function Frame({ onSignOut, children }: { onSignOut: () => void; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-sand-100">
      <header className="border-b border-ink-900/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight">Marwar Kart Admin</h1>
            <Link href="/" className="text-xs text-brand-700 underline">
              View storefront
            </Link>
          </div>
          <button type="button" onClick={onSignOut} className="btn-outline btn-sm">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
        <nav className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3" aria-label="Admin sections">
          {TABS.map((t) => {
            const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
            return (
              <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={`chip ${active ? "chip-active" : ""}`}>
                {t.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5">
        <StorageBanner />
        {children}
      </main>
    </div>
  );
}

type AuthState = "checking" | "out" | "in";

export function AdminShell({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>("checking");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ authenticated: boolean }>)
      .then((d) => {
        if (!cancelled) setAuth(d.authenticated ? "in" : "out");
      })
      .catch(() => {
        if (!cancelled) setAuth("out");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loggedOut = useCallback(() => setAuth("out"), []);
  const signOut = useCallback(async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => undefined);
    setAuth("out");
  }, []);

  if (auth === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-400" aria-label="Loading" />
      </div>
    );
  }
  if (auth === "out") return <AdminLogin onSuccess={() => setAuth("in")} />;

  return (
    <AdminDataProvider onLoggedOut={loggedOut}>
      <Frame onSignOut={signOut}>{children}</Frame>
    </AdminDataProvider>
  );
}
