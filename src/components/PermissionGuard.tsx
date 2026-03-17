"use client";

import React, { useState } from "react";
import PermissionRequestModal from "./PermissionRequestModal";
import { checkPermission } from "@/hooks/usePermission";

interface PermissionGuardProps {
  permissionId: string;
  permissionName?: string;
  children: React.ReactNode;
  onPermissionGranted?: () => void;
}

// 权限守卫组件 - 包裹需要权限的功能按钮或区域
export default function PermissionGuard({
  permissionId,
  permissionName,
  children,
  onPermissionGranted,
}: PermissionGuardProps) {
  const [showModal, setShowModal] = useState(false);
  const [checking, setChecking] = useState(false);

  // 检查权限并处理
  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (checking) return;

    setChecking(true);

    try {
      const result = await checkPermission(permissionId);

      if (result.hasPermission) {
        onPermissionGranted?.();
      } else {
        setShowModal(true);
      }
    } catch (error) {
      console.error("检查权限失败:", error);
      setShowModal(true);
    } finally {
      setChecking(false);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
  };

  const handleModalSuccess = () => {
    checkPermission(permissionId).then((result) => {
      if (result.hasPermission) {
        onPermissionGranted?.();
      }
    });
  };

  return (
    <>
      <div
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick(e as unknown as React.MouseEvent);
          }
        }}
        role="button"
        tabIndex={0}
        style={{ 
          display: 'inline-block',
          opacity: checking ? 0.7 : 1,
          pointerEvents: checking ? 'none' : 'auto',
          cursor: 'pointer'
        }}
      >
        {children}
      </div>

      <PermissionRequestModal
        isOpen={showModal}
        onClose={handleModalClose}
        permissionId={permissionId}
        permissionName={permissionName}
        onSuccess={handleModalSuccess}
      />
    </>
  );
}

// Hook: 使用权限守卫
export function usePermissionGuard(permissionId: string) {
  const [showModal, setShowModal] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [checking, setChecking] = useState(false);

  const checkAndExecute = async (onGranted: () => void) => {
    if (checking) return;

    setChecking(true);

    try {
      const result = await checkPermission(permissionId);

      if (result.hasPermission) {
        setHasPermission(true);
        onGranted();
      } else {
        setHasPermission(false);
        setShowModal(true);
      }
    } catch (error) {
      console.error("检查权限失败:", error);
      setShowModal(true);
    } finally {
      setChecking(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
  };

  return {
    showModal,
    hasPermission,
    checking,
    checkAndExecute,
    closeModal,
  };
}
