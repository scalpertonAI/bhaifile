import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supabaseService, SUPABASE_PRODUCTS_BUCKET } from "@/lib/supabase-server";
import { PrismaClient } from "@prisma/client";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const orderId = params.id;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { product: true },
  });

  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.status !== "PAID") return NextResponse.json({ error: "Order not paid" }, { status: 400 });

  // Check download limits (basic)
  const dl = await prisma.downloadLink.findFirst({ where: { orderId } });
  if (dl && dl.used >= dl.maxDownloads) {
    return NextResponse.json({ error: "Download limit reached" }, { status: 403 });
  }

  // Create (or refresh) signed URL (valid for 15 minutes)
  const { data, error } = await supabaseService.storage
    .from(SUPABASE_PRODUCTS_BUCKET)
    .createSignedUrl(order.product.fileKey, 15 * 60);
  if (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create signed URL" }, { status: 500 });
  }

  if (!dl) {
    await prisma.downloadLink.create({
      data: {
        orderId,
        signedUrl: data.signedUrl,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        maxDownloads: 3,
        used: 0,
      },
    });
  } else {
    await prisma.downloadLink.update({
      where: { id: dl.id },
      data: {
        signedUrl: data.signedUrl,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });
  }

  return NextResponse.redirect(data.signedUrl);
}
