import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function ProductsListPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const products = await prisma.product.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, slug: true, pricePaise: true, status: true }
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your Products</h1>
        <Link href="/dashboard/products/new" className="px-3 py-2 bg-black text-white rounded">
          New Product
        </Link>
      </div>
      <div className="space-y-2">
        {products.map((p: { id: string; title: string; slug: string; pricePaise: number; status: string }) => (
          <div key={p.id} className="border rounded p-3 bg-white flex items-center justify-between">
            <div>
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-neutral-500">₹{(p.pricePaise/100).toFixed(2)} • {p.status}</div>
            </div>
            <div className="flex gap-3">
              <Link className="underline" href={`/p/${p.slug}`} target="_blank">View</Link>
            </div>
          </div>
        ))}
        {products.length === 0 && <div className="text-neutral-500">No products yet.</div>}
      </div>
    </div>
  );
}
