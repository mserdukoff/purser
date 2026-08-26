"use client";

import { useEffect } from "react";

export function WidgetDemo({ slug }: { slug: string }) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "/widget.js";
    script.async = true;
    script.setAttribute("data-slug", slug);
    document.body.appendChild(script);
    return () => {
      script.remove();
      document.querySelectorAll(`[data-purser-launcher="${slug}"]`).forEach((node) => node.remove());
      delete (window as Window & Record<string, unknown>)[`__purserLauncher_${slug}`];
    };
  }, [slug]);

  return null;
}
