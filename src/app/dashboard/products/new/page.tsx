import { auth } from "@/lib/auth";

export default async function NewProductPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Create Product</h1>
      <form action="/dashboard/products/create" method="post" encType="multipart/form-data" className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Title</label>
          <input name="title" className="w-full border rounded px-3 py-2" placeholder="C++ Interview Cheatsheet" required />
        </div>
        <div>
          <label className="block text-sm mb-1">Price (₹)</label>
          <input name="price" type="number" min="1" className="w-full border rounded px-3 py-2" placeholder="99" required />
          <p className="text-xs text-neutral-500 mt-1">We will convert to paise internally.</p>
        </div>
        <div>
          <label className="block text-sm mb-1">File (PDF/ZIP/Image)</label>
          <input name="file" type="file" accept=".pdf,.zip,.jpg,.jpeg,.png" className="w-full" required />
        </div>
        <div>
          <label className="block text-sm mb-1">Description (optional)</label>
          <textarea name="description" className="w-full border rounded px-3 py-2" rows={4} placeholder="Short description..." />
        </div>
        <button className="px-4 py-2 bg-black text-white rounded">Create</button>
      </form>
    </div>
  );
}
