import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { PREVIEW_USER } from "@/lib/preview";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { UserRow } from "@/lib/supabase/types";

export async function getDashboardSession(): Promise<{ user: UserRow; preview: boolean }> {
  if (!isSupabaseConfigured()) {
    return { user: PREVIEW_USER, preview: true };
  }
  try {
    const user = await requireUser();
    return { user, preview: false };
  } catch {
    redirect("/login?next=/dashboard");
  }
}
