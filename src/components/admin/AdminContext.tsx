"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useToast } from "@/components/ToastProvider";
import { adminFetch, UnauthorizedError } from "@/lib/db/http";
import { createLocalAdminRepositories } from "@/lib/db/local-admin-repository";
import { createRemoteAdminRepositories } from "@/lib/db/remote-admin-repository";
import type { AdminRepositories, StorageMode } from "@/lib/db/types";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { AdminOrder, AdminProduct, StoreSettings } from "@/types";

interface AdminContextValue {
  repos: AdminRepositories;
  mode: StorageMode;
  products: AdminProduct[];
  orders: AdminOrder[];
  settings: StoreSettings;
  refreshing: boolean;
  reloadProducts: () => Promise<void>;
  reloadOrders: () => Promise<void>;
  setOrders: (orders: AdminOrder[]) => void;
  saveSettings: (settings: StoreSettings) => Promise<void>;
  /** Shows a toast for the error, or signs out on a 401. */
  fail: (error: unknown) => void;
  ok: (message: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminDataProvider({ onLoggedOut, children }: { onLoggedOut: () => void; children: ReactNode }) {
  const { toast } = useToast();
  const [repos, setRepos] = useState<AdminRepositories | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [refreshing, setRefreshing] = useState(false);
  const [ready, setReady] = useState(false);

  const fail = useCallback(
    (error: unknown) => {
      if (error instanceof UnauthorizedError) return onLoggedOut();
      toast(error instanceof Error ? error.message : "Something went wrong", "error");
    },
    [onLoggedOut, toast],
  );
  const ok = useCallback((message: string) => toast(message, "success"), [toast]);

  const loadOrders = useCallback(async (r: AdminRepositories) => {
    const data = await adminFetch<{ orders: AdminOrder[] }>("/api/admin/orders");
    setOrders(await r.orders.merge(data.orders));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loaded = await adminFetch<{ settings: StoreSettings; mode: "supabase" | "memory" }>("/api/admin/settings");
        const r =
          loaded.mode === "supabase"
            ? createRemoteAdminRepositories()
            : createLocalAdminRepositories(async () => (await adminFetch<{ products: AdminProduct[] }>("/api/admin/products")).products);
        const list = await r.products.list();
        if (cancelled) return;
        setSettings(loaded.settings);
        setRepos(r);
        setProducts(list);
        await loadOrders(r);
      } catch (error) {
        if (!cancelled) fail(error);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fail, loadOrders]);

  const reloadProducts = useCallback(async () => {
    if (repos) setProducts(await repos.products.list());
  }, [repos]);

  const reloadOrders = useCallback(async () => {
    if (!repos) return;
    setRefreshing(true);
    try {
      await loadOrders(repos);
    } catch (error) {
      fail(error);
    } finally {
      setRefreshing(false);
    }
  }, [repos, loadOrders, fail]);

  // Pull new orders whenever the tab regains focus.
  useEffect(() => {
    const onFocus = () => void reloadOrders();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [reloadOrders]);

  const saveSettings = useCallback(async (next: StoreSettings) => {
    const saved = await adminFetch<{ settings: StoreSettings }>("/api/admin/settings", { method: "PUT", body: next });
    setSettings(saved.settings);
  }, []);

  const value = useMemo<AdminContextValue | null>(
    () =>
      repos
        ? { repos, mode: repos.mode, products, orders, settings, refreshing, reloadProducts, reloadOrders, setOrders, saveSettings, fail, ok }
        : null,
    [repos, products, orders, settings, refreshing, reloadProducts, reloadOrders, saveSettings, fail, ok],
  );

  if (!ready || !value) {
    return <div className="py-20 text-center text-sm text-ink-500">{ready ? "Could not load the dashboard. Reload the page." : "Loading..."}</div>;
  }
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminDataProvider>");
  return ctx;
}
