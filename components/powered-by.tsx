import { Logo } from "@/components/logo";

export function PoweredBy() {
  return (
    <a
      href="https://purser.app"
      className="mt-8 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
    >
      <Logo size="sm" className="h-5" />
      Powered by Purser
    </a>
  );
}
