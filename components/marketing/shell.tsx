import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { getAuthUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function getSignedIn() {
  if (!isSupabaseConfigured()) return false;
  try {
    return Boolean(await getAuthUser());
  } catch {
    return false;
  }
}

export async function MarketingShell({
  children,
  width = "wide",
}: {
  children: ReactNode;
  width?: "wide" | "narrow";
}) {
  const signedIn = await getSignedIn();

  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader signedIn={signedIn} />
      <main
        className={`mx-auto w-full flex-1 px-4 py-16 ${width === "wide" ? "max-w-5xl" : "max-w-2xl"}`}
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
