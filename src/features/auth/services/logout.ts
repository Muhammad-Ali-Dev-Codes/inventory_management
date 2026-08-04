"use server";

import { headers } from "next/headers";
import { createServerSupabase } from "@/shared/lib/supabase";
import { redirect } from "next/navigation";
import { checkRateLimit, getClientIp } from "./rate-limit";

export async function logout() {
  const ip = getClientIp(await headers());
  const limit = await checkRateLimit(`logout:${ip}`);
  if (!limit.ok) {
    redirect("/dashboard");
  }

  try {
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
  } catch {
    // Proceed with redirect even if signOut fails
  }

  redirect("/login");
}
