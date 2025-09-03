import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { supabaseService, SUPABASE_PRODUCTS_BUCKET } from "@/lib/supabase-server";
import slugify from "slugify";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.redirect(new URL("/api/auth/signin", req.url));

  const form = await req.formData();
  const title = String(form.get("title") || "").trim();
  const price = Number(form.get("price") || 0);
  const description = String(form.get("description") || "").trim();
  const file = form.get("file") as File | null;

  if (!title || !price || !file) {
    return NextResponse.redirect(new URL("/dashboard/products/new?error=missing", req.url));
  }

  // convert to paise (₹99 => 9900)
  const pricePaise = Math.round(price * 100);

  // get user & handle
  const userId = session.user.id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.handle) {
    return NextResponse.redirect(new URL("/dashboard/profile?error=handle_required", req.url));
  }

  // prepare storage path
  const fileExt = file.name.split(".").pop() || "bin";
  const fileBase = file.name.replace(/\.[^.]+$/, "");
  const slugBase = slugify(`${title}-${fileBase}`, { lower: true, strict: true }).slice(0, 60);
  const slug = await uniqueSlug(slugBase);

  const objectKey = `${userId}/${slug}.${fileExt}`;

  // upload to Supabase (private bucket)
  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadErr } = await supabaseService.storage
    .from(SUPABASE_PRODUCTS_BUCKET)
    .upload(objectKey, new Uint8Array(arrayBuffer), { upsert: false });

  if (uploadErr) {
    console.error(uploadErr);
    return NextResponse.redirect(new URL("/dashboard/products/new?error=upload", req.url));
  }

  // create DB record
  await prisma.product.create({
    data: {
      userId,
      title,
      description,
      pricePaise,
      slug,
      fileKey: objectKey,
      fileName: file.name,
      status: "ACTIVE",
    },
  });

  return NextResponse.redirect(new URL(`/p/${slug}`, req.url));
}

async function uniqueSlug(base: string) {
  // ensure slug uniqueness
  let candidate = base || "product";
  let i = 1;
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate } });
    if (!existing) return candidate;
    candidate = `${base}-${i++}`;
  }
}
