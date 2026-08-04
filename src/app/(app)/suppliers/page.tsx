import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { SupplierList } from "./supplier-list";

export const metadata = { title: "Suppliers" };

export default async function SuppliersPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <SupplierList />;
}
