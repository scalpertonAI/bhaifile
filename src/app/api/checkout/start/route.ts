import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rz } from "@/lib/razorpay";

function makeReceipt(productId: string) {
  // productId is a cuid (~25 chars). We'll keep only a short slice.
  const pid = productId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10); // 10 chars
  const ts = Date.now().toString().slice(-8); // last 8 digits of timestamp
  return `bf_${pid}_${ts}`; // total length well under 40
}


export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const slug = String(form.get("slug") || "").trim();
    const buyerEmail = String(form.get("buyerEmail") || "").trim();

    const product = await prisma.product.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        pricePaise: true,
        userId: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // 1) Create a Razorpay order (amount in paise)

    let rpOrder;
    try {
    rpOrder = await rz.orders.create({
      amount: product.pricePaise,   // in paise
      currency: "INR",
      receipt: makeReceipt(product.id),
      notes: { productSlug: slug },
    });
    } catch (e: any) {
    console.error("razorpay create order error", e);
    return NextResponse.json(
      { ok: false, error: e?.error?.description ?? "Failed to create order" },
      { status: 400 }
    );
    }

    // 2) Create our Order row (INITIATED)
    const order = await prisma.order.create({
      data: {
        productId: product.id,
        sellerId: product.userId,
        buyerEmail: buyerEmail || null,
        amountPaise: product.pricePaise,
        status: "INITIATED",
        razorpayOrderId: rpOrder.id,
      },
      select: { id: true, razorpayOrderId: true },
    });

    // 3) Return data needed to open Razorpay Checkout on client
    return NextResponse.json({
      ok: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: rpOrder.id,
      amount: product.pricePaise,
      currency: "INR",
      bfOrderId: order.id, // our order id
      productTitle: product.title,
    });
  } catch (e: any) {
    console.error("checkout/start error", e);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
