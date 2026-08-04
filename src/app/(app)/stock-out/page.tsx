import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { StockOutListClient } from "./stock-out-list";

export const metadata = { title: "Stock Out" };

export default async function StockOutPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <StockOutListClient />;
}
