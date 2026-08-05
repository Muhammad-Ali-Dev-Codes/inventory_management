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
    const authCookie = allCookies.find(
      (c: { name: string }) => c.name.includes("auth-token"),
    );
    if (!authCookie) return null;

    const tokenData = JSON.parse(decodeURIComponent(authCookie.value));
    const accessToken = tokenData?.access_token;
    if (!accessToken) return null;

    const payload = decodeJwtPayload(accessToken);
    if (!payload) return null;

    if (payload.exp && typeof payload.exp === "number" && payload.exp * 1000 < Date.now()) {
      return null;
    }

    return { id: (payload.sub as string) ?? "" };
  } catch {
    return null;
  }
}

export async function getAuthenticatedUser(): Promise<{ id: string } | null> {
  const cookieUser = await getUserFromCookie();
  if (cookieUser) return cookieUser;

  const supabase = await createServerSupabase();
  const result = await withTimeout(supabase.auth.getUser(), 2000);

  if (result?.data?.user) {
    return { id: result.data.user.id };
  }

  return null;
}
