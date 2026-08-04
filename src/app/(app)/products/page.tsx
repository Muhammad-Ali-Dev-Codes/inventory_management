import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { ProductList } from "./product-list";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <ProductList />;
}
