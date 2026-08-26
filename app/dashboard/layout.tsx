import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { DashboardNav } from "@/components/dashboard-nav";
import { Wordmark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { getDashboardSession } from "@/lib/dashboard-session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, preview } = await getDashboardSession();

  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-border bg-sidebar px-3 py-5 md:flex">
        <Link href="/" className="px-2.5 text-foreground">
          <Wordmark />
        </Link>
        <div className="mt-8 flex-1">
          <DashboardNav />
        </div>
        <div className="space-y-3 px-2.5 text-sm">
          <p className="text-muted-foreground">@{user.github_login}</p>
          {preview ? (
            <Link href="/setup" className="block text-muted-foreground hover:text-foreground">
              Connect GitHub
            </Link>
          ) : (
            <form action={signOut}>
              <Button variant="ghost" size="sm" className="-ml-2.5">
                Sign out
              </Button>
            </form>
          )}
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 md:hidden">
          <Link href="/dashboard">
            <Wordmark />
          </Link>
          <DashboardNav orientation="horizontal" />
        </div>
        {preview ? (
          <div className="border-b border-border bg-muted px-4 py-2 text-sm text-muted-foreground">
            Sample data.{" "}
            <Link href="/setup" className="text-foreground underline">
              Set up GitHub to use your own repos.
            </Link>
          </div>
        ) : null}
        <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">{children}</div>
      </div>
    </div>
  );
}
