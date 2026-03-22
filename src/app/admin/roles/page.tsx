"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Plus,
  Edit,
  Trash2,
  Shield,
  Check,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface Role {
  id: number;
  roleId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface RoleFormData {
  roleId: string;
  name: string;
  description: string;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState<RoleFormData>({
    roleId: "",
    name: "",
    description: "",
  });
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null);

  const fetchRoles = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/roles", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        let rolesData: Role[] = [];
        // 支持新的返回格式 { success: true, data: [...] }
        if (data.success && Array.isArray(data.data)) {
          rolesData = data.data;
        } else if (Array.isArray(data)) {
          // 兼容旧格式
          rolesData = data;
        }
        // 去重：基于 roleId
        const uniqueRoles = rolesData.filter((role, index, self) =>
          index === self.findIndex((r) => r.roleId === role.roleId)
        );
        setRoles(uniqueRoles);
      } else {
        const errorData = await response.json();
        setError(errorData.error || "获取角色列表失败");
      }
    } catch (error) {
      console.error("获取角色列表失败:", error);
      setError("网络错误，请稍后重试");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleAddRole = async () => {
    if (!formData.roleId || !formData.name) {
      setError("角色ID和名称不能为空");
      return;
    }

    setIsAdding(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newRole = await response.json();
        setShowAddModal(false);
        setFormData({ roleId: "", name: "", description: "" });
        // 将新角色添加到本地状态中
        setRoles((prevRoles) => [...prevRoles, newRole]);
      } else {
        const errorData = await response.json();
        setError(errorData.error || "创建角色失败");
      }
    } catch (error) {
      console.error("创建角色失败:", error);
      setError("网络错误，请稍后重试");
    } finally {
      setIsAdding(false);
    }
  };

  const handleEditRole = async () => {
    if (!currentRole) return;

    if (!formData.name) {
      setError("角色名称不能为空");
      return;
    }

    setIsEditing(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/roles/${currentRole.roleId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          isActive: currentRole.isActive,
        }),
      });

      if (response.ok) {
        const updatedRole = await response.json();
        setShowEditModal(false);
        setCurrentRole(null);
        // 只更新本地状态中对应角色的数据
        setRoles((prevRoles) =>
          prevRoles.map((r) =>
            r.roleId === updatedRole.roleId ? updatedRole : r,
          ),
        );
      } else {
        const errorData = await response.json();
        setError(errorData.error || "更新角色失败");
      }
    } catch (error) {
      console.error("更新角色失败:", error);
      setError("网络错误，请稍后重试");
    } finally {
      setIsEditing(false);
    }
  };

  const handleToggleStatus = async (role: Role) => {
    setIsToggling(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/roles/${role.roleId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: role.name,
          description: role.description,
          isActive: !role.isActive,
        }),
      });

      if (response.ok) {
        // 只更新当前操作角色的状态，而不是重新获取所有角色
        setRoles((prevRoles) =>
          prevRoles.map((r) =>
            r.roleId === role.roleId ? { ...r, isActive: !r.isActive } : r,
          ),
        );
      } else {
        const errorData = await response.json();
        setError(errorData.error || "更新角色状态失败");
      }
    } catch (error) {
      console.error("更新角色状态失败:", error);
      setError("网络错误，请稍后重试");
    } finally {
      setIsToggling(false);
    }
  };

  const handleDeleteRole = (roleId: string) => {
    setRoleToDelete(roleId);
    setShowDeleteModal(true);
  };

  const confirmDeleteRole = async () => {
    if (!roleToDelete) return;

    setIsDeleting(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/roles/${roleToDelete}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        setShowDeleteModal(false);
        setRoleToDelete(null);
        // 从本地状态中移除对应角色
        setRoles((prevRoles) =>
          prevRoles.filter((r) => r.roleId !== roleToDelete),
        );
      } else {
        const errorData = await response.json();
        setError(errorData.error || "删除角色失败");
        // 关闭删除确认弹窗
        setShowDeleteModal(false);
        setRoleToDelete(null);
      }
    } catch (error) {
      console.error("删除角色失败:", error);
      setError("网络错误，请稍后重试");
      // 关闭删除确认弹窗
      setShowDeleteModal(false);
      setRoleToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const openEditModal = (role: Role) => {
    setCurrentRole(role);
    setFormData({
      roleId: role.roleId,
      name: role.name,
      description: role.description || "",
    });
    setShowEditModal(true);
  };

  const openAddModal = () => {
    setFormData({ roleId: "", name: "", description: "" });
    setShowAddModal(true);
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-slate-400">
          <RefreshCw size={20} className="animate-spin" />
          加载中...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-lg">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">角色管理</h1>
            <p className="mt-1 text-sm text-indigo-100">
              创建和管理系统角色，为角色分配权限
            </p>
          </div>
          <Shield className="h-12 w-12 text-white/20" />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">角色列表</h2>
        <button
          onClick={openAddModal}
          disabled={isAdding}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:opacity-50"
        >
          <Plus size={16} />
          新建角色
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="rounded-full p-1 text-rose-500 transition-colors hover:bg-rose-100"
              title="关闭提示"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                角色ID
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                角色名称
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                描述
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                状态
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                创建时间
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {roles.map((role) => (
              <tr key={role.roleId} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-sm font-medium text-slate-800">
                  {role.roleId}
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">
                  {role.name}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {role.description || "-"}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggleStatus(role)}
                    disabled={isToggling}
                    className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${role.isActive ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}
                  >
                    {role.isActive ? "启用" : "禁用"}
                  </button>
                </td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {new Date(role.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right text-sm">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEditModal(role)}
                      disabled={isEditing || isDeleting}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-100 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-200 disabled:opacity-50"
                    >
                      <Edit size={14} />
                      编辑
                    </button>
                    <button
                      onClick={() => handleDeleteRole(role.roleId)}
                      disabled={isEditing || isDeleting}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-200 disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 添加角色模态框 */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">新建角色</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>
            <div className="px-6 py-4">
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    角色ID <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.roleId}
                    onChange={(e) =>
                      setFormData({ ...formData, roleId: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="例如：admin"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    角色名称 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="例如：管理员"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    描述
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="角色描述"
                    rows={3}
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setShowAddModal(false)}
                disabled={isAdding}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleAddRole}
                disabled={isAdding}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:opacity-50"
              >
                {isAdding ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                {isAdding ? "创建中..." : "创建"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑角色模态框 */}
      {showEditModal && currentRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">编辑角色</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>
            <div className="px-6 py-4">
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    角色ID
                  </label>
                  <input
                    type="text"
                    value={formData.roleId}
                    disabled
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    角色名称 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="例如：管理员"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    描述
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="角色描述"
                    rows={3}
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setShowEditModal(false)}
                disabled={isEditing}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleEditRole}
                disabled={isEditing}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:opacity-50"
              >
                {isEditing ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                {isEditing ? "保存中..." : "保存"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除角色确认模态框 */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">确认删除</h3>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>
            <div className="px-6 py-4">
              <div className="flex items-center gap-3">
                <AlertCircle size={24} className="text-rose-500" />
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    确定要删除这个角色吗？
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    删除后将无法恢复。
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={confirmDeleteRole}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 disabled:opacity-50"
              >
                {isDeleting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                {isDeleting ? "删除中..." : "删除"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
