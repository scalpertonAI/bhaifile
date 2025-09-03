import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.redirect(new URL("/api/auth/signin", req.url));

  const form = await req.formData();
  const handle = String(form.get("handle") || "").trim();
  const upiId = String(form.get("upiId") || "").trim();
  const gstin = String(form.get("gstin") || "").trim();

  // basic validation
  if (!handle || !/^[a-z0-9-_.]{3,20}$/i.test(handle)) {
    return NextResponse.redirect(new URL("/dashboard/profile?error=handle", req.url));
  }

  // save
  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { handle, upiId, gstin },
    });
  } catch (e) {
    // handle unique handle clashes, etc.
  }

  return NextResponse.redirect(new URL("/dashboard?updated=1", req.url));
}
