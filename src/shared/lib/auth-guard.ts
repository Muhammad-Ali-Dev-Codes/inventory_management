import { createServerSupabase } from "@/shared/lib/supabase";

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

async function getUserFromCookie(): Promise<{ id: string } | null> {
  try {
    const { cookies } = require("next/headers");
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    console.log("[AUTH-DEBUG] auth-guard cookie: found", allCookies.length, "cookies:", allCookies.map((c: {name: string}) => c.name));
    const authCookie = allCookies.find(
      (c: { name: string }) => c.name.includes("auth-token"),
    );
    if (!authCookie) {
      console.log("[AUTH-DEBUG] auth-guard cookie: NO auth cookie");
      return null;
    }

    const tokenData = JSON.parse(decodeURIComponent(authCookie.value));
    const accessToken = tokenData?.access_token;
    if (!accessToken) {
      console.log("[AUTH-DEBUG] auth-guard cookie: no access_token");
      return null;
    }

    const payload = decodeJwtPayload(accessToken);
    if (!payload) {
      console.log("[AUTH-DEBUG] auth-guard cookie: JWT decode failed");
      return null;
    }

    if (payload.exp && typeof payload.exp === "number" && payload.exp * 1000 < Date.now()) {
      console.log("[AUTH-DEBUG] auth-guard cookie: JWT expired");
      return null;
    }

    console.log("[AUTH-DEBUG] auth-guard cookie: SUCCESS, sub:", payload.sub);
    return { id: (payload.sub as string) ?? "" };
  } catch (e) {
    console.log("[AUTH-DEBUG] auth-guard cookie: ERROR:", String(e));
    return null;
  }
}

export async function getAuthenticatedUser(): Promise<{ id: string } | null> {
  console.log("[AUTH-DEBUG] getAuthenticatedUser called");
  const cookieUser = await getUserFromCookie();
  if (cookieUser) {
    console.log("[AUTH-DEBUG] getAuthenticatedUser: cookie worked, returning user");
    return cookieUser;
  }

  console.log("[AUTH-DEBUG] getAuthenticatedUser: cookie failed, trying Supabase...");
  const supabase = await createServerSupabase();
  const start = Date.now();
  const result = await withTimeout(
    supabase.auth.getUser(),
    2000,
  );
  const elapsed = Date.now() - start;

  if (result?.data?.user) {
    console.log(`[AUTH-DEBUG] getAuthenticatedUser: Supabase OK (${elapsed}ms), user:`, result.data.user.id);
    return { id: result.data.user.id };
  }

  console.log(`[AUTH-DEBUG] getAuthenticatedUser: ALL FAILED (${elapsed}ms), returning null → redirect`);
  return null;
}
