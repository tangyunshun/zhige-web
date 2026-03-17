"use client";

import React, { useState } from "react";
import PermissionRequestModal from "./PermissionRequestModal";
import { checkPermission } from "@/hooks/usePermission";

// 测试组件 - 用于验证权限守卫功能
export default function PermissionGuardTest() {
  const [showModal, setShowModal] = useState(false);
  const [status, setStatus] = useState<string>("");

  const handleTest = async () => {
    setStatus("检查中...");
    try {
      const result = await checkPermission("bounty.publish");
      setStatus(`检查结果: ${JSON.stringify(result)}`);
      
      if (!result.hasPermission) {
        setShowModal(true);
      }
    } catch (error) {
      setStatus(`错误: ${error}`);
      setShowModal(true);
    }
  };

  return (
    <div className="p-8">
      <h2 className="mb-4 text-xl font-bold">权限守卫测试</h2>
      
      <button
        onClick={handleTest}
        className="rounded-lg bg-indigo-500 px-4 py-2 text-white hover:bg-indigo-600"
      >
        测试权限检查 (bounty.publish)
      </button>
      
      {status && (
        <div className="mt-4 rounded-lg bg-slate-100 p-4">
          <p className="text-sm">{status}</p>
        </div>
      )}
      
      <PermissionRequestModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        permissionId="bounty.publish"
        permissionName="发布悬赏"
      />
    </div>
  );
}
