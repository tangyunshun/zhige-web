"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Crown,
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Loader2,
  AlertCircle,
  Shield,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useAdmin } from "@/app/admin/components/AdminContext";
import { toast } from "sonner";

interface VipPrivilege {
  id: number;
  privilegeId: string;
  name: string;
  description: string | null;
  hasConfigValue: boolean;
  isActive: boolean;
}

interface PrivilegeFormData {
  privilegeId: string;
  name: string;
  description: string;
  hasConfigValue: boolean;
}

export default function VipPrivilegesPage() {
  const router = useRouter();
  const { hasPermission } = useAdmin();

  const [privileges, setPrivileges] = useState<VipPrivilege[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [selectedPrivileges, setSelectedPrivileges] = useState<Set<number>>(
    new Set(),
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [privilegeToDelete, setPrivilegeToDelete] = useState<number | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState<PrivilegeFormData>({
    privilegeId: "",
    name: "",
    description: "",
    hasConfigValue: false,
  });

  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    fetchPrivileges();
  }, []);

  const fetchPrivileges = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/vip/privileges");
      if (!response.ok) throw new Error("获取数据失败");
      const data = await response.json();
      const privileges = data.privileges || [];
      console.log("获取到的特权数据:", privileges);
      // 查找免广告特权的描述
      const noAdsPrivilege = privileges.find(
        (p: any) => p.privilegeId === "vip.privilege.no_ads",
      );
      if (noAdsPrivilege) {
        console.log("免广告特权描述:", noAdsPrivilege.description);
      }
      setPrivileges(privileges);
    } catch (error) {
      console.error("获取 VIP 特权失败:", error);
      toast.error("获取 VIP 特权失败");
    } finally {
      setLoading(false);
    }
  };

  const filteredPrivileges = useMemo(() => {
    return privileges.filter((privilege) => {
      const matchesSearch =
        searchQuery === "" ||
        privilege.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        privilege.privilegeId
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        privilege.description
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && privilege.isActive) ||
        (statusFilter === "inactive" && !privilege.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [privileges, searchQuery, statusFilter]);

  const resetFormData = () => {
    setFormData({
      privilegeId: "",
      name: "",
      description: "",
      hasConfigValue: false,
    });
    setEditingId(null);
  };

  const openAddModal = () => {
    resetFormData();
    setShowAddModal(true);
  };

  const openEditModal = (privilege: VipPrivilege) => {
    setFormData({
      privilegeId: privilege.privilegeId,
      name: privilege.name,
      description: privilege.description || "",
      hasConfigValue: privilege.hasConfigValue,
    });
    setEditingId(privilege.id);
    setShowEditModal(true);
  };

  const handleSave = async () => {
    if (!formData.privilegeId || !formData.name) {
      toast.error("请填写必填项");
      return;
    }

    try {
      setSaving(true);
      const response = await fetch("/api/admin/vip/privileges", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          ...formData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "保存失败");
      }

      toast.success(editingId ? "更新成功" : "创建成功");
      setShowAddModal(false);
      setShowEditModal(false);
      resetFormData();
      fetchPrivileges();
    } catch (error: any) {
      console.error("保存失败:", error);
      toast.error(error.message || "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (privilegeToDelete === null) return;

    try {
      setIsDeleting(true);
      const response = await fetch(
        `/api/admin/vip/privileges?ids=${privilegeToDelete}`,
        { method: "DELETE" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "删除失败");
      }

      toast.success("删除成功");
      setShowDeleteConfirm(false);
      setPrivilegeToDelete(null);
      fetchPrivileges();
    } catch (error: any) {
      console.error("删除失败:", error);
      toast.error(error.message || "删除失败");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedPrivileges.size === 0) return;

    try {
      setIsDeleting(true);
      const ids = Array.from(selectedPrivileges).join(",");
      const response = await fetch(`/api/admin/vip/privileges?ids=${ids}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "批量删除失败");
      }

      toast.success(`成功删除 ${selectedPrivileges.size} 条记录`);
      setSelectedPrivileges(new Set());
      setShowDeleteConfirm(false);
      fetchPrivileges();
    } catch (error: any) {
      console.error("批量删除失败:", error);
      toast.error(error.message || "批量删除失败");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      const privilege = privileges.find((p) => p.id === id);
      if (!privilege) return;

      const response = await fetch("/api/admin/vip/privileges", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          isActive: !currentStatus,
        }),
      });

      if (!response.ok) throw new Error("更新状态失败");

      toast.success(!currentStatus ? "已启用" : "已禁用");
      fetchPrivileges();
    } catch (error: any) {
      console.error("更新状态失败:", error);
      toast.error(error.message || "更新状态失败");
    }
  };

  const handleBatchToggleStatus = async (activate: boolean) => {
    if (selectedPrivileges.size === 0) return;

    try {
      setSaving(true);
      const promises = Array.from(selectedPrivileges).map((id) =>
        fetch("/api/admin/vip/privileges", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, isActive: activate }),
        }),
      );

      await Promise.all(promises);

      toast.success(
        `成功${activate ? "启用" : "禁用"} ${selectedPrivileges.size} 条记录`,
      );
      setSelectedPrivileges(new Set());
      fetchPrivileges();
    } catch (error: any) {
      console.error("批量操作失败:", error);
      toast.error("批量操作失败");
    } finally {
      setSaving(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedPrivileges.size === filteredPrivileges.length) {
      setSelectedPrivileges(new Set());
    } else {
      setSelectedPrivileges(new Set(filteredPrivileges.map((p) => p.id)));
    }
  };

  const toggleSelect = (id: number) => {
    const newSet = new Set(selectedPrivileges);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedPrivileges(newSet);
  };

  // 统计信息
  const stats = useMemo(() => {
    const total = privileges.length;
    const active = privileges.filter((p) => p.isActive).length;
    const inactive = total - active;
    const hasConfigValue = privileges.filter((p) => p.hasConfigValue).length;
    return { total, active, inactive, hasConfigValue };
  }, [privileges]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="mx-auto max-w-7xl p-6">
        {/* 页面标题 */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">VIP 特权管理</h1>
            <p className="mt-1 text-xs text-slate-500">
              配置和管理 VIP 会员专属特权
            </p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2 text-sm font-medium text-white shadow-md transition-all hover:from-amber-600 hover:to-orange-600 hover:shadow-lg"
          >
            <Plus size={16} />
            新增特权
          </button>
        </div>

        {/* 统计卡片 */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">总特权数</p>
                <p className="mt-0.5 text-xl font-bold text-slate-900">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-md bg-blue-50 p-2.5">
                <Crown size={18} className="text-blue-600" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">已启用</p>
                <p className="mt-0.5 text-xl font-bold text-green-600">
                  {stats.active}
                </p>
              </div>
              <div className="rounded-md bg-green-50 p-2.5">
                <Check size={18} className="text-green-600" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">数值权限</p>
                <p className="mt-0.5 text-xl font-bold text-purple-600">
                  {stats.hasConfigValue}
                </p>
              </div>
              <div className="rounded-md bg-purple-50 p-2.5">
                <Shield size={18} className="text-purple-600" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">已禁用</p>
                <p className="mt-0.5 text-xl font-bold text-slate-600">
                  {stats.inactive}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 p-2.5">
                <X size={18} className="text-slate-600" />
              </div>
            </div>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="mb-5 flex items-center gap-3">
          <div className="relative max-w-md flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="搜索特权名称、ID 或描述..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-4 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="all">全部状态</option>
            <option value="active">已启用</option>
            <option value="inactive">已禁用</option>
          </select>
        </div>

        {/* 批量操作工具栏 */}
        {selectedPrivileges.size > 0 && (
          <div className="mb-5 flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            <span className="text-sm font-medium text-slate-700">
              已选择 {selectedPrivileges.size} 项
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBatchToggleStatus(true)}
                disabled={saving}
                className="flex items-center gap-1.5 rounded-lg bg-green-600 px-2.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
              >
                <Check size={14} />
                批量启用
              </button>
              <button
                onClick={() => handleBatchToggleStatus(false)}
                disabled={saving}
                className="flex items-center gap-1.5 rounded-lg bg-slate-600 px-2.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:opacity-50"
              >
                <X size={14} />
                批量禁用
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isDeleting}
                className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-2.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                <Trash2 size={14} />
                批量删除
              </button>
            </div>
          </div>
        )}

        {/* 数据列表 - 卡片样式 */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={40} className="animate-spin text-amber-500" />
          </div>
        ) : (
          <div>
            {/* 全选控制栏 */}
            {filteredPrivileges.length > 0 && (
              <div className="mb-3 flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={
                      selectedPrivileges.size === filteredPrivileges.length &&
                      filteredPrivileges.length > 0
                    }
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    全选（已选 {selectedPrivileges.size}/
                    {filteredPrivileges.length} 项）
                  </span>
                </div>
                {selectedPrivileges.size > 0 && (
                  <button
                    onClick={() => setSelectedPrivileges(new Set())}
                    className="text-sm text-slate-500 transition-colors hover:text-slate-700"
                  >
                    取消全选
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
              {filteredPrivileges.map((privilege) => {
                const isSelected = selectedPrivileges.has(privilege.id);
                return (
                  <div
                    key={privilege.id}
                    className={`relative rounded-lg border p-3.5 transition-all ${
                      isSelected
                        ? "border-amber-500 bg-amber-50 ring-2 ring-amber-200"
                        : "border-slate-200 bg-white hover:border-amber-300 hover:shadow-md"
                    }`}
                  >
                    <div className="absolute right-2.5 top-2.5">
                      <button
                        onClick={() =>
                          handleToggleStatus(privilege.id, privilege.isActive)
                        }
                        className={`flex items-center justify-center rounded-full p-1 transition-colors ${
                          privilege.isActive
                            ? "text-green-600 hover:bg-green-50"
                            : "text-slate-400 hover:bg-slate-100"
                        }`}
                        title={privilege.isActive ? "已启用" : "已禁用"}
                      >
                        {privilege.isActive ? (
                          <ToggleRight size={22} />
                        ) : (
                          <ToggleLeft size={22} />
                        )}
                      </button>
                    </div>

                    <div className="mb-2.5 flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(privilege.id)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <h4
                            className="truncate text-sm font-semibold text-slate-900"
                            title={privilege.name}
                          >
                            {privilege.name}
                          </h4>
                          {privilege.hasConfigValue && (
                            <span className="flex-shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-700">
                              数值
                            </span>
                          )}
                        </div>
                        <p
                          className="truncate font-mono text-xs text-slate-500"
                          title={privilege.privilegeId}
                        >
                          {privilege.privilegeId}
                        </p>
                      </div>
                    </div>

                    {privilege.description && (
                      <p
                        key={`desc-${privilege.id}`}
                        className="mb-2.5 line-clamp-2 text-xs text-slate-600"
                      >
                        {privilege.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          privilege.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {privilege.isActive ? "启用" : "禁用"}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => openEditModal(privilege)}
                          className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
                          title="编辑"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setPrivilegeToDelete(privilege.id);
                            setShowDeleteConfirm(true);
                          }}
                          className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600"
                          title="删除"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredPrivileges.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20">
                  <Shield size={64} className="text-slate-300" />
                  <p className="mt-4 text-lg font-medium text-slate-600">
                    暂无 VIP 特权数据
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    点击"新增特权"按钮创建第一个 VIP 特权
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 新增弹窗 */}
      {showAddModal && (
        <div
          key="add-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                新增 VIP 特权
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetFormData();
                }}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  特权 ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.privilegeId}
                  onChange={(e) =>
                    setFormData({ ...formData, privilegeId: e.target.value })
                  }
                  placeholder="例如：vip_download_hd"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  特权名称 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="例如：高清下载"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  特权描述
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="描述此特权的功能和用途..."
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="hasConfigValue"
                  checked={formData.hasConfigValue}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hasConfigValue: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <label
                  htmlFor="hasConfigValue"
                  className="text-sm font-medium text-slate-700"
                >
                  是否数值权限（是否有具体数值配置，如下载次数、存储空间等）
                </label>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetFormData();
                }}
                disabled={saving}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-medium text-white transition-all hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
              >
                {saving ? (
                  <React.Fragment>
                    <Loader2 size={16} className="animate-spin" />
                    <span>保存中...</span>
                  </React.Fragment>
                ) : (
                  <React.Fragment>
                    <Check size={16} />
                    <span>创建</span>
                  </React.Fragment>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑弹窗 */}
      {showEditModal && (
        <div
          key="edit-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                编辑 VIP 特权
              </h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  resetFormData();
                }}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  特权 ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.privilegeId}
                  onChange={(e) =>
                    setFormData({ ...formData, privilegeId: e.target.value })
                  }
                  disabled
                  placeholder="例如：vip_download_hd"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  特权名称 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="例如：高清下载"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  特权描述
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="描述此特权的功能和用途..."
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="hasConfigValue"
                  checked={formData.hasConfigValue}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hasConfigValue: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <label
                  htmlFor="hasConfigValue"
                  className="text-sm font-medium text-slate-700"
                >
                  是否数值权限（是否有具体数值配置，如下载次数、存储空间等）
                </label>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  resetFormData();
                }}
                disabled={saving}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-medium text-white transition-all hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
              >
                {saving ? (
                  <React.Fragment>
                    <Loader2 size={16} className="animate-spin" />
                    <span>保存中...</span>
                  </React.Fragment>
                ) : (
                  <React.Fragment>
                    <Check size={16} />
                    <span>更新</span>
                  </React.Fragment>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
                <AlertCircle size={24} className="text-rose-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">确认删除</h3>
                <p className="text-sm text-slate-500">
                  {privilegeToDelete
                    ? "确定要删除此特权吗？"
                    : `确定要删除选中的 ${selectedPrivileges.size} 条记录吗？`}
                </p>
              </div>
            </div>

            <div className="mb-5 rounded-lg bg-rose-50 p-3.5">
              <p className="text-sm text-rose-700">
                <AlertCircle size={14} className="mr-1 inline" />
                {privilegeToDelete
                  ? "此操作不可恢复，相关 VIP 等级的特权配置也会被移除。"
                  : "此操作不可恢复，请谨慎操作。"}
              </p>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setPrivilegeToDelete(null);
                }}
                disabled={isDeleting}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={privilegeToDelete ? handleDelete : handleBatchDelete}
                disabled={isDeleting}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    删除中...
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    确认删除
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
