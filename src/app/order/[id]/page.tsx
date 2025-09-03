import { prisma } from "@/lib/prisma";
import Link from "next/link";

async function getOrder(id: string) {
  return prisma.order.findUnique({
    where: { id },
    select: {
      id: true, status: true, amountPaise: true,
      product: { select: { title: true } },
    },
  });
}

export default async function OrderPage({ params }: { params: { id: string } }) {
  const order = await getOrder(params.id);
  if (!order) return <div className="py-10">Order not found.</div>;

  const isPaid = order.status === "PAID";

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Order</h1>
      <div className="border rounded p-4 bg-white">
        <div>Product: {order.product.title}</div>
        <div>Amount: ₹{(order.amountPaise / 100).toFixed(2)}</div>
        <div>Status: <span className={isPaid ? "text-green-600" : "text-amber-600"}>{order.status}</span></div>
      </div>

      {isPaid ? (
        <form action={`/api/orders/${order.id}/link`} method="post">
          <button className="px-4 py-2 bg-black text-white rounded">Get download link</button>
        </form>
      ) : (
        <p className="text-sm text-neutral-600">Payment processing… If you already paid, refresh in a few seconds.</p>
      )}

      <Link className="underline text-sm" href="/">Back to home</Link>
    </div>
  );
}
