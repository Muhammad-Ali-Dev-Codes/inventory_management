"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AuthProvider } from "./AuthProvider";
import { ToastProvider } from "@/shared/ui/Toast";
import { ThemeProvider } from "@/shared/providers/ThemeProvider";
import { createQueryClient } from "@/shared/lib/query-client";
import { reportWebVitals } from "@/shared/lib/web-vitals";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => createQueryClient());

  useEffect(() => {
    reportWebVitals();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
