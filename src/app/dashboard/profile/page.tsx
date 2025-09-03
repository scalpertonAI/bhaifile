import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getUser(userId: string) {
  return prisma.user.findUnique({ where: { id: userId } });
}

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await getUser(session.user.id);

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Creator Profile</h1>
      <form action="/dashboard/profile/save" method="post" className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Handle (public)</label>
          <input
            name="handle"
            defaultValue={user?.handle ?? ""}
            className="w-full border rounded px-3 py-2"
            placeholder="e.g. arjunnotes"
            required
          />
          <p className="text-xs text-neutral-500 mt-1">This appears in your product URLs.</p>
        </div>
        <div>
          <label className="block text-sm mb-1">UPI ID (for payouts)</label>
          <input
            name="upiId"
            defaultValue={user?.upiId ?? ""}
            className="w-full border rounded px-3 py-2"
            placeholder="arjun@okicici"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">GSTIN (optional)</label>
          <input
            name="gstin"
            defaultValue={user?.gstin ?? ""}
            className="w-full border rounded px-3 py-2"
            placeholder="27ABCDE1234F1Z5"
          />
        </div>
        <p className="text-sm">
            Go to your <a href="/dashboard/profile" className="underline">Profile</a> to set handle & UPI.
        </p>

        <button className="px-4 py-2 bg-black text-white rounded">Save</button>
      </form>
    </div>
  );
}
