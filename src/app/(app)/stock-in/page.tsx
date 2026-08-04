import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { StockInListClient } from "./stock-in-list";

export const metadata = { title: "Stock In" };

export default async function StockInPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <StockInListClient />;
}
