import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminLayout } from "@/components/admin-layout";
import { AdminProductForm } from "@/components/admin-product-form";

export default async function AdminEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <AdminLayout active="/admin/products">
      <h2 className="mb-4 text-xl font-bold">Edit product — {product.name}</h2>
      <AdminProductForm
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          specifications: product.specifications ?? "",
          price: Number(product.price),
          compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
          stock: product.stock,
          categoryId: product.categoryId,
          images: product.images,
          isActive: product.isActive,
        }}
        categories={categories}
      />
    </AdminLayout>
  );
}
