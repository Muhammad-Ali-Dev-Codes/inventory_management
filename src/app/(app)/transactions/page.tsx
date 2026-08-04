import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { TransactionsListClient } from "./transactions-list";

export const metadata = { title: "Transaction History" };

export default async function TransactionsPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <TransactionsListClient />;
}
