"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/footer";

export function ConditionalFooter() {
  const pathname = usePathname();
  const shouldShowFooter = !pathname.startsWith("/admin") && !pathname.startsWith("/profile");

  if (!shouldShowFooter) {
    return null;
  }

  return <Footer />;
}
