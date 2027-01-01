import "server-only";

import { memoryStore } from "@/lib/server/store/memory";
import { isSupabaseConfigured, supabaseStore } from "@/lib/server/store/supabase";
import type { StoreBackend } from "@/lib/server/store/types";

/** Supabase when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set, otherwise the in-memory fallback. */
export function getStore(): StoreBackend {
  return isSupabaseConfigured() ? supabaseStore : memoryStore;
}
