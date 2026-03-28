"use client";

import { useEffect } from "react";

/**
 * 系统初始化检查组件
 * 在应用启动时自动检查并创建 super_admin 账号
 */
export default function InitChecker() {
  useEffect(() => {
    const initSystem = async () => {
      try {
        console.log("=== 开始系统初始化检查 ===");

        // 调用系统初始化 API
        const response = await fetch("/api/system/init");
        const result = await response.json();

        if (result.success) {
          console.log("✓ 系统初始化完成");
          if (result.data.created) {
            console.log("✓ 已创建超级管理员账号：userone");
            console.log("默认密码：userone");
            console.log("===============================");
            console.log("登录账号：userone");
            console.log("登录密码：userone");
            console.log("===============================");
          }
        } else {
          console.error("系统初始化失败:", result.message);
        }
      } catch (error) {
        console.error("系统初始化检查失败:", error);
      }
    };

    // 在客户端执行初始化检查
    initSystem();
  }, []);

  return null;
}
