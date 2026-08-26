import { cn } from "@/lib/utils";

export function Logo({
  className,
  size = "md",
  invert = false,
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
  invert?: boolean;
}) {
  const sizes = {
    sm: "h-8",
    md: "h-10",
    lg: "h-28",
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.svg"
      alt="Purser"
      className={cn("w-auto object-contain", sizes[size], invert && "brightness-0 invert", className)}
    />
  );
}

export function Wordmark({ className, invert }: { className?: string; invert?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <Logo size="sm" invert={invert} />
      Purser
    </span>
  );
}
