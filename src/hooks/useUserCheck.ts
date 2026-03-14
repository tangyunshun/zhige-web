"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface UserCheckResult {
  success: boolean;
  message?: string;
}

export function useUserCheck() {
  const router = useRouter();

  const handleUserNotExist = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("zhige_user");
      localStorage.removeItem("zhige_token");
      document.cookie = "zhige_token=; path=/; max-age=0;";
      toast.error("用户不存在，请重新登录");
      const homeUrl = new URL(window.location.origin);
      homeUrl.searchParams.set("auth", "login");
      window.location.href = homeUrl.toString();
    }
  };

  const checkResult = (result: UserCheckResult) => {
    if (!result.success && result.message === "用户不存在") {
      handleUserNotExist();
      return false;
    }
    return true;
  };

  return {
    handleUserNotExist,
    checkResult,
  };
}
