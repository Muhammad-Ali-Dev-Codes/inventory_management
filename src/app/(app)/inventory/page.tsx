import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { InventoryList } from "./inventory-list";

export const metadata = { title: "Inventory" };

export default async function InventoryPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <InventoryList />;
}
