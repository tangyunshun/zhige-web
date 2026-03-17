"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Search,
  Filter,
  MoreHorizontal,
  Shield,
  User,
  UserCheck,
  UserX,
  Mail,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Edit3,
  Ban,
  CheckCircle2,
  Loader2,
  Download,
  Plus,
  Key,
  History,
  X,
  Clock,
  Award,
  Coins,
  AlertCircle,
  Trash2,
  RefreshCw,
  Lock,
  Home,
  Crown,
} from "lucide-react";
import { toast } from "sonner";
import { getUserProfile, getUsers } from "@/actions/profile";

// 用户类型
type UserRole = "super_admin" | "admin" | "creator" | "vip" | "user";
type UserStatus = "active" | "inactive" | "banned";

interface UserItem {
  id: string;
  nickname: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  createdAt: string;
  lastLoginAt?: string;
  contentCount: number; // 帖子数量
  experience: number;
  points?: number; // 积分
  postCount?: number; // 帖子数量
}

// 封禁原因
type BanReason = "spam" | "malicious" | "other";

// 封禁时长
type BanDuration = "3days" | "7days" | "forever";

// 模拟数据
const MOCK_USERS: UserItem[] = [
  {
    id: "1",
    nickname: "系统管理员",
    email: "admin@zhige.com",
    phone: "13800138000",
    role: "super_admin",
    status: "active",
    avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=admin",
    createdAt: "2024-01-01",
    lastLoginAt: "2024-03-21 14:30",
    contentCount: 0,
    experience: 99999,
    points: 0,
    postCount: 0,
  },
  {
    id: "2",
    nickname: "张三",
    email: "zhangsan@qq.com",
    phone: "13912345678",
    role: "admin",
    status: "active",
    avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=zhangsan",
    createdAt: "2024-02-15",
    lastLoginAt: "2024-03-20 09:15",
    contentCount: 12,
    experience: 3500,
    points: 1280,
    postCount: 15,
  },
  {
    id: "3",
    nickname: "李四",
    email: "lisi@163.com",
    role: "creator",
    status: "active",
    avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=lisi",
    createdAt: "2024-02-20",
    lastLoginAt: "2024-03-19 16:45",
    contentCount: 8,
    experience: 2100,
    points: 850,
    postCount: 8,
  },
  {
    id: "4",
    nickname: "王五",
    email: "wangwu@gmail.com",
    role: "user",
    status: "banned",
    avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=wangwu",
    createdAt: "2024-03-01",
    lastLoginAt: "2024-03-10 11:20",
    contentCount: 2,
    experience: 150,
    points: 200,
    postCount: 2,
  },
  {
    id: "5",
    nickname: "赵六",
    email: "zhaoliu@qq.com",
    role: "user",
    status: "active",
    createdAt: "2024-03-05",
    lastLoginAt: "2024-03-21 10:00",
    contentCount: 0,
    experience: 50,
    points: 50,
    postCount: 0,
  },
];

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "all">("all");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const [showBanModal, setShowBanModal] = useState(false);
  const [banUserId, setBanUserId] = useState<string>("");
  const [banReason, setBanReason] = useState<BanReason>("spam");
  const [banDuration, setBanDuration] = useState<BanDuration>("3days");
  const [banRemark, setBanRemark] = useState("");

  // 新增用户状态
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    nickname: "",
    email: "",
    phone: "",
    role: "user" as UserRole,
    password: "",
  });
  const [addUserLoading, setAddUserLoading] = useState(false);

  // 编辑用户状态
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editUser, setEditUser] = useState({
    id: "",
    nickname: "",
    email: "",
    phone: "",
    role: "user" as UserRole,
  });
  const [editUserLoading, setEditUserLoading] = useState(false);

  // 加载数据
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      if (res.success && res.data) {
        setUsers(
          res.data.map((user: any) => ({
            ...user,
            phone: user.phone || undefined,
          })),
        );
      } else {
        toast.error("加载用户数据失败");
      }
    } catch (error) {
      toast.error("加载用户数据失败");
    } finally {
      setLoading(false);
    }
  };

  // 筛选用户
  const filteredUsers = users.filter((user) => {
    const matchSearch =
      user.nickname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.phone && user.phone.includes(searchQuery));
    const matchRole = roleFilter === "all" || user.role === roleFilter;
    const matchStatus = statusFilter === "all" || user.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  // 角色配置
  const roleConfig: Record<
    UserRole,
    { label: string; color: string; icon: any }
  > = {
    super_admin: {
      label: "超级管理员",
      color: "bg-rose-50 text-rose-600 border-rose-200",
      icon: Shield,
    },
    admin: {
      label: "管理员",
      color: "bg-purple-50 text-purple-600 border-purple-200",
      icon: Shield,
    },
    creator: {
      label: "创作者",
      color: "bg-blue-50 text-blue-600 border-blue-200",
      icon: UserCheck,
    },
    vip: {
      label: "VIP会员",
      color: "bg-pink-50 text-pink-600 border-pink-200",
      icon: Crown,
    },
    user: {
      label: "普通用户",
      color: "bg-slate-50 text-slate-600 border-slate-200",
      icon: User,
    },
  };

  // 状态配置
  const statusConfig = {
    active: {
      label: "正常",
      color: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
    inactive: {
      label: "未激活",
      color: "bg-slate-50 text-slate-500 border-slate-200",
    },
    banned: {
      label: "已封禁",
      color: "bg-rose-50 text-rose-600 border-rose-200",
    },
  };

  // 切换用户状态
  const toggleUserStatus = async (
    userId: string,
    currentStatus: UserStatus,
  ) => {
    const newStatus = currentStatus === "banned" ? "active" : "banned";
    try {
      setUsers(
        users.map((u) => (u.id === userId ? { ...u, status: newStatus } : u)),
      );
      toast.success(newStatus === "banned" ? "用户已封禁" : "用户已解封");
    } catch (error) {
      toast.error("操作失败");
    }
  };

  // 打开封禁弹窗
  const openBanModal = (userId: string) => {
    setBanUserId(userId);
    setBanReason("spam");
    setBanDuration("3days");
    setBanRemark("");
    setShowBanModal(true);
  };

  // 执行封禁
  const handleBanUser = async () => {
    try {
      setUsers(
        users.map((u) =>
          u.id === banUserId ? { ...u, status: "banned" as UserStatus } : u,
        ),
      );
      setShowBanModal(false);
      toast.success("用户已封禁");
    } catch (error) {
      toast.error("操作失败");
    }
  };

  // 重置密码
  const handleResetPassword = (userId: string) => {
    if (confirm("确定要重置该用户的密码吗？重置后将向用户邮箱发送重置链接。")) {
      toast.success("已向用户邮箱发送重置链接");
    }
  };

  // 强制下线
  const handleForceLogout = (userId: string) => {
    if (confirm("确定要强制该用户下线吗？")) {
      toast.success("用户已被强制下线");
    }
  };

  // 切换选中
  const toggleSelect = (id: string) => {
    setSelectedUsers((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  // 全选
  const toggleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map((u) => u.id));
    }
  };

  // 批量封禁
  const handleBatchBan = async () => {
    if (!confirm(`确定要封禁选中的 ${selectedUsers.length} 个用户吗？`)) return;
    try {
      setUsers(
        users.map((u) =>
          selectedUsers.includes(u.id)
            ? { ...u, status: "banned" as UserStatus }
            : u,
        ),
      );
      setSelectedUsers([]);
      toast.success("批量封禁成功");
    } catch (error) {
      toast.error("操作失败");
    }
  };

  // 打开新增用户弹窗
  const openAddUserModal = () => {
    setNewUser({
      nickname: "",
      email: "",
      phone: "",
      role: "user" as UserRole,
      password: "",
    });
    setShowAddUserModal(true);
  };

  // 新增用户
  const handleAddUser = async () => {
    if (!newUser.nickname || !newUser.email || !newUser.password) {
      toast.error("请填写必要信息");
      return;
    }

    setAddUserLoading(true);
    try {
      // 这里应该调用后端 API 创建用户
      // 暂时模拟创建用户
      const createdUser: UserItem = {
        id: Date.now().toString(),
        nickname: newUser.nickname,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        status: "active",
        avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${newUser.nickname}`,
        createdAt: new Date().toISOString().split("T")[0],
        contentCount: 0,
        experience: 0,
        points: 0,
      };

      setUsers([...users, createdUser]);
      setShowAddUserModal(false);
      toast.success("用户创建成功");
    } catch (error) {
      toast.error("创建用户失败");
    } finally {
      setAddUserLoading(false);
    }
  };

  // 导出用户信息
  const handleExportUsers = () => {
    // 准备CSV数据
    const headers = [
      "ID",
      "昵称",
      "邮箱",
      "手机号",
      "角色",
      "状态",
      "注册时间",
      "内容数",
      "经验值",
      "积分",
    ];
    const rows = filteredUsers.map((user) => [
      user.id,
      user.nickname,
      user.email,
      user.phone || "",
      roleConfig[user.role].label,
      statusConfig[user.status].label,
      user.createdAt,
      user.contentCount,
      user.experience,
      user.points || 0,
    ]);

    // 生成CSV内容
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    // 创建下载链接
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `用户信息_${new Date().toISOString().split("T")[0]}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("用户信息导出成功");
  };

  // 打开编辑用户弹窗
  const openEditUserModal = (user: UserItem) => {
    setEditUser({
      id: user.id,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone || "",
      role: user.role,
    });
    setShowEditUserModal(true);
  };

  // 编辑用户
  const handleEditUser = async () => {
    if (!editUser.nickname || !editUser.email) {
      toast.error("请填写必要信息");
      return;
    }

    setEditUserLoading(true);
    try {
      // 这里应该调用后端 API 更新用户
      // 暂时模拟更新用户
      setUsers(
        users.map((u) =>
          u.id === editUser.id
            ? {
                ...u,
                nickname: editUser.nickname,
                email: editUser.email,
                phone: editUser.phone,
                role: editUser.role,
              }
            : u,
        ),
      );
      setShowEditUserModal(false);
      toast.success("用户信息更新成功");
    } catch (error) {
      toast.error("更新用户失败");
    } finally {
      setEditUserLoading(false);
    }
  };

  // 删除用户
  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`确定要删除用户 ${userName} 吗？此操作不可恢复。`)) {
      return;
    }

    try {
      // 这里应该调用后端 API 删除用户
      // 暂时模拟删除用户
      setUsers(users.filter((u) => u.id !== userId));
      toast.success("用户删除成功");
    } catch (error) {
      toast.error("删除用户失败");
    }
  };

  // 打开详情面板
  const openDetailPanel = (user: UserItem) => {
    setSelectedUser(user);
    setShowDetailPanel(true);
  };

  // 关闭详情面板
  const closeDetailPanel = () => {
    setShowDetailPanel(false);
    setSelectedUser(null);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up relative">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-5 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black">用户管理</h1>
            <p className="mt-0.5 text-xs text-indigo-100">管理平台所有用户</p>
          </div>
          <Users className="h-12 w-12 text-white/20" />
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="mt-4 grid grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-100 bg-white p-4 text-center shadow-sm">
          <div className="mb-1 flex items-center justify-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100">
              <Users size={14} className="text-indigo-600" />
            </div>
            <p className="text-lg font-black text-slate-800">{users.length}</p>
          </div>
          <p className="text-[10px] text-slate-500">总用户数</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 text-center shadow-sm">
          <div className="mb-1 flex items-center justify-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 size={14} className="text-emerald-600" />
            </div>
            <p className="text-lg font-black text-emerald-600">
              {users.filter((u) => u.status === "active").length}
            </p>
          </div>
          <p className="text-[10px] text-slate-500">正常用户</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 text-center shadow-sm">
          <div className="mb-1 flex items-center justify-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100">
              <UserCheck size={14} className="text-blue-600" />
            </div>
            <p className="text-lg font-black text-blue-600">
              {users.filter((u) => u.role === "creator").length}
            </p>
          </div>
          <p className="text-[10px] text-slate-500">创作者</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 text-center shadow-sm">
          <div className="mb-1 flex items-center justify-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100">
              <Shield size={14} className="text-purple-600" />
            </div>
            <p className="text-lg font-black text-purple-600">
              {
                users.filter(
                  (u) => u.role === "admin" || u.role === "super_admin",
                ).length
              }
            </p>
          </div>
          <p className="text-[10px] text-slate-500">管理员</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 text-center shadow-sm">
          <div className="mb-1 flex items-center justify-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100">
              <Ban size={14} className="text-rose-600" />
            </div>
            <p className="text-lg font-black text-rose-600">
              {users.filter((u) => u.status === "banned").length}
            </p>
          </div>
          <p className="text-[10px] text-slate-500">已封禁</p>
        </div>
      </div>

      {/* 工具栏 */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {/* 搜索 */}
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={14}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索用户..."
              className="h-9 w-48 rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* 角色筛选 */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">全部角色</option>
            <option value="super_admin">超级管理员</option>
            <option value="admin">管理员</option>
            <option value="creator">创作者</option>
            <option value="vip">VIP会员</option>
            <option value="user">普通用户</option>
          </select>

          {/* 状态筛选 */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">全部状态</option>
            <option value="active">正常</option>
            <option value="inactive">未激活</option>
            <option value="banned">已封禁</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* 批量操作 */}
          {selectedUsers.length > 0 && (
            <button
              onClick={handleBatchBan}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-rose-50 px-3 text-xs font-bold text-rose-600 hover:bg-rose-100"
            >
              <Ban size={14} /> 封禁({selectedUsers.length})
            </button>
          )}

          {/* 导出按钮 */}
          <button
            onClick={handleExportUsers}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <Download size={14} /> 导出
          </button>

          {/* 新建按钮 */}
          <button
            onClick={openAddUserModal}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700"
          >
            <Plus size={16} /> 新增用户
          </button>
        </div>
      </div>

      {/* 用户列表 */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        {/* 表头 */}
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
          <input
            type="checkbox"
            checked={
              selectedUsers.length === filteredUsers.length &&
              filteredUsers.length > 0
            }
            onChange={toggleSelectAll}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="min-w-0 flex-1 text-xs font-bold text-slate-600">
            用户信息
          </span>
          <span className="w-20 text-center text-xs font-bold text-slate-600">
            角色
          </span>
          <span className="w-16 text-center text-xs font-bold text-slate-600">
            状态
          </span>
          <span className="w-16 text-center text-xs font-bold text-slate-600">
            内容数
          </span>
          <span className="w-16 text-center text-xs font-bold text-slate-600">
            经验值
          </span>
          <span className="w-16 text-center text-xs font-bold text-slate-600">
            积分
          </span>
          <span className="w-16 text-center text-xs font-bold text-slate-600">
            帖子数
          </span>
          <span className="w-24 text-center text-xs font-bold text-slate-600">
            注册时间
          </span>
          <span className="w-20 text-center text-xs font-bold text-slate-600">
            操作
          </span>
        </div>

        {/* 列表内容 */}
        <div>
          {filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Users size={48} className="mb-3 opacity-30" />
              <p className="text-sm">暂无用户</p>
            </div>
          ) : (
            filteredUsers.map((user) => {
              const role = roleConfig[user.role];
              const status = statusConfig[user.status];
              const RoleIcon = role.icon;
              const isActive = user.status === "active" && user.lastLoginAt;

              return (
                <div
                  key={user.id}
                  className="group flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-indigo-50/30"
                  onClick={() => openDetailPanel(user)}
                >
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => toggleSelect(user.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    onClick={(e) => e.stopPropagation()}
                  />

                  {/* 用户信息 */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="relative">
                      <img
                        src={
                          user.avatar ||
                          `https://api.dicebear.com/9.x/avataaars/svg?seed=${user.id}`
                        }
                        alt={user.nickname}
                        className="h-9 w-9 shrink-0 rounded-full bg-slate-100"
                      />
                      <div
                        className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${isActive ? "bg-emerald-500" : "bg-slate-300"}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-slate-800">
                        {user.nickname}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {/* 角色 */}
                  <div className="w-20 text-center">
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold ${role.color}`}
                    >
                      <RoleIcon size={10} />
                      {role.label}
                    </span>
                  </div>

                  {/* 状态 */}
                  <div className="w-16 text-center">
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  {/* 内容数 */}
                  <div className="w-16 text-center">
                    <span className="text-xs text-slate-600">
                      {user.contentCount} 篇
                    </span>
                  </div>

                  {/* 经验值 */}
                  <div className="w-16 text-center">
                    <span className="text-xs text-slate-600">
                      {user.experience.toLocaleString()} XP
                    </span>
                  </div>

                  {/* 积分 */}
                  <div className="w-16 text-center">
                    <span className="text-xs text-slate-600">
                      {user.points?.toLocaleString() || 0} 积分
                    </span>
                  </div>

                  {/* 帖子数 */}
                  <div className="w-16 text-center">
                    <span className="text-xs text-slate-600">
                      {user.postCount || 0} 个
                    </span>
                  </div>

                  {/* 注册时间 */}
                  <div className="w-24 text-center">
                    <span className="text-xs text-slate-500">
                      {user.createdAt}
                    </span>
                  </div>

                  {/* 操作 */}
                  <div className="w-20 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        className="flex items-center gap-1 rounded p-1.5 text-xs text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                        title="编辑"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditUserModal(user);
                        }}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (user.status === "banned") {
                            toggleUserStatus(user.id, user.status);
                          } else {
                            openBanModal(user.id);
                          }
                        }}
                        className={`flex items-center gap-1 rounded p-1.5 text-xs ${user.status === "banned" ? "text-emerald-600 hover:bg-emerald-50" : "text-rose-600 hover:bg-rose-50"}`}
                        title={user.status === "banned" ? "解封" : "封禁"}
                      >
                        {user.status === "banned" ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <Ban size={14} />
                        )}
                      </button>
                      <button
                        className="flex items-center gap-1 rounded p-1.5 text-xs text-rose-600 hover:bg-rose-50"
                        title="删除"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteUser(user.id, user.nickname);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 分页 */}
      {filteredUsers.length > 0 && (
        <div className="mt-6 flex items-center justify-center gap-3 pb-4">
          <div className="text-xs text-slate-500">
            共 {filteredUsers.length} 条
          </div>
          <select className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium outline-none focus:border-indigo-500">
            <option value={10}>10条/页</option>
            <option value={20}>20条/页</option>
            <option value={50}>50条/页</option>
          </select>
          <div className="flex items-center gap-1">
            <button
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-xs text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50"
              disabled
            >
              &lt;
            </button>
            <button className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-500 text-xs font-medium text-white">
              1
            </button>
            <button className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-xs text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600">
              2
            </button>
            <button className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-xs text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600">
              3
            </button>
            <span className="text-xs text-slate-400">...</span>
            <button className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-xs text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600">
              5
            </button>
            <button className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-xs text-slate-500 transition-all hover:border-indigo-300 hover:text-indigo-600">
              &gt;
            </button>
          </div>
        </div>
      )}

      {/* 右侧详情抽屉 */}
      {showDetailPanel && selectedUser && (
        <div className="fixed inset-0 z-50 flex">
          {/* 遮罩层 */}
          <div
            className="absolute inset-0 bg-black/30"
            onClick={closeDetailPanel}
          />

          {/* 抽屉 */}
          <div className="relative ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:max-w-lg">
            {/* 抽屉头部 */}
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <h3 className="text-base font-bold text-slate-800">用户详情</h3>
              <button
                onClick={closeDetailPanel}
                className="rounded-full p-2 hover:bg-slate-100"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            {/* 抽屉内容 */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* 基础信息 */}
              <div className="mb-6">
                <h4 className="mb-4 text-sm font-bold text-slate-700">
                  基础信息
                </h4>
                <div className="mb-4 flex items-center gap-4">
                  <img
                    src={
                      selectedUser.avatar ||
                      `https://api.dicebear.com/9.x/avataaars/svg?seed=${selectedUser.id}`
                    }
                    alt={selectedUser.nickname}
                    className="h-20 w-20 rounded-full bg-slate-100"
                  />
                  <div>
                    <h5 className="text-lg font-bold text-slate-800">
                      {selectedUser.nickname}
                    </h5>
                    <p className="text-xs text-slate-500">
                      {selectedUser.email}
                    </p>
                    {selectedUser.phone && (
                      <p className="text-xs text-slate-500">
                        {selectedUser.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-1 text-xs text-slate-500">注册时间</p>
                    <p className="text-sm text-slate-800">
                      {selectedUser.createdAt}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-slate-500">最后活跃</p>
                    <p className="text-sm text-slate-800">
                      {selectedUser.lastLoginAt || "未知"}
                    </p>
                  </div>
                </div>
              </div>

              {/* 资产摘要 */}
              <div className="mb-6">
                <h4 className="mb-4 text-sm font-bold text-slate-700">
                  资产摘要
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-center">
                    <div className="mb-1 flex items-center justify-center gap-1">
                      <Award size={14} className="text-amber-500" />
                      <p className="text-xs font-bold text-slate-700">经验值</p>
                    </div>
                    <p className="text-lg font-black text-slate-800">
                      {selectedUser.experience.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-center">
                    <div className="mb-1 flex items-center justify-center gap-1">
                      <History size={14} className="text-blue-500" />
                      <p className="text-xs font-bold text-slate-700">发帖数</p>
                    </div>
                    <p className="text-lg font-black text-slate-800">
                      {selectedUser.contentCount}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-center">
                    <div className="mb-1 flex items-center justify-center gap-1">
                      <Award size={14} className="text-red-500" />
                      <p className="text-xs font-bold text-slate-700">积分</p>
                    </div>
                    <p className="text-lg font-black text-slate-800">
                      {selectedUser.points || 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-center">
                    <div className="mb-1 flex items-center justify-center gap-1">
                      <Award size={14} className="text-purple-500" />
                      <p className="text-xs font-bold text-slate-700">帖子数</p>
                    </div>
                    <p className="text-lg font-black text-slate-800">
                      {selectedUser.postCount || 0}
                    </p>
                  </div>
                </div>
              </div>

              {/* 更多信息 */}
              <div className="mb-6">
                <h4 className="mb-4 text-sm font-bold text-slate-700">
                  更多信息
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-1 text-xs text-slate-500">用户ID</p>
                    <p className="font-mono text-sm text-slate-800">
                      {selectedUser.id}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-slate-500">账号状态</p>
                    <p className="text-sm text-slate-800">
                      {statusConfig[selectedUser.status].label}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-slate-500">用户角色</p>
                    <p className="text-sm text-slate-800">
                      {roleConfig[selectedUser.role].label}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-slate-500">最后活跃</p>
                    <p className="text-sm text-slate-800">
                      {selectedUser.lastLoginAt || "未知"}
                    </p>
                  </div>
                </div>
              </div>

              {/* 一键操作区 */}
              <div>
                <h4 className="mb-4 text-sm font-bold text-slate-700">
                  快捷操作
                </h4>
                <div className="space-y-2">
                  <button
                    onClick={() => handleResetPassword(selectedUser.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-2">
                      <Key size={16} className="text-indigo-500" />
                      <span>重置密码</span>
                    </div>
                    <ChevronRight size={16} className="text-slate-400" />
                  </button>
                  <button
                    onClick={() => handleForceLogout(selectedUser.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-2">
                      <RefreshCw size={16} className="text-amber-500" />
                      <span>强制下线</span>
                    </div>
                    <ChevronRight size={16} className="text-slate-400" />
                  </button>
                  <button
                    onClick={() => {
                      closeDetailPanel();
                      openBanModal(selectedUser.id);
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-600 hover:bg-rose-100"
                  >
                    <div className="flex items-center gap-2">
                      <Ban size={16} className="text-rose-600" />
                      <span>
                        {selectedUser.status === "banned"
                          ? "解封用户"
                          : "封禁用户"}
                      </span>
                    </div>
                    <ChevronRight size={16} className="text-rose-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 封禁弹窗 */}
      {showBanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 遮罩层 */}
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowBanModal(false)}
          />

          {/* 弹窗 */}
          <div className="relative mx-4 w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="mb-4 text-lg font-bold text-slate-800">封禁用户</h3>

            <div className="space-y-4">
              {/* 封禁原因 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  封禁原因
                </label>
                <select
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value as BanReason)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="spam">违规发帖</option>
                  <option value="malicious">恶意刷赞</option>
                  <option value="other">其他原因</option>
                </select>
              </div>

              {/* 封禁时长 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  封禁时长
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="banDuration"
                      value="3days"
                      checked={banDuration === "3days"}
                      onChange={() => setBanDuration("3days")}
                      className="h-4 w-4 text-indigo-600"
                    />
                    <span className="text-sm text-slate-700">3天</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="banDuration"
                      value="7days"
                      checked={banDuration === "7days"}
                      onChange={() => setBanDuration("7days")}
                      className="h-4 w-4 text-indigo-600"
                    />
                    <span className="text-sm text-slate-700">7天</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="banDuration"
                      value="forever"
                      checked={banDuration === "forever"}
                      onChange={() => setBanDuration("forever")}
                      className="h-4 w-4 text-indigo-600"
                    />
                    <span className="text-sm text-slate-700">永久</span>
                  </label>
                </div>
              </div>

              {/* 备注 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  封禁备注（可选）
                </label>
                <textarea
                  value={banRemark}
                  onChange={(e) => setBanRemark(e.target.value)}
                  placeholder="请输入封禁原因的详细说明..."
                  className="h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* 按钮 */}
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowBanModal(false)}
                className="flex-1 rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleBanUser}
                className="flex-1 rounded-lg bg-rose-600 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                确认封禁
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 新增用户弹窗 */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 遮罩层 */}
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowAddUserModal(false)}
          />

          {/* 弹窗 */}
          <div className="relative mx-4 w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="mb-4 text-lg font-bold text-slate-800">新增用户</h3>

            <div className="space-y-4">
              {/* 昵称 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  昵称
                </label>
                <input
                  type="text"
                  value={newUser.nickname}
                  onChange={(e) =>
                    setNewUser({ ...newUser, nickname: e.target.value })
                  }
                  placeholder="请输入昵称"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* 邮箱 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  邮箱
                </label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  placeholder="请输入邮箱"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* 手机号 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  手机号
                </label>
                <input
                  type="tel"
                  value={newUser.phone}
                  onChange={(e) =>
                    setNewUser({ ...newUser, phone: e.target.value })
                  }
                  placeholder="请输入手机号"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* 角色 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  角色
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({ ...newUser, role: e.target.value as UserRole })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="user">普通用户</option>
                  <option value="creator">创作者</option>
                  <option value="admin">管理员</option>
                  <option value="super_admin">超级管理员</option>
                </select>
              </div>

              {/* 密码 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  密码
                </label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                  placeholder="请输入密码"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* 按钮 */}
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowAddUserModal(false)}
                className="flex-1 rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleAddUser}
                disabled={addUserLoading}
                className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-slate-300"
              >
                {addUserLoading ? "创建中..." : "确认创建"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑用户弹窗 */}
      {showEditUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 遮罩层 */}
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowEditUserModal(false)}
          />

          {/* 弹窗 */}
          <div className="relative mx-4 w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="mb-4 text-lg font-bold text-slate-800">编辑用户</h3>

            <div className="space-y-4">
              {/* 昵称 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  昵称
                </label>
                <input
                  type="text"
                  value={editUser.nickname}
                  onChange={(e) =>
                    setEditUser({ ...editUser, nickname: e.target.value })
                  }
                  placeholder="请输入昵称"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* 邮箱 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  邮箱
                </label>
                <input
                  type="email"
                  value={editUser.email}
                  onChange={(e) =>
                    setEditUser({ ...editUser, email: e.target.value })
                  }
                  placeholder="请输入邮箱"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* 手机号 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  手机号
                </label>
                <input
                  type="tel"
                  value={editUser.phone}
                  onChange={(e) =>
                    setEditUser({ ...editUser, phone: e.target.value })
                  }
                  placeholder="请输入手机号"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* 角色 */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  角色
                </label>
                <select
                  value={editUser.role}
                  onChange={(e) =>
                    setEditUser({
                      ...editUser,
                      role: e.target.value as UserRole,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="user">普通用户</option>
                  <option value="creator">创作者</option>
                  <option value="admin">管理员</option>
                  <option value="super_admin">超级管理员</option>
                </select>
              </div>
            </div>

            {/* 按钮 */}
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowEditUserModal(false)}
                className="flex-1 rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleEditUser}
                disabled={editUserLoading}
                className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-slate-300"
              >
                {editUserLoading ? "更新中..." : "确认更新"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
