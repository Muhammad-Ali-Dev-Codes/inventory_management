import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/shared/lib/auth-guard";
import { CategoryList } from "./category-list";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");
  return <CategoryList />;
}
