"use client";

import { usePathname } from "next/navigation";
import { SharedLoginModal } from "@/components/SharedLoginModal";

export function ConditionalLoginModal() {
  const pathname = usePathname();
  // 过滤掉 Vite 的内部路径
  if (pathname.startsWith("/@vite")) {
    console.log(`ConditionalLoginModal: 跳过 Vite 内部路径 ${pathname}`);
    return null;
  }
  const shouldShowLoginModal =
    !pathname.startsWith("/admin") && !pathname.startsWith("/profile");

  console.log(
    `ConditionalLoginModal: 当前路径 ${pathname}，是否显示登录模态框: ${shouldShowLoginModal}`,
  );

  if (!shouldShowLoginModal) {
    return null;
  }

  return <SharedLoginModal />;
}
