"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/shared/lib/supabase";
import { registerSchema } from "../schemas/authSchema";
import { checkRateLimit, getClientIp } from "./rate-limit";
import type { AuthResponse } from "../types";

async function ensureProfileAndStore(
  supabase: Awaited<ReturnType<typeof createServerSupabase>>,
  userId: string,
  email: string,
  name: string,
): Promise<void> {
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .single();

  if (existing) return;

  const { data: store } = await supabase
    .from("stores")
    .select("id")
    .eq("owner_id", userId)
    .single();

  let storeId = store?.id;

  if (!storeId) {
    const { data: newStore } = await supabase
      .from("stores")
      .insert({ name: `${name || "My"}'s Store`, owner_id: userId })
      .select("id")
      .single();
    storeId = newStore?.id;
  }

  if (storeId) {
    await supabase.from("profiles").upsert({
      id: userId,
      email,
      name,
      store_id: storeId,
    });
  }
}

export async function register(
  _prevState: AuthResponse,
  formData: FormData,
): Promise<AuthResponse> {
  const rawData = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const validation = registerSchema.safeParse(rawData);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0].message,
    };
  }

  const { name, email, password } = validation.data;

  const ip = getClientIp(await headers());
  const limit = await checkRateLimit(`${ip}:${email.toLowerCase()}`);
  if (!limit.ok) {
    return { success: false, error: limit.message };
  }

  const supabase = await createServerSupabase();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  if (data.user) {
    await ensureProfileAndStore(supabase, data.user.id, email, name);
  }

  redirect("/dashboard");
}
