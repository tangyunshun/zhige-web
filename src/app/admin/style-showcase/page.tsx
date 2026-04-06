"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  X,
  Info,
  AlertTriangle as Warning,
  Trash2,
  Shield,
  ChevronRight,
} from "lucide-react";
import AdminHeader from '@/app/admin/components/AdminHeader';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning" | "info";
  variant?: string;
}

// 基础确认对话框组件
function BaseConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      bg: "bg-rose-50",
      border: "border-rose-200",
      titleColor: "text-rose-900",
      iconColor: "text-rose-600",
      iconBg: "bg-rose-100",
      confirmBg: "bg-rose-600",
      confirmHover: "hover:bg-rose-700",
    },
    warning: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      titleColor: "text-amber-900",
      iconColor: "text-amber-600",
      iconBg: "bg-amber-100",
      confirmBg: "bg-indigo-600",
      confirmHover: "hover:bg-indigo-700",
    },
    info: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      titleColor: "text-blue-900",
      iconColor: "text-blue-600",
      iconBg: "bg-blue-100",
      confirmBg: "bg-indigo-600",
      confirmHover: "hover:bg-indigo-700",
    },
  };

  const styles = typeStyles[type];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        className={`w-full max-w-sm rounded-xl p-4 shadow-lg ${styles.bg} border ${styles.border} animate-in fade-in zoom-in-95 scale-95 transform opacity-90 transition-all duration-200`}
      >
        <div className="mb-3 flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-md ${styles.iconBg}`}
            >
              <AlertTriangle size={16} className={styles.iconColor} />
            </div>
            <h3 className={`text-base font-semibold ${styles.titleColor}`}>
              {title}
            </h3>
          </div>
          <button
            onClick={onCancel}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-slate-600">{message}</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-md px-3 py-1.5 text-xs font-medium text-white transition-colors ${styles.confirmBg} ${styles.confirmHover}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// 现代简约风格
function ModernConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeColors = {
    danger: "text-rose-600",
    warning: "text-indigo-600",
    info: "text-indigo-600",
  };

  const confirmColors = {
    danger: "bg-rose-600 hover:bg-rose-700",
    warning: "bg-indigo-600 hover:bg-indigo-700",
    info: "bg-indigo-600 hover:bg-indigo-700",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="animate-in fade-in zoom-in-95 w-full max-w-sm scale-95 transform rounded-lg border border-slate-100 bg-white p-5 opacity-90 shadow-xl transition-all duration-200">
        <div className="mb-4 flex items-start justify-between">
          <h3 className={`text-base font-semibold ${typeColors[type]}`}>
            {title}
          </h3>
          <button
            onClick={onCancel}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-slate-600">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors ${confirmColors[type]}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// 卡片风格
function CardConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      border: "border-rose-200",
      titleColor: "text-rose-800",
      confirmBg: "bg-rose-600",
      confirmHover: "hover:bg-rose-700",
    },
    warning: {
      border: "border-indigo-200",
      titleColor: "text-indigo-800",
      confirmBg: "bg-indigo-600",
      confirmHover: "hover:bg-indigo-700",
    },
    info: {
      border: "border-indigo-200",
      titleColor: "text-indigo-800",
      confirmBg: "bg-indigo-600",
      confirmHover: "hover:bg-indigo-700",
    },
  };

  const styles = typeStyles[type];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        className={`w-full max-w-sm rounded-xl border bg-white p-5 shadow-lg ${styles.border} animate-in fade-in zoom-in-95 scale-95 transform opacity-90 transition-all duration-200`}
      >
        <div className="mb-4">
          <h3 className={`text-lg font-semibold ${styles.titleColor} mb-2`}>
            {title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">{message}</p>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors ${styles.confirmBg} ${styles.confirmHover}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// 扁平化风格
function FlatConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeColors = {
    danger: {
      primary: "bg-rose-500",
      secondary: "text-rose-700",
      hover: "hover:bg-rose-600",
    },
    warning: {
      primary: "bg-indigo-600",
      secondary: "text-indigo-700",
      hover: "hover:bg-indigo-700",
    },
    info: {
      primary: "bg-indigo-600",
      secondary: "text-indigo-700",
      hover: "hover:bg-indigo-700",
    },
  };

  const colors = typeColors[type];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="animate-in fade-in zoom-in-95 w-full max-w-sm scale-95 transform rounded-lg bg-white p-5 opacity-90 shadow-md transition-all duration-200">
        <div className="mb-4 flex items-start justify-between">
          <h3 className="text-base font-medium text-slate-800">{title}</h3>
          <button
            onClick={onCancel}
            className="text-slate-400 transition-colors hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-slate-600">{message}</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded px-4 py-2 text-sm font-medium text-white transition-colors ${colors.primary} ${colors.hover}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// 质感风格
function MaterialConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      icon: <Trash2 size={20} className="text-rose-600" />,
      confirmBg: "bg-rose-600",
      confirmHover: "hover:bg-rose-700",
    },
    warning: {
      icon: <AlertTriangle size={20} className="text-indigo-600" />,
      confirmBg: "bg-indigo-600",
      confirmHover: "hover:bg-indigo-700",
    },
    info: {
      icon: <Info size={20} className="text-indigo-600" />,
      confirmBg: "bg-indigo-600",
      confirmHover: "hover:bg-indigo-700",
    },
  };

  const styles = typeStyles[type];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="animate-in fade-in zoom-in-95 w-full max-w-sm scale-95 transform rounded-lg bg-white p-6 opacity-90 shadow-lg transition-all duration-200">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
            {styles.icon}
          </div>
          <h3 className="text-lg font-medium text-slate-900">{title}</h3>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-slate-600">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors ${styles.confirmBg} ${styles.confirmHover}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// 极简风格
function MinimalConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeColors = {
    danger: "text-rose-600 border-rose-200",
    warning: "text-indigo-600 border-indigo-200",
    info: "text-indigo-600 border-indigo-200",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        className={`w-full max-w-sm rounded-md border bg-white p-4 shadow-sm ${typeColors[type]} animate-in fade-in zoom-in-95 scale-95 transform opacity-90 transition-all duration-200`}
      >
        <h3 className="mb-2 text-base font-medium">{title}</h3>
        <p className="mb-4 text-sm text-slate-600">{message}</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-3 py-1.5 text-xs font-medium text-white transition-colors ${typeColors[type].replace("text-", "bg-").replace("border-", "hover:bg-").replace("-200", "-700")}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// 深色风格
function DarkConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeColors = {
    danger: "bg-rose-600 hover:bg-rose-700",
    warning: "bg-indigo-600 hover:bg-indigo-700",
    info: "bg-indigo-600 hover:bg-indigo-700",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="animate-in fade-in zoom-in-95 w-full max-w-sm scale-95 transform rounded-lg border border-slate-700 bg-slate-800 p-5 opacity-90 shadow-xl transition-all duration-200">
        <div className="mb-4 flex items-start justify-between">
          <h3 className="text-base font-semibold text-white">{title}</h3>
          <button
            onClick={onCancel}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-700 hover:text-slate-200"
          >
            <X size={16} />
          </button>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-slate-300">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors ${typeColors[type]}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// 立体风格
function ElevatedConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      iconColor: "text-rose-500",
      iconBg: "bg-rose-100",
      confirmBg: "bg-rose-600",
      confirmHover: "hover:bg-rose-700",
    },
    warning: {
      iconColor: "text-indigo-500",
      iconBg: "bg-indigo-100",
      confirmBg: "bg-indigo-600",
      confirmHover: "hover:bg-indigo-700",
    },
    info: {
      iconColor: "text-indigo-500",
      iconBg: "bg-indigo-100",
      confirmBg: "bg-indigo-600",
      confirmHover: "hover:bg-indigo-700",
    },
  };

  const styles = typeStyles[type];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="animate-in fade-in zoom-in-95 w-full max-w-sm scale-95 transform rounded-xl bg-white p-6 opacity-90 shadow-2xl transition-all duration-200">
        <div className="mb-4 flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg ${styles.iconBg} shadow-sm`}
          >
            <AlertTriangle size={20} className={styles.iconColor} />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-slate-600">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${styles.confirmBg} ${styles.confirmHover} shadow-sm`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function StyleShowcasePage() {
  const [openDialog, setOpenDialog] = useState<string | null>(null);

  const dialogs = [
    { id: "base", name: "基础风格", component: BaseConfirmDialog },
    { id: "modern", name: "现代简约", component: ModernConfirmDialog },
    { id: "card", name: "卡片风格", component: CardConfirmDialog },
    { id: "flat", name: "扁平化风格", component: FlatConfirmDialog },
    { id: "material", name: "质感风格", component: MaterialConfirmDialog },
    { id: "minimal", name: "极简风格", component: MinimalConfirmDialog },
    { id: "dark", name: "深色风格", component: DarkConfirmDialog },
    { id: "elevated", name: "立体风格", component: ElevatedConfirmDialog },
  ];

  const handleOpenDialog = (dialogId: string) => {
    setOpenDialog(dialogId);
  };

  const handleCloseDialog = () => {
    setOpenDialog(null);
  };

  const handleConfirm = () => {
    console.log("Confirmed");
    setOpenDialog(null);
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="样式展示"
        subtitle="多种确认对话框风格展示"
        isLoading={false}
      />

      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          确认对话框风格展示
        </h2>
        <p className="mb-6 text-sm text-slate-600">
          点击下方按钮查看不同风格的确认对话框
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {dialogs.map((dialog) => (
            <div
              key={dialog.id}
              className="rounded-lg border border-slate-100 bg-slate-50 p-4 transition-all hover:shadow-sm"
            >
              <h3 className="mb-2 text-base font-medium text-slate-900">
                {dialog.name}
              </h3>
              <p className="mb-4 text-xs text-slate-500">{dialog.id}</p>
              <button
                onClick={() => handleOpenDialog(dialog.id)}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                查看效果
                <ChevronRight size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 渲染当前打开的对话框 */}
      {openDialog && (
        <>
          {" "}
          {dialogs
            .find((d) => d.id === openDialog)
            ?.component({
              isOpen: true,
              title: "确认操作",
              message: "确定要执行此操作吗？此操作无法撤销。",
              onConfirm: handleConfirm,
              onCancel: handleCloseDialog,
              type: "warning",
            })}
        </>
      )}
    </div>
  );
}
