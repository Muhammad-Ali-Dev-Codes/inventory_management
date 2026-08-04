"use client";

import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseUrl, getSupabaseAnonKey } from "./env";

let browserClient: SupabaseClient | null = null;

/** Singleton browser Supabase client — one instance per tab session. */
export function createBrowserSupabase(): SupabaseClient {
  if (!browserClient) {
    browserClient = createBrowserClient(
      getSupabaseUrl(),
      getSupabaseAnonKey(),
    );
  }
  return browserClient;
}

/** Test-only: reset singleton between vitest cases. */
export function resetBrowserSupabaseForTests(): void {
  browserClient = null;
}
