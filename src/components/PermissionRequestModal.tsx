"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Shield,
  Clock,
  AlertCircle,
  CheckCircle,
  Loader2,
  FileText,
  Calendar,
  Info,
} from "lucide-react";
import {
  checkPermission,
  submitPermissionRequest,
  cancelPermissionRequest,
  DURATION_OPTIONS,
  getDurationLabel,
  PermissionCheckResult,
} from "@/hooks/usePermission";
import { permissionModules } from "@/config/permission-modules";

interface PermissionRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  permissionId: string;
  permissionName?: string;
  onSuccess?: () => void;
}

export default function PermissionRequestModal({
  isOpen,
  onClose,
  permissionId,
  permissionName,
  onSuccess,
}: PermissionRequestModalProps) {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [permissionStatus, setPermissionStatus] =
    useState<PermissionCheckResult>({
      hasPermission: false,
      status: "denied",
    });
  const [reason, setReason] = useState("");
  const [duration, setDuration] = useState("1_month");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // 确保只在客户端渲染
  useEffect(() => {
    setMounted(true);
  }, []);

  // 获取权限信息
  const permissionInfo = permissionModules
    .flatMap((m) => m.permissions)
    .find((p) => p.id === permissionId);

  const displayName = permissionName || permissionInfo?.name || permissionId;
  const moduleName = permissionInfo
    ? permissionModules.find((m) =>
        m.permissions.some((p) => p.id === permissionId),
      )?.name
    : "";

  useEffect(() => {
    if (isOpen && permissionId) {
      setLoading(true);
      setError("");
      setSuccess("");
      setReason("");
      setDuration("1_month");
      checkPermissionStatus();
    }
  }, [isOpen, permissionId]);

  const checkPermissionStatus = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    const result = await checkPermission(permissionId);
    setPermissionStatus(result);
    setLoading(false);
  };

  const handleSubmit = async () => {
    // 验证
    if (!reason.trim()) {
      setError("请填写申请理由");
      return;
    }
    if (reason.trim().length < 10) {
      setError("申请理由至少需要10个字符");
      return;
    }
    if (!duration) {
      setError("请选择使用时长");
      return;
    }

    setSubmitting(true);
    setError("");

    const result = await submitPermissionRequest(
      permissionId,
      reason,
      duration,
    );

    if (result.success) {
      setSuccess(result.message);
      setPermissionStatus({
        ...permissionStatus,
        status: "pending",
        requestId: result.requestId,
      });
      onSuccess?.();
    } else {
      setError(result.message);
    }

    setSubmitting(false);
  };

  const handleCancel = async () => {
    if (!permissionStatus.requestId) return;

    setCancelling(true);
    const result = await cancelPermissionRequest(permissionStatus.requestId);

    if (result.success) {
      setSuccess("申请已撤销，您可以重新申请");
      setPermissionStatus({
        hasPermission: false,
        status: "denied",
      });
      setReason("");
    } else {
      setError(result.message);
    }

    setCancelling(false);
  };

  const handleClose = () => {
    setReason("");
    setDuration("1_month");
    setError("");
    setSuccess("");
    onClose();
  };

  if (!isOpen) return null;

  // 渲染状态图标
  const renderStatusIcon = () => {
    switch (permissionStatus.status) {
      case "granted":
        return (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle className="h-6 w-6 text-emerald-600" />
          </div>
        );
      case "pending":
        return (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
            <Clock className="h-6 w-6 text-amber-600" />
          </div>
        );
      case "rejected":
        return (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
            <AlertCircle className="h-6 w-6 text-rose-600" />
          </div>
        );
      case "expired":
        return (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <Calendar className="h-6 w-6 text-slate-600" />
          </div>
        );
      default:
        return (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
            <Shield className="h-6 w-6 text-indigo-600" />
          </div>
        );
    }
  };

  // 渲染状态标题
  const renderStatusTitle = () => {
    switch (permissionStatus.status) {
      case "granted":
        return (
          <h3 className="text-sm font-bold text-emerald-700">您已拥有此权限</h3>
        );
      case "pending":
        return (
          <h3 className="text-sm font-bold text-amber-700">权限申请审核中</h3>
        );
      case "rejected":
        return (
          <h3 className="text-sm font-bold text-rose-700">权限申请被驳回</h3>
        );
      case "expired":
        return <h3 className="text-sm font-bold text-slate-700">权限已过期</h3>;
      default:
        return <h3 className="text-sm font-bold text-indigo-700">申请权限</h3>;
    }
  };

  // 渲染状态描述
  const renderStatusDesc = () => {
    switch (permissionStatus.status) {
      case "granted":
        return (
          <p className="text-xs text-slate-600">
            您已获得<strong>{displayName}</strong>权限
            {permissionStatus.expiresAt && (
              <span>
                ，有效期至
                {new Date(permissionStatus.expiresAt).toLocaleDateString(
                  "zh-CN",
                )}
              </span>
            )}
          </p>
        );
      case "pending":
        return (
          <p className="text-xs text-slate-600">
            您已提交<strong>{displayName}</strong>权限的申请，管理员正在审核中
          </p>
        );
      case "rejected":
        return (
          <div className="text-xs text-slate-600">
            <p>
              您申请的<strong>{displayName}</strong>权限未通过审核
            </p>
            {permissionStatus.rejectReason && (
              <p className="mt-1 text-rose-600">
                驳回原因：{permissionStatus.rejectReason}
              </p>
            )}
          </div>
        );
      case "expired":
        return (
          <p className="text-xs text-slate-600">
            您的<strong>{displayName}</strong>权限已过期，需要重新申请
          </p>
        );
      default:
        return (
          <p className="text-xs text-slate-600">
            您当前没有<strong>{displayName}</strong>权限，如果需要请向管理员申请
          </p>
        );
    }
  };

  // 使用 createPortal 渲染到 body
  if (!mounted || !isOpen) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[80vh] w-full max-w-sm flex-col rounded-xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
              <Shield size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">权限申请</h3>
              <p className="text-[10px] text-slate-400">{moduleName}</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="rounded-full p-1.5 transition-colors hover:bg-slate-100"
          >
            <X size={16} className="text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
              <p className="mt-2 text-xs text-slate-500">正在检查权限状态...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 状态展示 */}
              <div className="flex flex-col items-center rounded-lg bg-slate-50 p-4 text-center">
                {renderStatusIcon()}
                <div className="mt-2">{renderStatusTitle()}</div>
                <div className="mt-1">{renderStatusDesc()}</div>
              </div>

              {/* 错误提示 */}
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              {/* 成功提示 */}
              {success && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-600">
                  <CheckCircle size={14} />
                  {success}
                </div>
              )}

              {/* 申请表单 - 仅在denied或rejected或expired状态显示 */}
              {(permissionStatus.status === "denied" ||
                permissionStatus.status === "rejected" ||
                permissionStatus.status === "expired") && (
                <div className="space-y-3">
                  {/* 申请理由 */}
                  <div>
                    <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-700">
                      <FileText size={14} className="text-indigo-500" />
                      申请理由
                      <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="请详细说明您申请此权限的原因和用途（至少10个字符）"
                      className="min-h-[80px] w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                    />
                    <p className="mt-1 text-[10px] text-slate-400">
                      已输入 {reason.length} 个字符
                      {reason.length < 10 && (
                        <span className="text-rose-500">（至少10个字符）</span>
                      )}
                    </p>
                  </div>

                  {/* 使用时长 */}
                  <div>
                    <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-700">
                      <Calendar size={14} className="text-indigo-500" />
                      使用时长
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {DURATION_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setDuration(option.value)}
                          className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-all ${
                            duration === option.value
                              ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 flex items-start gap-1 text-[10px] text-slate-500">
                      <Info size={10} className="mt-0.5 shrink-0" />
                      权限有效期从管理员审核通过后开始计算
                    </p>
                  </div>
                </div>
              )}

              {/* 审核中状态的操作 */}
              {permissionStatus.status === "pending" && (
                <div className="rounded-lg bg-amber-50 p-3">
                  <p className="text-[11px] text-amber-800">
                    <Info size={12} className="mr-1 inline-block" />
                    申请提交后，管理员将在1-3个工作日内完成审核。审核期间您可以撤销申请并重新提交。
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-100 p-3">
          {(permissionStatus.status === "denied" ||
            permissionStatus.status === "rejected" ||
            permissionStatus.status === "expired") && (
            <button
              onClick={handleSubmit}
              disabled={submitting || !reason.trim() || reason.trim().length < 10}
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-xs font-medium text-white shadow-md shadow-indigo-200 transition-all hover:shadow-lg hover:shadow-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  提交中...
                </>
              ) : (
                "提交申请"
              )}
            </button>
          )}

          {permissionStatus.status === "pending" && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-600 transition-all hover:bg-rose-100"
            >
              {cancelling ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  撤销中...
                </>
              ) : (
                "撤销申请"
              )}
            </button>
          )}

          <button
            onClick={handleClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-all hover:bg-slate-50"
          >
            {permissionStatus.status === "granted" ? "确定" : "关闭"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
