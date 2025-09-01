// src/app/layout.tsx
import "./globals.css";
import Link from "next/link";
import { ReactNode } from "react";
// import ClientAuthButtons from "./components/ClientAuthButtons";
import ClientAuthButtons from "@/components/ClientAuthButtons";
import Providers from "@/app/providers";


export const metadata = {
  title: "BhaiFile — Sell files via UPI in seconds",
  description: "Upload a file, set a price, share a link. Instant delivery via WhatsApp + email.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-50 text-neutral-900">
      <Providers>
        <nav className="border-b bg-white">
          <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
            <Link href="/" className="font-semibold">
              BhaiFile
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="text-sm px-3 py-1.5 rounded bg-black text-white">
                Dashboard
              </Link>
              <AuthButtons />
            </div>
          </div>
        </nav>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}

// Client component inside same file? Not allowed. We'll inline below:
function AuthButtons() {
  // This is a server component file, so we can't use hooks here.
  // We'll render a client component via a wrapper:
  return <ClientAuthButtons />;
}
