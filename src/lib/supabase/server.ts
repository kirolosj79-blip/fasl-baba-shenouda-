import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

// Server-side client — يعمل باستخدام anon key + كوكيز المستخدم، فكل
// الاستعلامات بترجع من خلاله محمية بالـRLS اللي في قاعدة البيانات، مش بس
// إخفاء في الواجهة.
export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // ignored: called from a Server Component without a writable response
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            // ignored
          }
        },
      },
    }
  );
}

// Admin client — الـService Role Key بيتقرا من env على السيرفر بس، وبيتحط في
// object مانتش بتفتحه على الـClient أبدًا. يُستخدم فقط داخل src/lib/actions
// (Server Actions) لإنشاء/تعطيل حسابات الخدام.
export function createAdminClient() {
  const { createClient: createSupabaseClient } = require("@supabase/supabase-js");
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
