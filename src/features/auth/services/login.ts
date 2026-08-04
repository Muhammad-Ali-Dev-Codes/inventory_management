"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/shared/lib/supabase";
import { loginSchema } from "../schemas/authSchema";
import { checkRateLimit, getClientIp } from "./rate-limit";
import type { AuthResponse } from "../types";

export async function login(
  _prevState: AuthResponse,
  formData: FormData,
): Promise<AuthResponse> {
  const rawData = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const validation = loginSchema.safeParse(rawData);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0].message,
    };
  }

  const { email, password } = validation.data;

  const ip = getClientIp(await headers());
  const limit = await checkRateLimit(`${ip}:${email.toLowerCase()}`);
  if (!limit.ok) {
    return { success: false, error: limit.message };
  }

  const supabase = await createServerSupabase();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  redirect("/dashboard");
}
