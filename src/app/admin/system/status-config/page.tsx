"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ShieldAlert,
  Plus,
  Edit,
  Trash2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Shield,
} from "lucide-react";
import { useAdmin } from '@/app/admin/components/AdminContext';
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface UserStatusConfig {
  key: string;
  label: string;
  color: string;
  description: string;
}

interface RiskLevelConfig {
  key: string;
  label: string;
  color: string;
  minScore: number;
  maxScore: number;
  description: string;
}

export default function StatusConfigPage() {
  const router = useRouter();
  const { user, hasRole } = useAdmin();
  const [activeTab, setActiveTab] = useState<"status" | "risk">("status");
  const [userStatuses, setUserStatuses] = useState<UserStatusConfig[]>([]);
  const [riskLevels, setRiskLevels] = useState<RiskLevelConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<
    UserStatusConfig | RiskLevelConfig | null
  >(null);
  const [formData, setFormData] = useState({
    key: "",
    label: "",
    color: "#10B981",
    description: "",
    minScore: 0,
    maxScore: 100,
  });
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);

  // 检查用户权限
  useEffect(() => {
    if (user) {
      const canManage = hasRole("super_admin") || hasRole("admin");
      if (!canManage) {
        router.push("/");
      }
    }
  }, [user, hasRole, router]);

  const fetchConfigs = async () => {
    try {
      setIsLoading(true);
      const [statusesRes, levelsRes] = await Promise.all([
        fetch("/api/admin/user-statuses", { credentials: "include" }),
        fetch("/api/admin/risk-levels", { credentials: "include" }),
      ]);

      if (statusesRes.ok) {
        const data = await statusesRes.json();
        if (data.success) {
          setUserStatuses(data.data);
        }
      }

      if (levelsRes.ok) {
        const data = await levelsRes.json();
        if (data.success) {
          setRiskLevels(data.data);
        }
      }
    } catch (error) {
      console.error("获取配置失败:", error);
      showMessage("error", "获取配置失败");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && hasRole("super_admin")) {
      fetchConfigs();
    }
  }, [user, hasRole]);

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleAdd = async () => {
    if (!formData.key || !formData.label || !formData.color) {
      showMessage("error", "请填写必填字段");
      return;
    }

    setIsSubmitting(true);
    try {
      const url =
        activeTab === "status"
          ? "/api/admin/user-statuses"
          : "/api/admin/risk-levels";
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        showMessage("success", "添加成功");
        setShowAddModal(false);
        resetForm();
        fetchConfigs();
      } else {
        const data = await response.json();
        showMessage("error", data.error || "添加失败");
      }
    } catch (error) {
      console.error("添加失败:", error);
      showMessage("error", "添加失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editingItem) return;

    setIsSubmitting(true);
    try {
      const url =
        activeTab === "status"
          ? "/api/admin/user-statuses"
          : "/api/admin/risk-levels";
      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        showMessage("success", "更新成功");
        setEditingItem(null);
        resetForm();
        fetchConfigs();
      } else {
        const data = await response.json();
        showMessage("error", data.error || "更新失败");
      }
    } catch (error) {
      console.error("更新失败:", error);
      showMessage("error", "更新失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (key: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除配置",
      message: "确定要删除此配置吗？",
      onConfirm: async () => {
        try {
          const url =
            activeTab === "status"
              ? `/api/admin/user-statuses?key=${key}`
              : `/api/admin/risk-levels?key=${key}`;
          const response = await fetch(url, {
            method: "DELETE",
            credentials: "include",
          });

          if (response.ok) {
            showMessage("success", "删除成功");
            fetchConfigs();
          } else {
            const data = await response.json();
            showMessage("error", data.error || "删除失败");
          }
        } catch (error) {
          console.error("删除失败:", error);
          showMessage("error", "删除失败");
        }
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  const resetForm = () => {
    setFormData({
      key: "",
      label: "",
      color: "#10B981",
      description: "",
      minScore: 0,
      maxScore: 100,
    });
  };

  const openEditModal = (item: UserStatusConfig | RiskLevelConfig) => {
    setEditingItem(item);
    setFormData({
      key: item.key,
      label: item.label,
      color: item.color,
      description: item.description || "",
      minScore: "minScore" in item ? item.minScore : 0,
      maxScore: "maxScore" in item ? item.maxScore : 100,
    });
  };

  // 如果用户还没加载，显示加载状态
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <RefreshCw
            size={48}
            className="mx-auto mb-4 animate-spin text-slate-300"
          />
          <h2 className="text-xl font-bold text-slate-900">加载中...</h2>
        </div>
      </div>
    );
  }

  // 如果没有权限，显示无权限提示
  if (!hasRole("super_admin") && !hasRole("admin")) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Shield size={48} className="mx-auto mb-4 text-slate-300" />
          <h2 className="text-xl font-bold text-slate-900">权限不足</h2>
          <p className="mt-2 text-slate-500">没有权限访问此页面</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6">
      {/* 顶部标题 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">状态与风险配置</h1>
        <p className="mt-1 text-sm text-slate-500">
          管理系统中的用户状态和风险等级配置
        </p>
      </div>

      {/* 消息提示 */}
      {message && (
        <div
          className={`mb-4 flex items-center gap-2 rounded-lg px-4 py-3 ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          {message.text}
        </div>
      )}

      {/* 标签切换 */}
      <div className="mb-6 flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("status")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "status"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <ShieldCheck size={16} />
          用户状态配置
        </button>
        <button
          onClick={() => setActiveTab("risk")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "risk"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <ShieldAlert size={16} />
          风险等级配置
        </button>
      </div>

      {/* 操作栏 */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <Plus size={16} />
            添加配置
          </button>
          <button
            onClick={fetchConfigs}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            刷新
          </button>
        </div>
      </div>

      {/* 配置列表 */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-slate-500">加载中...</div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                  键值
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                  标签
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                  颜色
                </th>
                {activeTab === "risk" && (
                  <>
                    <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                      分数范围
                    </th>
                  </>
                )}
                <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                  描述
                </th>
                <th className="px-6 py-3 text-right text-xs font-bold uppercase text-slate-500">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {activeTab === "status"
                ? userStatuses.map((status) => (
                    <tr
                      key={status.key}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {status.key}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {status.label}
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className="inline-block h-6 w-6 rounded"
                          style={{ backgroundColor: status.color }}
                        />
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {status.description}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(status)}
                            className="rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600"
                            title="编辑"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(status.key)}
                            className="rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-600"
                            title="删除"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                : riskLevels.map((level) => (
                    <tr
                      key={level.key}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {level.key}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {level.label}
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className="inline-block h-6 w-6 rounded"
                          style={{ backgroundColor: level.color }}
                        />
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {level.minScore} - {level.maxScore}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {level.description}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(level)}
                            className="rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600"
                            title="编辑"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(level.key)}
                            className="rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-600"
                            title="删除"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 添加/编辑模态框 */}
      {(showAddModal || editingItem) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingItem ? "编辑配置" : "添加配置"}
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingItem(null);
                  resetForm();
                }}
                className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4 px-6 py-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  键值 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.key}
                  onChange={(e) =>
                    setFormData({ ...formData, key: e.target.value })
                  }
                  placeholder="例如: active, warning"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  disabled={!!editingItem}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  标签 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.label}
                  onChange={(e) =>
                    setFormData({ ...formData, label: e.target.value })
                  }
                  placeholder="例如: 正常, 风险预警"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  颜色 <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    className="h-10 w-16 cursor-pointer rounded-lg border border-slate-300"
                  />
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    placeholder="#10B981"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>
              {activeTab === "risk" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        最小分数 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.minScore}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            minScore: parseInt(e.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        最大分数 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.maxScore}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            maxScore: parseInt(e.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>
                </>
              )}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  描述
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="配置项的详细描述"
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingItem(null);
                  resetForm();
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={editingItem ? handleEdit : handleAdd}
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {editingItem ? "保存" : "添加"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDialog && (
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
          type={confirmDialog.type}
        />
      )}
    </div>
  );
}
