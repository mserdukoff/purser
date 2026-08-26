"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Review" },
  { href: "/dashboard/repos", label: "Repos" },
  { href: "/dashboard/billing", label: "Billing" },
];

export function DashboardNav({ orientation = "vertical" }: { orientation?: "vertical" | "horizontal" }) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "flex text-sm",
        orientation === "vertical" ? "flex-col gap-0.5" : "flex-row gap-3"
      )}
    >
      {LINKS.map((link) => {
        const active =
          link.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "text-muted-foreground hover:text-foreground",
              orientation === "vertical" && "rounded-md px-2.5 py-1.5",
              active && "font-medium text-foreground",
              active && orientation === "vertical" && "bg-white"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
