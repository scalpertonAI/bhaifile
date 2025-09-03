"use client";

import { useState } from "react";

export default function BuyBox({ slug, pricePaise, title }: { slug: string; pricePaise: number; title: string }) {
  const [email, setEmail] = useState("");

  async function startCheckout() {
    if (!email) {
      alert("Please enter your email");
      return;
    }

    const form = new FormData();
    form.append("slug", slug);
    form.append("buyerEmail", email);

    const res = await fetch("/api/checkout/start", { method: "POST", body: form });
    const data = await res.json();
    if (!data.ok) {
      alert("Failed to start checkout");
      return;
    }

    // @ts-ignore
    const Razorpay = (await import("razorpay/dist/razorpay")).default || (window as any).Razorpay;

    const options = {
      key: data.keyId,
      amount: data.amount,
      currency: data.currency,
      name: "BhaiFile",
      description: title,
      order_id: data.orderId,
      prefill: { email },
      theme: { color: "#111111" },
      handler: function () {
        // Show a "processing" page; webhook will complete the order and we’ll fetch link there
        window.location.href = `/order/${data.bfOrderId}`;
      },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  }

  return (
    <div className="flex items-center justify-between border rounded p-4 bg-white gap-3">
      <div className="text-xl font-medium">₹{(pricePaise / 100).toFixed(2)}</div>
      <input
        className="border rounded px-3 py-2 text-sm flex-1"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button onClick={startCheckout} className="px-4 py-2 bg-black text-white rounded">
        Buy
      </button>
    </div>
  );
}
