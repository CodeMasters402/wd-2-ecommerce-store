import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminLayout } from "@/components/admin-layout";
import { CategoryManager } from "@/components/category-manager";

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return (
    <AdminLayout active="/admin/categories">
      <h2 className="mb-4 text-xl font-bold">Categories ({categories.length})</h2>
      <CategoryManager
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description ?? "",
          image: c.image ?? "",
          productCount: c._count.products,
        }))}
      />
    </AdminLayout>
  );
}
