"use client";

import React from "react";
import PermissionGuard from "./PermissionGuard";
import { usePermissionGuard } from "./PermissionGuard";
import PermissionRequestModal from "./PermissionRequestModal";
import { Plus, Upload, Share2, MessageSquare } from "lucide-react";

// ============================================
// 示例1: 使用 PermissionGuard 组件包裹按钮
// ============================================

export function Example1_ButtonGuard() {
  const handlePublish = () => {
    // 用户有权限时执行的操作
    console.log("打开发布弹窗");
  };

  return (
    <PermissionGuard
      permissionId="bounty.publish" // 权限ID
      permissionName="发布悬赏" // 权限显示名称
      onPermissionGranted={handlePublish} // 有权限时的回调
    >
      <button className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-white">
        <Plus size={16} />
        发布悬赏
      </button>
    </PermissionGuard>
  );
}

// ============================================
// 示例2: 使用 Hook 方式（更灵活）
// ============================================

export function Example2_HookUsage() {
  const { showModal, checking, checkAndExecute, closeModal } =
    usePermissionGuard("creator.upload");

  const handleUpload = () => {
    // 检查权限并执行
    checkAndExecute(() => {
      // 有权限时的操作
      console.log("打开上传界面");
    });
  };

  return (
    <>
      <button
        onClick={handleUpload}
        disabled={checking}
        className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-white"
      >
        <Upload size={16} />
        {checking ? "检查中..." : "上传内容"}
      </button>

      {/* 手动控制弹窗显示 */}
      <PermissionRequestModal
        isOpen={showModal}
        onClose={closeModal}
        permissionId="creator.upload"
        permissionName="上传内容"
      />
    </>
  );
}

// ============================================
// 示例3: 链接式使用
// ============================================

export function Example3_LinkUsage() {
  return (
    <PermissionGuard
      permissionId="bounty.accept"
      permissionName="接受悬赏"
      onPermissionGranted={() => {
        // 跳转到接受悬赏页面
        window.location.href = "/bounty/accept";
      }}
    >
      <a className="text-indigo-600 hover:underline cursor-pointer">
        接受悬赏
      </a>
    </PermissionGuard>
  );
}

// ============================================
// 示例4: 卡片式使用
// ============================================

export function Example4_CardUsage() {
  return (
    <PermissionGuard
      permissionId="creator.upload"
      permissionName="上传内容"
      onPermissionGranted={() => {
        console.log("打开创作编辑器");
      }}
    >
      <div className="cursor-pointer rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
          <Share2 size={24} />
        </div>
        <h3 className="mt-4 font-bold text-slate-800">共享知识</h3>
        <p className="mt-1 text-sm text-slate-500">
          分享您的经验和见解
        </p>
      </div>
    </PermissionGuard>
  );
}

// ============================================
// 示例5: 菜单项使用
// ============================================

export function Example5_MenuUsage() {
  const menuItems = [
    {
      id: "dashboard",
      label: "数据概览",
      icon: <MessageSquare size={16} />,
      permissionId: "dashboard.overview",
      onClick: () => console.log("打开数据概览"),
    },
    {
      id: "upload",
      label: "上传内容",
      icon: <Upload size={16} />,
      permissionId: "creator.upload",
      onClick: () => console.log("打开上传"),
    },
    {
      id: "publish",
      label: "发布悬赏",
      icon: <Plus size={16} />,
      permissionId: "bounty.publish",
      onClick: () => console.log("打开发布"),
    },
  ];

  return (
    <div className="space-y-2">
      {menuItems.map((item) => (
        <PermissionGuard
          key={item.id}
          permissionId={item.permissionId}
          permissionName={item.label}
          onPermissionGranted={item.onClick}
        >
          <div className="flex cursor-pointer items-center gap-3 rounded-lg px-4 py-2 text-slate-700 transition-colors hover:bg-slate-100">
            {item.icon}
            <span>{item.label}</span>
          </div>
        </PermissionGuard>
      ))}
    </div>
  );
}

// ============================================
// 完整使用说明
// ============================================

/*
使用步骤：

1. 导入组件
   import PermissionGuard from "@/components/PermissionGuard";
   或
   import { usePermissionGuard } from "@/components/PermissionGuard";

2. 包裹需要权限的元素
   <PermissionGuard
     permissionId="权限ID"      // 必需：权限标识符
     permissionName="权限名称"   // 可选：显示名称
     onPermissionGranted={回调}  // 必需：有权限时执行
   >
     <button>功能按钮</button>
   </PermissionGuard>

3. 权限ID列表（参考 permission-modules.ts）：
   - bounty.publish    - 发布悬赏
   - bounty.accept     - 接受悬赏
   - creator.upload    - 上传内容
   - creator.manage    - 内容管理
   - earnings.withdraw - 提现
   - dashboard.profile - 基本资料
   - ...等等

特性：
- 自动检测用户权限
- 无权限时弹出申请弹窗
- 申请成功后自动执行原操作
- 审核中状态可撤销
- 被驳回可重新申请
- 支持任意子元素（按钮、链接、卡片等）
*/
