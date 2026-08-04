import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { TransactionDetailClient } from "./transaction-detail";

export const metadata = { title: "Transaction Detail" };

export default async function TransactionDetailPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <TransactionDetailClient />;
}
