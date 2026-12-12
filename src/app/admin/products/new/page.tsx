import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminLayout } from "@/components/admin-layout";
import { AdminProductForm } from "@/components/admin-product-form";

export default async function AdminNewProductPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <AdminLayout active="/admin/products">
      <h2 className="mb-4 text-xl font-bold">Add product</h2>
      <AdminProductForm categories={categories} />
    </AdminLayout>
  );
}
