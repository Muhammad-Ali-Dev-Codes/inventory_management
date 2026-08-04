import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { StockOutDetailClient } from "./stock-out-detail";

export const metadata = { title: "Sale Detail" };

export default async function StockOutDetailPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <StockOutDetailClient />;
}
