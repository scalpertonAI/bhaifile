import { prisma } from "@/lib/prisma";
import BuyBox from "@/components/BuyBox";

async function getProduct(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    select: {
      id: true, title: true, description: true, pricePaise: true, slug: true,
      user: { select: { handle: true } },
    },
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return <div className="py-10">Product not found.</div>;

  const priceRupees = (product.pricePaise / 100).toFixed(2);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="text-sm text-neutral-500">by @{product.user.handle}</div>
      <h1 className="text-3xl font-semibold">{product.title}</h1>
      {product.description && <p className="text-neutral-700">{product.description}</p>}
      {/* <div className="flex items-center justify-between border rounded p-4 bg-white">
        <div className="text-xl font-medium">₹{priceRupees}</div>
        <form action={`/api/checkout/start`} method="post">
          <input type="hidden" name="slug" value={product.slug} />
          <button className="px-4 py-2 bg-black text-white rounded">Buy</button>
        </form>
      </div> */}

      {/* 👇 our client-side checkout */}
      <BuyBox slug={product.slug} pricePaise={product.pricePaise} title={product.title} />
      <p className="text-xs text-neutral-500">Instant download after payment. GST invoice included.</p>
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
    </div>
  );
}
