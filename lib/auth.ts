import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { UserRow } from "@/lib/supabase/types";

function githubIdentity(user: {
  identities?: Array<{
    provider: string;
    id?: string;
    identity_data?: Record<string, unknown>;
  }> | null;
  user_metadata?: Record<string, unknown>;
}) {
  const identity = user.identities?.find((item) => item.provider === "github");
  const data = identity?.identity_data ?? {};
  const githubId = Number(
    data.provider_id ?? data.sub ?? identity?.id ?? user.user_metadata?.provider_id
  );
  const githubLogin = String(
    data.user_name ?? data.preferred_username ?? user.user_metadata?.user_name ?? ""
  );
  return { githubId, githubLogin };
}

export async function getAuthUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }
  return data.user;
}

export async function requireUser(): Promise<UserRow> {
  const authUser = await getAuthUser();
  if (!authUser) {
    throw new Error("Unauthorized");
  }
  return ensureUserProfile(authUser);
}

export async function ensureUserProfile(authUser: {
  id: string;
  email?: string | null;
  identities?: Array<{
    provider: string;
    id?: string;
    identity_data?: Record<string, unknown>;
  }> | null;
  user_metadata?: Record<string, unknown>;
}): Promise<UserRow> {
  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (existing) {
    return existing;
  }

  const { githubId, githubLogin } = githubIdentity(authUser);
  if (!githubId || !githubLogin) {
    throw new Error("GitHub identity missing from session");
  }

  const { data, error } = await admin
    .from("users")
    .insert({
      id: authUser.id,
      github_id: githubId,
      github_login: githubLogin,
      email: authUser.email ?? null,
      plan: "free",
    })
    .select("*")
    .single();

  if (error) {
    const { data: raced } = await admin
      .from("users")
      .select("*")
      .eq("id", authUser.id)
      .single();
    if (raced) return raced;
    throw error;
  }

  return data;
}
