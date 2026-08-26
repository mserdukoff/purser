import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import { supabaseServiceRoleKey, supabaseUrl } from "@/lib/supabase/env";

export function createAdminClient() {
  return createClient<Database>(supabaseUrl(), supabaseServiceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
