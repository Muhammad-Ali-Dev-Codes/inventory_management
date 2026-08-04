import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSupabaseUrl, getSupabaseAnonKey } from "@/shared/lib/env";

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

function getUserFromCookie(request: NextRequest): { id: string; email: string } | null {
  const allCookies = request.cookies.getAll();
  const authCookie = allCookies.find((c) => c.name.includes("auth-token"));
  if (!authCookie) {
    console.log("[AUTH-DEBUG] Cookie fallback: NO auth cookie found. Cookie names:", allCookies.map(c => c.name));
    return null;
  }
  try {
    const tokenData = JSON.parse(decodeURIComponent(authCookie.value));
    const accessToken = tokenData?.access_token;
    if (!accessToken) {
      console.log("[AUTH-DEBUG] Cookie fallback: no access_token in cookie");
      return null;
    }
    const payload = decodeJwtPayload(accessToken);
    if (!payload) {
      console.log("[AUTH-DEBUG] Cookie fallback: JWT decode failed");
      return null;
    }
    if (payload.exp && typeof payload.exp === "number" && payload.exp * 1000 < Date.now()) {
      console.log("[AUTH-DEBUG] Cookie fallback: JWT expired, exp:", new Date(payload.exp * 1000).toISOString());
      return null;
    }
    console.log("[AUTH-DEBUG] Cookie fallback: SUCCESS, sub:", payload.sub);
    return {
      id: (payload.sub as string) ?? "",
      email: (payload.email as string) ?? "",
    };
  } catch (e) {
    console.log("[AUTH-DEBUG] Cookie fallback: parse error:", String(e));
    return null;
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/api/")) {
    return NextResponse.next({ request });
  }

  // Count cookies for diagnostics
  const allCookieNames = request.cookies.getAll().map(c => c.name);
  const hasAuthCookie = allCookieNames.some(n => n.includes("auth-token"));
  console.log(`[AUTH-DEBUG] proxy ${pathname} — cookies: ${allCookieNames.length} (${hasAuthCookie ? "HAS auth" : "NO auth"})`);

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    getSupabaseUrl(),
    getSupabaseAnonKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  let user = null;

  const start = Date.now();
  const result = await withTimeout(
    supabase.auth.getUser().then(
      (res) => ({ type: "result" as const, data: res }),
      (err) => ({ type: "error" as const, error: err }),
    ),
    2000,
  );
  const elapsed = Date.now() - start;

  if (result === null) {
    console.log(`[AUTH-DEBUG] proxy ${pathname} — getUser TIMED OUT (${elapsed}ms)`);
  } else if (result.type === "error") {
    console.log(`[AUTH-DEBUG] proxy ${pathname} — getUser THREW (${elapsed}ms):`, String(result.error).substring(0, 100));
  } else {
    const { data, error } = result.data;
    if (error) {
      console.log(`[AUTH-DEBUG] proxy ${pathname} — getUser ERROR (${elapsed}ms):`, error.message?.substring(0, 100));
    } else if (data?.user) {
      console.log(`[AUTH-DEBUG] proxy ${pathname} — getUser OK (${elapsed}ms), user:`, data.user.id);
      user = { id: data.user.id, email: data.user.email ?? "" };
    } else {
      console.log(`[AUTH-DEBUG] proxy ${pathname} — getUser OK but null user (${elapsed}ms)`);
    }
  }

  if (!user) {
    console.log(`[AUTH-DEBUG] proxy ${pathname} — trying cookie fallback...`);
    user = getUserFromCookie(request);
  }

  console.log(`[AUTH-DEBUG] proxy ${pathname} — FINAL user: ${user ? user.id : "NULL → REDIRECT"}`);

  const isPublicPage =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  if (user && (pathname.startsWith("/login") || pathname.startsWith("/register"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!user && !isPublicPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
