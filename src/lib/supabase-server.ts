// Server-side Supabase client (use SECRET KEY here)
import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.SUPABASE_URL!;
export const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY!;
export const SUPABASE_PRODUCTS_BUCKET =
  process.env.SUPABASE_PRODUCTS_BUCKET || "products";

export const supabaseService = createClient(
  SUPABASE_URL,
  SUPABASE_SECRET_KEY,
  { auth: { persistSession: false } }
);
