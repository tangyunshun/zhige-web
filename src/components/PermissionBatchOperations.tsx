"use client";

import React, { useState, useEffect } from "react";
import {
  Layers,
  Users,
  User,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  History,
  Play,
  Settings,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";

interface Permission {
  permissionId: string;
  name: string;
  module: string;
}

interface Role {
  roleId: string;
  name: string;
  description: string | null;
}

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface PermissionBatchOperationsProps {
  permissions: Permission[];
}

export default function PermissionBatchOperations({ permissions }: PermissionBatchOperationsProps) {
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [targetType, setTargetType] = useState<'role' | 'user'>('role');
  const [selectedTargets, setSelectedTargets] = useState<Set<string>>(new Set());
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
  const [action, setAction] = useState<'grant' | 'revoke' | 'replace'>('grant');
  const [includeHierarchy, setIncludeHierarchy] = useState(true);
  const [expiresAt, setExpiresAt] = useState<string>('');
  const [reason, setReason] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [batchHistory, setBatchHistory] = useState<any[]>([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  // 获取角色列表
  const fetchRoles = async () => {
    try {
      const response = await fetch('/api/admin/roles');
      const data = await response.json();
      if (data.success) {
        setRoles(data.data || []);
      }
    } catch (error) {
      console.error('获取角色列表失败:', error);
    }
  };

  // 获取用户列表
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users?limit=100');
      const data = await response.json();
      if (data.success) {
        setUsers(data.data?.users || []);
      }
    } catch (error) {
      console.error('获取用户列表失败:', error);
    }
  };

  // 获取批量操作历史
  const fetchBatchHistory = async () => {
    try {
      const response = await fetch('/api/admin/permissions/batch');
      const data = await response.json();
      if (data.success) {
        setBatchHistory(data.data?.logs || []);
      }
    } catch (error) {
      console.error('获取批量操作历史失败:', error);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchUsers();
    fetchBatchHistory();
  }, []);

  // 按模块分组权限
  const permissionsByModule = permissions.reduce((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  // 切换模块展开状态
  const toggleModule = (module: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(module)) {
      newExpanded.delete(module);
    } else {
      newExpanded.add(module);
    }
    setExpandedModules(newExpanded);
  };

  // 切换目标选择
  const toggleTarget = (targetId: string) => {
    const newSelected = new Set(selectedTargets);
    if (newSelected.has(targetId)) {
      newSelected.delete(targetId);
    } else {
      newSelected.add(targetId);
    }
    setSelectedTargets(newSelected);
  };

  // 全选/取消全选目标
  const toggleAllTargets = () => {
    if (targetType === 'role') {
      if (selectedTargets.size === roles.length) {
        setSelectedTargets(new Set());
      } else {
        setSelectedTargets(new Set(roles.map(r => r.roleId)));
      }
    } else {
      if (selectedTargets.size === users.length) {
        setSelectedTargets(new Set());
      } else {
        setSelectedTargets(new Set(users.map(u => u.id)));
      }
    }
  };

  // 切换权限选择
  const togglePermission = (permissionId: string) => {
    const newSelected = new Set(selectedPermissions);
    if (newSelected.has(permissionId)) {
      newSelected.delete(permissionId);
    } else {
      newSelected.add(permissionId);
    }
    setSelectedPermissions(newSelected);
  };

  // 执行批量操作
  const executeBatchOperation = async () => {
    if (selectedTargets.size === 0) {
      toast.error('请至少选择一个目标');
      return;
    }

    if (selectedPermissions.size === 0) {
      toast.error('请至少选择一个权限');
      return;
    }

    if (!confirm(`确定要执行批量${action === 'grant' ? '授予' : action === 'revoke' ? '收回' : '替换'}权限操作吗？`)) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/admin/permissions/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          targetType,
          targetIds: Array.from(selectedTargets),
          permissionIds: Array.from(selectedPermissions),
          options: {
            includeHierarchy,
            expiresAt: expiresAt || null,
            reason: reason || null,
          },
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        // 清空选择
        setSelectedTargets(new Set());
        setSelectedPermissions(new Set());
        // 刷新历史
        fetchBatchHistory();
      } else {
        toast.error(data.error || '批量操作失败');
      }
    } catch (error) {
      console.error('批量操作失败:', error);
      toast.error('批量操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="h-6 w-6 text-indigo-600" />
          <h3 className="text-lg font-semibold text-slate-900">批量权限操作</h3>
        </div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
        >
          <History size={16} />
          {showHistory ? '隐藏历史' : '查看历史'}
        </button>
      </div>

      {showHistory ? (
        /* 批量操作历史 */
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="p-4 border-b border-slate-200">
            <h4 className="font-semibold text-slate-900">操作历史</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">时间</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">操作人</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">操作类型</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">目标类型</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">结果</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {batchHistory.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      暂无操作历史
                    </td>
                  </tr>
                ) : (
                  batchHistory.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-900">
                        {log.user?.name || log.user?.email}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          log.action === 'batch_grant'
                            ? 'bg-green-100 text-green-800'
                            : log.action === 'batch_revoke'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {log.action === 'batch_grant' ? '批量授予' : 
                           log.action === 'batch_revoke' ? '批量收回' : '批量替换'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {log.targetType === 'role' ? '角色' : '用户'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {log.details ? (
                          <span className="text-green-600">
                            成功 {JSON.parse(log.details).success.length} 个
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          {/* 操作配置 */}
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 目标类型 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  目标类型
                </label>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setTargetType('role');
                      setSelectedTargets(new Set());
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      targetType === 'role'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Users size={16} />
                    角色
                  </button>
                  <button
                    onClick={() => {
                      setTargetType('user');
                      setSelectedTargets(new Set());
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      targetType === 'user'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <User size={16} />
                    用户
                  </button>
                </div>
              </div>

              {/* 操作类型 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  操作类型
                </label>
                <select
                  value={action}
                  onChange={(e) => setAction(e.target.value as any)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="grant">授予权限</option>
                  <option value="revoke">收回权限</option>
                  <option value="replace">替换权限</option>
                </select>
              </div>

              {/* 过期时间（仅用户） */}
              {targetType === 'user' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    过期时间（可选）
                  </label>
                  <input
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* 高级选项 */}
            <div className="flex items-center gap-4 pt-2 border-t border-slate-200">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={includeHierarchy}
                  onChange={(e) => setIncludeHierarchy(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-sm text-slate-700">包含层级继承权限</span>
              </label>
            </div>

            {/* 操作原因 */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                操作原因（可选）
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="请输入操作原因"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 目标选择 */}
            <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <h4 className="font-semibold text-slate-900">
                  选择{targetType === 'role' ? '角色' : '用户'}
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    (已选 {selectedTargets.size} 个)
                  </span>
                </h4>
                <button
                  onClick={toggleAllTargets}
                  className="text-sm text-indigo-600 hover:text-indigo-700"
                >
                  {selectedTargets.size === (targetType === 'role' ? roles.length : users.length)
                    ? '取消全选'
                    : '全选'}
                </button>
              </div>
              <div className="max-h-[400px] overflow-y-auto p-2">
                {targetType === 'role' ? (
                  roles.map((role) => (
                    <div
                      key={role.roleId}
                      onClick={() => toggleTarget(role.roleId)}
                      className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-slate-50"
                    >
                      {selectedTargets.has(role.roleId) ? (
                        <CheckSquare className="h-5 w-5 text-indigo-600" />
                      ) : (
                        <Square className="h-5 w-5 text-slate-400" />
                      )}
                      <div className="flex-1">
                        <div className="text-sm font-medium text-slate-900">{role.name}</div>
                        <div className="text-xs text-slate-500">{role.roleId}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  users.map((user) => (
                    <div
                      key={user.id}
                      onClick={() => toggleTarget(user.id)}
                      className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-slate-50"
                    >
                      {selectedTargets.has(user.id) ? (
                        <CheckSquare className="h-5 w-5 text-indigo-600" />
                      ) : (
                        <Square className="h-5 w-5 text-slate-400" />
                      )}
                      <div className="flex-1">
                        <div className="text-sm font-medium text-slate-900">
                          {user.name || user.email}
                        </div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 权限选择 */}
            <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="p-4 border-b border-slate-200">
                <h4 className="font-semibold text-slate-900">
                  选择权限
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    (已选 {selectedPermissions.size} 个)
                  </span>
                </h4>
              </div>
              <div className="max-h-[400px] overflow-y-auto p-2">
                {Object.entries(permissionsByModule).map(([module, modulePermissions]) => {
                  const isExpanded = expandedModules.has(module);
                  const selectedCount = modulePermissions.filter(p => 
                    selectedPermissions.has(p.permissionId)
                  ).length;

                  return (
                    <div key={module} className="mb-2">
                      <button
                        onClick={() => toggleModule(module)}
                        className="flex items-center gap-2 w-full p-2 text-left hover:bg-slate-50 rounded-lg"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-slate-500" />
                        ) : (
                          <ChevronUp className="h-4 w-4 text-slate-500" />
                        )}
                        <span className="text-sm font-medium text-slate-700">{module}</span>
                        {selectedCount > 0 && (
                          <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                            {selectedCount}
                          </span>
                        )}
                      </button>
                      {isExpanded && (
                        <div className="ml-6 space-y-1">
                          {modulePermissions.map((perm) => (
                            <div
                              key={perm.permissionId}
                              onClick={() => togglePermission(perm.permissionId)}
                              className="flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-50"
                            >
                              {selectedPermissions.has(perm.permissionId) ? (
                                <CheckSquare className="h-4 w-4 text-indigo-600" />
                              ) : (
                                <Square className="h-4 w-4 text-slate-400" />
                              )}
                              <div className="flex-1">
                                <div className="text-sm text-slate-800">{perm.name}</div>
                                <div className="text-xs text-slate-500">{perm.permissionId}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 执行按钮 */}
          <div className="flex justify-end">
            <button
              onClick={executeBatchOperation}
              disabled={loading || selectedTargets.size === 0 || selectedPermissions.size === 0}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Play className="h-5 w-5" />
              )}
              执行批量操作
            </button>
          </div>
        </>
      )}
    </div>
  );
}
