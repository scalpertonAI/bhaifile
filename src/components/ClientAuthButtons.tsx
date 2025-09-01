// src/components/ClientAuthButtons.tsx
"use client";

import { signIn, signOut, useSession } from "next-auth/react";

export default function ClientAuthButtons() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <button className="text-sm px-3 py-1.5 rounded border">...</button>;
  }

  if (session?.user) {
    return (
      <button
        onClick={() => signOut()}
        className="text-sm px-3 py-1.5 rounded border"
      >
        Sign out
      </button>
    );
  }

  return (
    <button
      onClick={() => signIn("google")}
      className="text-sm px-3 py-1.5 rounded border"
    >
      Sign in with Google
    </button>
  );
}
