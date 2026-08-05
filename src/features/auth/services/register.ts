"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/shared/lib/supabase";
import { registerSchema } from "../schemas/authSchema";
import { checkRateLimit, getClientIp } from "./rate-limit";
import type { AuthResponse } from "../types";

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

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  redirect("/dashboard");
}
