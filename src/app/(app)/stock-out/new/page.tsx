import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { StockOutCreateClient } from "./stock-out-create";

export const metadata = { title: "Record Sale" };

export default async function StockOutNewPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <StockOutCreateClient />;
}
