import { auth } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await auth();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Creator Dashboard</h1>
      <p className="text-neutral-700">
        Welcome {session?.user?.name ?? "creator"} — this is your home. Day 2 we’ll add profile, file upload, and product creation.
      </p>
      <p className="text-sm">
          Manage <a className="underline" href="/dashboard/products">Products</a> or <a className="underline" href="/dashboard/products/new">Create one</a>.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border bg-white p-4">Sales: 0</div>
        <div className="rounded-lg border bg-white p-4">Revenue: ₹0</div>
        <div className="rounded-lg border bg-white p-4">Products: 0</div>
      </div>
    </div>
  );
}
