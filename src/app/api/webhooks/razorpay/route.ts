import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { RAZORPAY_WEBHOOK_SECRET } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";

  const expected = crypto
    .createHmac("sha256", RAZORPAY_WEBHOOK_SECRET)
    .update(raw)
    .digest("hex");

  if (signature !== expected) {
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw);

  // We handle payment.captured (most reliable for successful payments)
  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const rpOrderId = payment.order_id as string | undefined;
    const rpPaymentId = payment.id as string;

    if (rpOrderId) {
      const order = await prisma.order.findFirst({ where: { razorpayOrderId: rpOrderId } });
      if (order && order.status !== "PAID") {
        await prisma.order.update({
          where: { id: order.id },
          data: { status: "PAID", razorpayPaymentId: rpPaymentId },
        });
      }
    }
  }

  // You can also handle 'order.paid' if you prefer.
  return NextResponse.json({ ok: true });
}
