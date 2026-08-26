import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { NavLinks } from "@/components/marketing/nav-links";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader({ signedIn }: { signedIn?: boolean }) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-foreground">
          <Wordmark />
        </Link>
        <nav className="flex items-center gap-1">
          <NavLinks />
          <Link href="/dashboard" className={cn(buttonVariants({ size: "sm" }), "ml-2")}>
            {signedIn ? "Dashboard" : "Open app"}
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground">
        <p>Purser</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/how-it-works" className="hover:text-foreground">
            How it works
          </Link>
          <Link href="/demo" className="hover:text-foreground">
            Sample changelog
          </Link>
          <Link href="/setup" className="hover:text-foreground">
            Setup
          </Link>
          <Link href="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
        </div>
      </div>
    </footer>
  );
}
