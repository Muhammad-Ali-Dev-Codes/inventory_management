import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { StockInCreateClient } from "./stock-in-create";

export const metadata = { title: "Record Stock In" };

export default async function StockInNewPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <StockInCreateClient />;
}
