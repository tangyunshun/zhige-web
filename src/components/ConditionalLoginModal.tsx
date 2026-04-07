"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { SharedLoginModal } from "@/components/SharedLoginModal";

export function ConditionalLoginModal() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // 过滤掉 Vite 的内部路径
  if (pathname.startsWith("/@vite")) {
    console.log(`ConditionalLoginModal: 跳过 Vite 内部路径 ${pathname}`);
    return null;
  }

  // 如果 URL 包含 login=true 参数，不显示弹窗（用户主动访问登录页）
  if (searchParams.get("login") === "true") {
    console.log(`ConditionalLoginModal: 检测到 login=true 参数，不显示弹窗`);
    return null;
  }

  const shouldShowLoginModal =
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/profile") &&
    !pathname.startsWith("/forgot-password");

  console.log(
    `ConditionalLoginModal: 当前路径 ${pathname}，是否显示登录模态框：${shouldShowLoginModal}`,
  );

  if (!shouldShowLoginModal) {
    return null;
  }

  return <SharedLoginModal />;
}
