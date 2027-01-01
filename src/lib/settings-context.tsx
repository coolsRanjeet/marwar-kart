"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { StoreSettings } from "@/types";

const SettingsContext = createContext<StoreSettings>(DEFAULT_SETTINGS);

/** Gives client components the store rules (shipping, COD) read on the server. */
export function StoreSettingsProvider({ settings, children }: { settings: StoreSettings; children: ReactNode }) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useStoreSettings(): StoreSettings {
  return useContext(SettingsContext);
}
