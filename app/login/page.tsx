import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { signInWithGithub } from "@/app/actions/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4">
      <div className="flex w-full max-w-sm flex-col">
        <Link href="/" className="mb-10">
          <Wordmark />
        </Link>
        <h1 className="text-2xl font-medium tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          GitHub is the identity provider. Repo access comes from the Purser GitHub App after you
          connect a repository.
        </p>
        {params.error ? (
          <p className="mt-4 text-sm text-destructive">Could not complete sign in. Try again.</p>
        ) : null}
        {configured ? (
          <form action={signInWithGithub} className="mt-8">
            <input type="hidden" name="next" value={params.next || "/dashboard"} />
            <Button className="w-full" size="lg" type="submit">
              Continue with GitHub
            </Button>
          </form>
        ) : (
          <div className="mt-8 space-y-4">
            <p className="text-sm leading-6 text-muted-foreground">
              Supabase is not configured, so GitHub login cannot run yet.
            </p>
            <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }), "w-full")}>
              Open the app with sample data
            </Link>
            <Link href="/setup" className="block text-sm underline">
              How to connect GitHub
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
