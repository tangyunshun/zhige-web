"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  Shield,
  ShieldCheck,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Info,
  Package,
  Coins,
  ChevronLeft,
  FileText,
  Download,
  Key,
  X,
  Heart,
  Users,
  Eye,
  Ban,
  RefreshCw,
} from "lucide-react";
import { getUserAvatar } from "@/lib/avatar-utils";

interface UserDetail {
  id: string;
  username: string;
  nickname: string;
  avatar: string;
  role: string;
  roleName: string;
  level: number;
  points: number;
  email: string;
  phone: string;
  bio: string;
  gender: string;
  ageRange: string;
  location: string;
  tags: string[];
  lastActive: string;
  joined: string;
  status: string;
  riskScore: number;
  riskLevel: string;
  stats: {
    posts: number;
    resources: number;
    downloads: number;
    followers: number;
    following: number;
  };
  riskStats: {
    anomalies: number;
    violations: number;
    reports: number;
  };
}

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState("");
  const [actionReason, setActionReason] = useState("");
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "确认",
    cancelText: "取消",
    type: "danger" as "danger" | "warning" | "info",
    inputField: undefined as
      | {
          label: string;
          placeholder: string;
          minLength?: number;
        }
      | undefined,
    onConfirm: (input?: string) => {},
    onCancel: () => {},
  });
  const [generatedTempPassword, setGeneratedTempPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [formErrors, setFormErrors] = useState({
    nickname: "",
    email: "",
    phone: "",
  });
  const [editForm, setEditForm] = useState({
    nickname: "",
    email: "",
    phone: "",
    role: "",
    status: "",
    avatar: "",
    gender: "" as "male" | "female" | "other" | "",
    bio: "",
    tags: [] as string[],
  });
  const [newTag, setNewTag] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [roles, setRoles] = useState<any[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [statusConfigs, setStatusConfigs] = useState<
    { key: string; label: string; color: string; description?: string }[]
  >([]);

  useEffect(() => {
    if (id) {
      fetchUserDetail();
      fetchConfigs();
    }
  }, [id]);

  const fetchConfigs = async () => {
    try {
      setIsLoadingRoles(true);
      // 并行获取角色和状态配置
      const [rolesRes, statusesRes] = await Promise.all([
        fetch("/api/admin/roles", { credentials: "include" }),
        fetch("/api/admin/user-statuses", { credentials: "include" }),
      ]);

      // 处理角色配置
      if (rolesRes.ok) {
        const result = await rolesRes.json();
        let roleData = Array.isArray(result) ? result : result.data || [];
        setRoles(roleData);
      }

      // 处理状态配置
      if (statusesRes.ok) {
        const statusesData = await statusesRes.json();
        if (statusesData.success && Array.isArray(statusesData.data)) {
          setStatusConfigs(statusesData.data);
        }
      }
    } catch (error) {
      console.error("获取配置失败:", error);
    } finally {
      setIsLoadingRoles(false);
    }
  };

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const fetchUserDetail = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/admin/users/${id}`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUserDetail(data.data);
        } else {
          setError(data.message || "获取用户详情失败");
        }
      } else {
        setError(`获取用户详情失败: ${response.status}`);
      }
    } catch (err) {
      setError(
        `获取用户详情失败: ${err instanceof Error ? err.message : "未知错误"}`,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-emerald-600 bg-emerald-100";
      case "warning":
        return "text-amber-600 bg-amber-100";
      case "banned":
        return "text-rose-600 bg-rose-100";
      case "inactive":
        return "text-slate-600 bg-slate-100";
      default:
        return "text-slate-600 bg-slate-100";
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case "low":
        return "text-emerald-600 bg-emerald-100";
      case "medium":
        return "text-amber-600 bg-amber-100";
      case "high":
        return "text-rose-600 bg-rose-100";
      default:
        return "text-slate-600 bg-slate-100";
    }
  };

  // 确认对话框组件
  const ConfirmDialog = ({
    isOpen,
    title,
    message,
    confirmText,
    cancelText,
    onConfirm,
    onCancel,
    type = "danger",
    inputField,
  }: {
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    onConfirm: (input?: string) => void;
    onCancel: () => void;
    type?: "danger" | "warning" | "info";
    inputField?: {
      label: string;
      placeholder: string;
      minLength?: number;
    };
  }) => {
    const [inputValue, setInputValue] = useState("");

    if (!isOpen) return null;

    const colors = {
      danger: { bg: "bg-red-500", hover: "hover:bg-red-600" },
      warning: { bg: "bg-amber-500", hover: "hover:bg-amber-600" },
      info: { bg: "bg-blue-500", hover: "hover:bg-blue-600" },
    };

    const handleConfirm = () => {
      if (
        inputField &&
        inputField.minLength &&
        inputValue.trim().length < inputField.minLength
      ) {
        return;
      }
      onConfirm(inputValue);
      setInputValue("");
    };

    const handleCancel = () => {
      onCancel();
      setInputValue("");
    };

    const isConfirmDisabled =
      inputField && inputField.minLength
        ? inputValue.trim().length < inputField.minLength
        : false;

    return (
      <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/50 p-4">
        <div className="animate-scale-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <AlertTriangle size={24} className="text-slate-600" />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-slate-900">{title}</h3>
          <p className="mb-4 text-sm text-slate-500">{message}</p>
          {inputField && (
            <div className="mb-6 space-y-2">
              <label className="text-sm font-medium text-slate-700">
                {inputField.label}
              </label>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={inputField.placeholder}
                minLength={inputField.minLength}
                className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {inputField.minLength &&
                inputValue.trim().length > 0 &&
                inputValue.trim().length < inputField.minLength && (
                  <p className="text-xs text-red-500">
                    操作原因至少需要{inputField.minLength}个字符，当前
                    {inputValue.trim().length}个字符
                  </p>
                )}
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              {cancelText}
            </button>
            <button
              onClick={handleConfirm}
              disabled={isConfirmDisabled}
              className={`flex-1 rounded-lg ${colors[type].bg} px-4 py-2.5 text-sm font-medium text-white transition-colors ${colors[type].hover} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "活跃";
      case "warning":
        return "警告";
      case "banned":
        return "封禁";
      case "inactive":
        return "未活跃";
      default:
        return "未知";
    }
  };

  const handleEditUser = () => {
    if (!userDetail) return;
    setEditForm({
      nickname: userDetail.nickname,
      email: userDetail.email || "",
      phone: userDetail.phone || "",
      role: userDetail.role,
      status: userDetail.status,
      avatar: userDetail.avatar || "",
      gender: (userDetail.gender as "male" | "female" | "other") || "",
      bio: userDetail.bio || "",
      tags: userDetail.tags || [],
    });
    setAvatarPreview(userDetail.avatar || "");
    setFormErrors({ nickname: "", email: "", phone: "" });
    setShowEditModal(true);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarPreview(result);
        setEditForm({ ...editForm, avatar: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const generateRandomAvatar = () => {
    const randomSeed = Math.random().toString(36).substring(7);
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`;
    setAvatarPreview(avatarUrl);
    setEditForm({ ...editForm, avatar: avatarUrl });
  };

  const handleAddTag = () => {
    if (newTag.trim() && !editForm.tags.includes(newTag.trim())) {
      setEditForm({ ...editForm, tags: [...editForm.tags, newTag.trim()] });
      setNewTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setEditForm({
      ...editForm,
      tags: editForm.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  const handleSaveEdit = async () => {
    if (!userDetail) return;

    const errors: { nickname: string; email: string; phone: string } = {
      nickname: "",
      email: "",
      phone: "",
    };
    let hasError = false;

    if (!editForm.nickname.trim()) {
      errors.nickname = "昵称不能为空";
      hasError = true;
    }

    if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      errors.email = "邮箱格式不正确";
      hasError = true;
    }

    if (editForm.phone && !/^1[3-9]\d{9}$/.test(editForm.phone)) {
      errors.phone = "手机号格式不正确";
      hasError = true;
    }

    setFormErrors(errors);
    if (hasError) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/users/${userDetail.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          nickname: editForm.nickname,
          email: editForm.email || null,
          phone: editForm.phone || null,
          role: editForm.role,
          status: editForm.status,
          avatar: editForm.avatar || null,
          gender: editForm.gender || null,
          bio: editForm.bio || null,
          tags: editForm.tags,
        }),
      });

      const data = await response.json();
      if (data.success) {
        showToast("用户信息更新成功");
        setShowEditModal(false);
        fetchUserDetail();
      } else {
        showToast(data.message || "更新失败", "error");
      }
    } catch (error) {
      showToast("更新失败", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUserAction = async (action: string) => {
    if (!userDetail) return;

    if (action === "recalculate_risk") {
      setConfirmDialog({
        isOpen: true,
        title: "确认重新计算风险",
        message: `确定要重新计算用户 ${userDetail.nickname} 的风险评分吗？`,
        confirmText: "确认计算",
        cancelText: "取消",
        type: "info",
        inputField: undefined,
        onConfirm: async () => {
          try {
            const response = await fetch("/api/admin/users/action", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ userId: userDetail.id, action }),
            });

            const data = await response.json();
            if (data.success) {
              showToast(data.message || "操作成功");
              fetchUserDetail();
            } else {
              showToast(data.message || "操作失败", "error");
            }
          } catch (error) {
            showToast("操作失败", "error");
          }
        },
        onCancel: () => {
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        },
      });
    } else if (action === "ban") {
      setConfirmDialog({
        isOpen: true,
        title: "确认封禁",
        message: `确定要封禁用户 ${userDetail.nickname} 吗？`,
        confirmText: "确认封禁",
        cancelText: "取消",
        type: "danger",
        inputField: {
          label: "请填写封禁原因（至少5个字符）：",
          placeholder: "请输入封禁原因...",
          minLength: 5,
        },
        onConfirm: async (reason) => {
          if (reason && reason.trim().length >= 5) {
            try {
              const response = await fetch("/api/admin/users/action", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                  userId: userDetail.id,
                  action: "ban",
                  reason: reason.trim(),
                }),
              });

              const data = await response.json();
              if (data.success) {
                showToast(data.message || "操作成功");
                fetchUserDetail();
              } else {
                showToast(data.message || "操作失败", "error");
              }
            } catch (error) {
              showToast("操作失败", "error");
            }
          }
        },
        onCancel: () => {
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        },
      });
    } else if (action === "warn") {
      setConfirmDialog({
        isOpen: true,
        title: "确认警告",
        message: `确定要警告用户 ${userDetail.nickname} 吗？`,
        confirmText: "确认警告",
        cancelText: "取消",
        type: "warning",
        inputField: {
          label: "请填写警告原因（至少5个字符）：",
          placeholder: "请输入警告原因...",
          minLength: 5,
        },
        onConfirm: async (reason) => {
          if (reason && reason.trim().length >= 5) {
            try {
              const response = await fetch("/api/admin/users/action", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                  userId: userDetail.id,
                  action: "warn",
                  reason: reason.trim(),
                }),
              });

              const data = await response.json();
              if (data.success) {
                showToast(data.message || "操作成功");
                fetchUserDetail();
              } else {
                showToast(data.message || "操作失败", "error");
              }
            } catch (error) {
              showToast("操作失败", "error");
            }
          }
        },
        onCancel: () => {
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        },
      });
    } else if (action === "add_whitelist" || action === "remove_whitelist") {
      const isAdding = action === "add_whitelist";
      setConfirmDialog({
        isOpen: true,
        title: isAdding ? "确认加入白名单" : "确认移除白名单",
        message: isAdding
          ? `确定要将用户 ${userDetail.nickname} 加入白名单吗？`
          : `确定要将用户 ${userDetail.nickname} 从白名单中移除吗？`,
        confirmText: isAdding ? "确认添加" : "确认移除",
        cancelText: "取消",
        type: "info",
        inputField: {
          label: "请填写操作原因（至少5个字符）：",
          placeholder: "请输入操作原因...",
          minLength: 5,
        },
        onConfirm: async (reason) => {
          if (reason && reason.trim().length >= 5) {
            try {
              const response = await fetch("/api/admin/users/action", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                  userId: userDetail.id,
                  action,
                  reason: reason.trim(),
                }),
              });

              const data = await response.json();
              if (data.success) {
                showToast(data.message || "操作成功");
                fetchUserDetail();
              } else {
                showToast(data.message || "操作失败", "error");
              }
            } catch (error) {
              showToast("操作失败", "error");
            }
          }
        },
        onCancel: () => {
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        },
      });
    } else if (action === "activate") {
      setConfirmDialog({
        isOpen: true,
        title: "确认解除限制",
        message: `确定要解除用户 ${userDetail.nickname} 的限制吗？`,
        confirmText: "确认解除",
        cancelText: "取消",
        type: "info",
        inputField: {
          label: "请填写操作原因（至少5个字符）：",
          placeholder: "请输入操作原因...",
          minLength: 5,
        },
        onConfirm: async (reason) => {
          if (reason && reason.trim().length >= 5) {
            try {
              const response = await fetch("/api/admin/users/action", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                  userId: userDetail.id,
                  action: "unban",
                  reason: reason.trim(),
                }),
              });

              const data = await response.json();
              if (data.success) {
                showToast(data.message || "操作成功");
                fetchUserDetail();
              } else {
                showToast(data.message || "操作失败", "error");
              }
            } catch (error) {
              showToast("操作失败", "error");
            }
          }
        },
        onCancel: () => {
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        },
      });
    }
  };

  const handleConfirmAction = async () => {
    if (!userDetail) return;

    if (
      (actionType === "ban" ||
        actionType === "warn" ||
        actionType === "add_whitelist" ||
        actionType === "remove_whitelist") &&
      actionReason.trim().length < 5
    ) {
      showToast("操作原因至少需要5个字符", "error");
      return;
    }

    try {
      const response = await fetch("/api/admin/users/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userId: userDetail.id,
          action: actionType,
          reason: actionReason,
        }),
      });

      const data = await response.json();
      if (data.success) {
        showToast(data.message || "操作成功");
        setShowActionModal(false);
        fetchUserDetail();
      } else {
        showToast(data.message || "操作失败", "error");
      }
    } catch (error) {
      showToast("操作失败", "error");
    }
  };

  const handleResetPassword = () => {
    if (!userDetail) return;
    setGeneratedTempPassword("");
    setShowResetPasswordModal(true);
  };

  const handleConfirmResetPassword = async () => {
    if (!userDetail) return;

    const tempPassword = Math.random().toString(36).slice(-8) + "Aa1";

    try {
      const response = await fetch(
        `/api/admin/users/${userDetail.id}/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ tempPassword }),
        },
      );

      const data = await response.json();
      if (data.success) {
        setGeneratedTempPassword(tempPassword);
        showToast("密码重置成功");
      } else {
        showToast(data.message || "重置失败", "error");
      }
    } catch (error) {
      showToast("重置失败", "error");
    }
  };

  const handleDeleteUser = () => {
    if (!userDetail) return;
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!userDetail) return;

    try {
      const response = await fetch(`/api/admin/users/${userDetail.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();
      if (data.success) {
        showToast("用户已删除");
        router.push("/admin/users");
      } else {
        showToast(data.message || "删除失败", "error");
      }
    } catch (error) {
      showToast("删除失败", "error");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-slate-600">加载用户详情中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="text-center">
          <AlertTriangle size={48} className="mx-auto text-amber-500" />
          <p className="mt-4 text-slate-600">{error}</p>
          <button
            onClick={() => router.back()}
            className="mt-6 rounded-md bg-indigo-600 px-4 py-2 text-white transition-colors hover:bg-indigo-700"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  if (!userDetail) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="text-center">
          <Info size={48} className="mx-auto text-slate-400" />
          <p className="mt-4 text-slate-600">用户不存在</p>
          <button
            onClick={() => router.back()}
            className="mt-6 rounded-md bg-indigo-600 px-4 py-2 text-white transition-colors hover:bg-indigo-700"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      {toast.show && (
        <div
          className={`fixed left-1/2 top-4 z-50 -translate-x-1/2 transform rounded-lg px-4 py-2 text-sm font-medium shadow-lg ${
            toast.type === "success"
              ? "bg-emerald-500 text-white"
              : "bg-rose-500 text-white"
          }`}
        >
          {toast.msg}
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin/users")}
            className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-200"
          >
            <ChevronLeft size={16} />
            返回用户列表
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">用户详情</h1>
            <p className="text-sm text-slate-500">查看和管理用户信息</p>
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <button
            onClick={handleEditUser}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-700"
          >
            <Edit3 size={16} />
            编辑
          </button>
          <button
            onClick={handleResetPassword}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 transition-all hover:bg-amber-100"
          >
            <Key size={16} />
            重置密码
          </button>
          <button
            onClick={handleDeleteUser}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition-all hover:bg-rose-100"
          >
            <Trash2 size={16} />
            删除
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-3">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white shadow-lg">
                  <img
                    src={getUserAvatar(
                      userDetail.avatar,
                      userDetail.id,
                      userDetail.username,
                    )}
                    alt={userDetail.nickname}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <div
                  className={`absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white ${getStatusColor(userDetail.status)}`}
                >
                  <CheckCircle2 size={10} />
                </div>
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                {userDetail.nickname}
              </h2>
              <p className="text-sm text-slate-500">@{userDetail.username}</p>

              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${getStatusColor(userDetail.status)} whitespace-nowrap`}
                >
                  {getStatusText(userDetail.status)}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-indigo-100 text-indigo-700 whitespace-nowrap`}
                >
                  {userDetail.roleName}
                </span>
              </div>

              <div className="mt-4 w-full border-t border-slate-100 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-indigo-50 p-3 text-center">
                    <p className="text-xl font-bold text-indigo-600">
                      LV.{userDetail.level}
                    </p>
                    <p className="text-xs text-slate-500">等级</p>
                  </div>
                  <div className="rounded-lg bg-amber-50 p-3 text-center">
                    <p className="text-xl font-bold text-amber-600">
                      {userDetail.points}
                    </p>
                    <p className="text-xs text-slate-500">积分</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-slate-900">联系信息</h3>
            <div className="space-y-2.5">
              {userDetail.email && (
                <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
                  <Mail size={14} className="text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {userDetail.email}
                  </span>
                </div>
              )}
              {userDetail.phone && (
                <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
                  <Phone size={14} className="text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {userDetail.phone}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
                <Calendar size={14} className="text-slate-400" />
                <span className="text-sm text-slate-600">
                  注册于 {userDetail.joined}
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
                <Clock size={14} className="text-slate-400" />
                <span className="text-sm text-slate-600">
                  最后活跃: {userDetail.lastActive}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-slate-900">个人信息</h3>
            <div className="space-y-2.5">
              {userDetail.ageRange && (
                <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-xs text-slate-400">年龄段</span>
                  <span className="text-sm text-slate-600">
                    {userDetail.ageRange}
                  </span>
                </div>
              )}
              {userDetail.location && (
                <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-xs text-slate-400">所属地区</span>
                  <span className="text-sm text-slate-600">
                    {userDetail.location}
                  </span>
                </div>
              )}
              {userDetail.gender && (
                <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-xs text-slate-400">性别</span>
                  <span className="text-sm text-slate-600">
                    {userDetail.gender === "male"
                      ? "男"
                      : userDetail.gender === "female"
                        ? "女"
                        : "保密"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-slate-900">风险信息</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">风险评分</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-24 rounded-full bg-slate-200">
                    <div
                      className={`h-1.5 rounded-full ${userDetail.riskScore < 30 ? "bg-emerald-500" : userDetail.riskScore < 70 ? "bg-amber-500" : "bg-rose-500"}`}
                      style={{
                        width: `${Math.min(100, userDetail.riskScore)}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-700">
                    {userDetail.riskScore}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">风险等级</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${getRiskLevelColor(userDetail.riskLevel)}`}
                >
                  {userDetail.riskLevel === "low"
                    ? "低"
                    : userDetail.riskLevel === "medium"
                      ? "中"
                      : "高"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="rounded-lg bg-slate-50 p-2 text-center">
                  <p className="text-lg font-bold text-slate-800">
                    {userDetail.riskStats.anomalies}
                  </p>
                  <p className="text-xs text-slate-500">异常</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 text-center">
                  <p className="text-lg font-bold text-slate-800">
                    {userDetail.riskStats.violations}
                  </p>
                  <p className="text-xs text-slate-500">违规</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 text-center">
                  <p className="text-lg font-bold text-slate-800">
                    {userDetail.riskStats.reports}
                  </p>
                  <p className="text-xs text-slate-500">举报</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-slate-900">风险管理</h3>
            <div className="space-y-2">
              {userDetail.status !== "banned" && (
                <button
                  onClick={() => handleUserAction("ban")}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
                >
                  <Ban size={14} />
                  封禁用户
                </button>
              )}
              {userDetail.status !== "warning" && (
                <button
                  onClick={() => handleUserAction("warn")}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-600 transition-colors hover:bg-amber-100"
                >
                  <AlertTriangle size={14} />
                  发送警告
                </button>
              )}
              {(userDetail.status === "banned" ||
                userDetail.status === "warning") && (
                <button
                  onClick={() => handleUserAction("activate")}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-600 transition-colors hover:bg-emerald-100"
                >
                  <CheckCircle2 size={14} />
                  解除限制
                </button>
              )}
              <button
                onClick={() => handleUserAction("recalculate_risk")}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100"
              >
                <RefreshCw size={14} />
                重新计算风险
              </button>
              <button
                onClick={() =>
                  handleUserAction(
                    userDetail.riskLevel === "whitelist"
                      ? "remove_whitelist"
                      : "add_whitelist",
                  )
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-600 transition-colors hover:bg-green-100"
              >
                <ShieldCheck size={14} />
                {userDetail.riskLevel === "whitelist"
                  ? "移除白名单"
                  : "加入白名单"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-bold text-slate-900">统计信息</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <div className="rounded-lg bg-amber-50 p-4 text-center">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                  <Package size={16} className="text-amber-600" />
                </div>
                <p className="text-xl font-bold text-slate-900">
                  {userDetail.stats.resources}
                </p>
                <p className="text-xs text-slate-500">资源</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-4 text-center">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                  <FileText size={16} className="text-blue-600" />
                </div>
                <p className="text-xl font-bold text-slate-900">
                  {userDetail.stats.posts}
                </p>
                <p className="text-xs text-slate-500">帖子</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-4 text-center">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                  <Download size={16} className="text-emerald-600" />
                </div>
                <p className="text-xl font-bold text-slate-900">
                  {userDetail.stats.downloads}
                </p>
                <p className="text-xs text-slate-500">下载</p>
              </div>
              <div className="rounded-lg bg-rose-50 p-4 text-center">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100">
                  <Heart size={16} className="text-rose-600" />
                </div>
                <p className="text-xl font-bold text-slate-900">
                  {userDetail.stats.followers}
                </p>
                <p className="text-xs text-slate-500">粉丝</p>
              </div>
              <div className="rounded-lg bg-purple-50 p-4 text-center">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                  <Users size={16} className="text-purple-600" />
                </div>
                <p className="text-xl font-bold text-slate-900">
                  {userDetail.stats.following}
                </p>
                <p className="text-xs text-slate-500">关注</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {userDetail.bio && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-3 text-sm font-bold text-slate-900">
                  个人简介
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {userDetail.bio}
                </p>
              </div>
            )}


          </div>
        </div>
      </div>

      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-200">
                  <Edit3 size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    编辑用户信息
                  </h3>
                  <p className="text-xs text-slate-500">
                    修改用户基本信息和权限设置
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-xl p-2 text-slate-400 transition-all hover:bg-white/80 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
              <div className="mb-6 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white shadow-lg">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="avatar"
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 text-xl font-bold text-white">
                          {editForm.nickname?.charAt(0).toUpperCase() || "?"}
                        </div>
                      )}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity hover:opacity-100">
                      <div className="flex flex-col gap-1">
                        <label className="flex cursor-pointer items-center gap-1 rounded-lg bg-white/20 px-2 py-1 text-xs text-white transition-colors hover:bg-white/30">
                          <Eye size={12} />
                          上传
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={generateRandomAvatar}
                          className="flex items-center gap-1 rounded-lg bg-white/20 px-2 py-1 text-xs text-white transition-colors hover:bg-white/30"
                        >
                          <Shield size={12} />
                          随机
                        </button>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    鼠标悬停在头像上方可上传或随机生成新头像
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-indigo-100">
                      <span className="text-xs text-indigo-600">1</span>
                    </div>
                    基本信息
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                        <span className="h-1 w-1 rounded-full bg-slate-400"></span>
                        用户名
                      </label>
                      <input
                        type="text"
                        value={userDetail?.username || ""}
                        disabled
                        className="w-full cursor-not-allowed rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 outline-none"
                      />
                      <p className="mt-1 text-xs text-slate-400">
                        用户名注册后不可修改
                      </p>
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                        <span className="h-1 w-1 rounded-full bg-indigo-400"></span>
                        <span className="text-red-500">*</span>昵称
                      </label>
                      <input
                        type="text"
                        value={editForm.nickname}
                        onChange={(e) =>
                          setEditForm({ ...editForm, nickname: e.target.value })
                        }
                        className={`w-full rounded-md border px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:ring-1 ${formErrors.nickname ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"}`}
                        placeholder="请输入昵称"
                      />
                      {formErrors.nickname && (
                        <p className="mt-1 text-xs text-red-500">
                          {formErrors.nickname}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                        <span className="h-1 w-1 rounded-full bg-blue-400"></span>
                        邮箱
                      </label>
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) =>
                          setEditForm({ ...editForm, email: e.target.value })
                        }
                        className={`w-full rounded-md border px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:ring-1 ${formErrors.email ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"}`}
                        placeholder="请输入邮箱"
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-xs text-red-500">
                          {formErrors.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                        <span className="h-1 w-1 rounded-full bg-cyan-400"></span>
                        <span className="text-red-500">*</span>手机号
                      </label>
                      <input
                        type="tel"
                        value={editForm.phone}
                        onChange={(e) =>
                          setEditForm({ ...editForm, phone: e.target.value })
                        }
                        className={`w-full rounded-md border px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:ring-1 ${formErrors.phone ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"}`}
                        placeholder="请输入手机号"
                      />
                      {formErrors.phone && (
                        <p className="mt-1 text-xs text-red-500">
                          {formErrors.phone}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                        <span className="h-1 w-1 rounded-full bg-green-400"></span>
                        性别
                      </label>
                      <div className="flex gap-3">
                        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-700">
                          <input
                            type="radio"
                            name="gender"
                            value="male"
                            checked={editForm.gender === "male"}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                gender: e.target.value as "male",
                              })
                            }
                            className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          男
                        </label>
                        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-700">
                          <input
                            type="radio"
                            name="gender"
                            value="female"
                            checked={editForm.gender === "female"}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                gender: e.target.value as "female",
                              })
                            }
                            className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          女
                        </label>
                        <label className="flex cursor-pointer items-center gap-1 text-xs text-slate-700">
                          <input
                            type="radio"
                            name="gender"
                            value="other"
                            checked={editForm.gender === "other"}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                gender: e.target.value as "other",
                              })
                            }
                            className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          其他
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                        <span className="h-1 w-1 rounded-full bg-amber-400"></span>
                        角色
                      </label>
                      {isLoadingRoles ? (
                        <div className="flex h-9 w-full items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-xs text-slate-400">
                          加载中...
                        </div>
                      ) : (
                        <select
                          value={editForm.role}
                          onChange={(e) =>
                            setEditForm({ ...editForm, role: e.target.value })
                          }
                          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        >
                          {roles.map((role) => (
                            <option key={role.roleId} value={role.roleId}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                        <span className="h-1 w-1 rounded-full bg-rose-400"></span>
                        状态
                      </label>
                      {isLoadingRoles ? (
                        <div className="flex h-9 w-full items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-xs text-slate-400">
                          加载中...
                        </div>
                      ) : (
                        <select
                          value={editForm.status}
                          onChange={(e) =>
                            setEditForm({ ...editForm, status: e.target.value })
                          }
                          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        >
                          {statusConfigs.map((status) => (
                            <option key={status.key} value={status.key}>
                              {status.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-purple-100">
                      <span className="text-xs text-purple-600">2</span>
                    </div>
                    个人简介
                  </h4>
                  <textarea
                    value={editForm.bio}
                    onChange={(e) =>
                      setEditForm({ ...editForm, bio: e.target.value })
                    }
                    rows={3}
                    className="w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    placeholder="请输入个人简介..."
                  />
                </div>

                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <div className="flex h-5 w-5 items-center justify-center rounded bg-emerald-100">
                      <span className="text-xs text-emerald-600">3</span>
                    </div>
                    用户标签
                  </h4>
                  <div className="mb-3 flex gap-2">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        (e.preventDefault(), handleAddTag())
                      }
                      className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      placeholder="输入标签后按回车添加"
                    />
                    <button
                      onClick={handleAddTag}
                      className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                    >
                      添加
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {editForm.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                      >
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 hover:text-indigo-900"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                    {editForm.tags.length === 0 && (
                      <p className="text-xs text-slate-400">暂无标签</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-100 bg-slate-50/50 p-4">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      保存中...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      保存修改
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showResetPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 p-4">
              <h3 className="text-base font-semibold text-slate-800">
                重置密码
              </h3>
              <button
                onClick={() => {
                  setShowResetPasswordModal(false);
                  setGeneratedTempPassword("");
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100">
                  <User size={20} className="text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {userDetail.nickname}
                  </p>
                  <p className="text-xs text-slate-500">
                    @{userDetail.username}
                  </p>
                </div>
              </div>

              {generatedTempPassword ? (
                <div className="space-y-3">
                  <div className="rounded-lg bg-emerald-50 p-4">
                    <p className="mb-2 text-sm font-medium text-emerald-800">
                      密码重置成功！
                    </p>
                    <p className="text-xs text-emerald-600">
                      新临时密码已生成，请妥善保管并告知用户。
                    </p>
                  </div>
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
                    <p className="mb-1 text-xs text-slate-500">临时密码</p>
                    <p className="font-mono text-lg font-bold text-indigo-700">
                      {generatedTempPassword}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500">
                    请将临时密码发送给用户，用户登录后应尽快修改密码。
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    确定要重置该用户的密码吗？
                  </p>
                  <p className="text-xs text-slate-500">
                    系统将生成一个随机临时密码，用户可以使用该密码登录。
                  </p>
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-slate-200 p-4">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowResetPasswordModal(false);
                    setGeneratedTempPassword("");
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  {generatedTempPassword ? "关闭" : "取消"}
                </button>
                {!generatedTempPassword && (
                  <button
                    onClick={handleConfirmResetPassword}
                    className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
                  >
                    确认重置
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 确认对话框 */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        type={confirmDialog.type}
        inputField={confirmDialog.inputField}
        onConfirm={confirmDialog.onConfirm}
        onCancel={confirmDialog.onCancel}
      />

      {showActionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 p-4">
              <h3 className="text-base font-semibold text-slate-800">
                {actionType === "ban"
                  ? "封禁用户"
                  : actionType === "warn"
                    ? "发送警告"
                    : actionType === "activate"
                      ? "解除限制"
                      : actionType === "add_whitelist"
                        ? "加入白名单"
                        : "移除白名单"}
              </h3>
              <button
                onClick={() => setShowActionModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    actionType === "ban"
                      ? "bg-red-100"
                      : actionType === "warn"
                        ? "bg-amber-100"
                        : actionType === "activate"
                          ? "bg-emerald-100"
                          : "bg-green-100"
                  }`}
                >
                  {actionType === "ban" ? (
                    <Ban size={20} className="text-red-600" />
                  ) : actionType === "warn" ? (
                    <AlertTriangle size={20} className="text-amber-600" />
                  ) : actionType === "activate" ? (
                    <CheckCircle2 size={20} className="text-emerald-600" />
                  ) : (
                    <ShieldCheck size={20} className="text-green-600" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {userDetail.nickname}
                  </p>
                  <p className="text-xs text-slate-500">
                    @{userDetail.username}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-slate-600">
                  {actionType === "ban"
                    ? "确定要封禁该用户吗？封禁后该用户将无法登录系统。"
                    : actionType === "warn"
                      ? "确定要警告该用户吗？警告后该用户状态将变为警告状态。"
                      : actionType === "activate"
                        ? "确定要解除该用户的限制吗？解除后该用户将恢复正常使用权限。"
                        : actionType === "add_whitelist"
                          ? "确定要将该用户加入白名单吗？加入后该用户将不受风险评分系统影响。"
                          : "确定要移除该用户的白名单吗？移除后该用户将不再受白名单保护。"}
                </p>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    操作原因（至少5个字符）
                  </label>
                  <textarea
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    placeholder="请输入操作原因..."
                    rows={3}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-200 p-4">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowActionModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirmAction}
                  className={`rounded-lg px-4 py-2 text-sm font-medium text-white ${
                    actionType === "ban"
                      ? "bg-red-600 hover:bg-red-700"
                      : actionType === "warn"
                        ? "bg-amber-600 hover:bg-amber-700"
                        : actionType === "activate"
                          ? "bg-emerald-600 hover:bg-emerald-700"
                          : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  确认
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 p-4">
              <h3 className="text-base font-semibold text-slate-800">
                删除用户
              </h3>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-4 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100">
                  <User size={20} className="text-rose-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {userDetail.nickname}
                  </p>
                  <p className="text-xs text-slate-500">
                    @{userDetail.username}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <AlertTriangle size={16} className="text-rose-600" />
                  <p className="text-sm font-medium text-rose-800">
                    危险操作警告
                  </p>
                </div>
                <p className="text-xs text-rose-600">
                  此操作将永久删除该用户及其所有相关数据，包括：
                </p>
                <ul className="mt-2 list-inside list-disc text-xs text-rose-600">
                  <li>用户发布的所有帖子和资源</li>
                  <li>用户的下载记录和交易记录</li>
                  <li>用户的评论和互动数据</li>
                  <li>用户的关注关系</li>
                </ul>
                <p className="mt-2 text-xs font-medium text-rose-700">
                  此操作不可恢复！
                </p>
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-200 p-4">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
                >
                  确认删除
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
