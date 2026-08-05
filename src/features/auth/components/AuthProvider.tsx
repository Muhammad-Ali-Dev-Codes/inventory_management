"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { createBrowserSupabase } from "@/shared/lib/supabase-browser";
import type { AuthUser } from "../types";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
});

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

function getUserFromCookie(): AuthUser | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/sb-[^=]+-auth-token=([^;]+)/);
  if (!match) return null;
  try {
    const tokenData = JSON.parse(decodeURIComponent(match[1]));
    const accessToken = tokenData?.access_token;
    if (!accessToken) return null;
    const payload = decodeJwtPayload(accessToken);
    if (!payload) return null;
    return {
      id: (payload.sub as string) ?? "",
      email: (payload.email as string) ?? "",
      name: localStorage.getItem("offline_user_name") ?? "",
      storeId: localStorage.getItem("offline_store_id") ?? "",
      createdAt: localStorage.getItem("offline_created_at") ?? "",
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const supabase = createBrowserSupabase();

    try {
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("name, store_id, created_at")
          .eq("id", data.user.id)
          .single();

        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email ?? "",
          name: profile?.name ?? "",
          storeId: profile?.store_id ?? "",
          createdAt: profile?.created_at ?? "",
        };
        setUser(authUser);

        // Persist for offline fallback
        if (authUser.storeId) {
          localStorage.setItem("offline_store_id", authUser.storeId);
        }
        if (authUser.name) {
          localStorage.setItem("offline_user_name", authUser.name);
        }
        if (authUser.createdAt) {
          localStorage.setItem("offline_created_at", authUser.createdAt);
        }
        setIsLoading(false);
        return;
      }
    } catch {
      // Network error — fall back to JWT from cookie
    }

    // Offline fallback: decode JWT from cookie
    const cookieUser = getUserFromCookie();
    if (cookieUser) {
      setUser(cookieUser);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
