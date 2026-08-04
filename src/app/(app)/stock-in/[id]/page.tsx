import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { StockInDetailClient } from "./stock-in-detail";

export const metadata = { title: "Stock In Detail" };

export default async function StockInDetailPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <StockInDetailClient />;
}
