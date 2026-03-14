"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Crown,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  User,
  Calendar,
  CreditCard,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  TrendingUp,
  Users,
  Star,
} from "lucide-react";
import { useAdmin } from "../components/AdminContext";
import AdminHeader from "../components/AdminHeader";

interface VipMember {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  level: number;
  levelName: string;
  startDate: string;
  endDate: string;
  status: "active" | "expired" | "pending";
  autoRenew: boolean;
  totalSpent: number;
  privileges: string[];
}

interface VipLevel {
  id: number;
  name: string;
  price: number;
  duration: number;
  privileges: string[];
  memberCount: number;
}

export default function VipManagementPage() {
  const router = useRouter();
  const { user } = useAdmin();
  const [members, setMembers] = useState<VipMember[]>([]);
  const [levels, setLevels] = useState<VipLevel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedMember, setSelectedMember] = useState<VipMember | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // 模拟数据
  useEffect(() => {
    fetchMembers();
    fetchLevels();
  }, [currentPage, filterStatus, filterLevel, searchQuery]);

  const fetchMembers = async () => {
    try {
      setIsLoading(true);
      // 模拟API调用
      const mockMembers: VipMember[] = [
        {
          id: "1",
          userId: "user1",
          username: "张三",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
          level: 1,
          levelName: "普通会员",
          startDate: "2024-01-01",
          endDate: "2025-01-01",
          status: "active",
          autoRenew: true,
          totalSpent: 299,
          privileges: ["下载折扣", "专属客服"],
        },
        {
          id: "2",
          userId: "user2",
          username: "李四",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=2",
          level: 2,
          levelName: "高级会员",
          startDate: "2024-02-15",
          endDate: "2025-02-15",
          status: "active",
          autoRenew: true,
          totalSpent: 599,
          privileges: ["下载折扣", "专属客服", "优先审核"],
        },
        {
          id: "3",
          userId: "user3",
          username: "王五",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=3",
          level: 3,
          levelName: "超级会员",
          startDate: "2023-12-01",
          endDate: "2024-12-01",
          status: "active",
          autoRenew: false,
          totalSpent: 1299,
          privileges: ["下载折扣", "专属客服", "优先审核", "专属标识"],
        },
      ];
      setMembers(mockMembers);
      setTotalPages(5);
    } catch (error) {
      console.error("获取会员列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLevels = async () => {
    const mockLevels: VipLevel[] = [
      {
        id: 1,
        name: "普通会员",
        price: 29,
        duration: 30,
        privileges: ["下载9.5折", "专属客服"],
        memberCount: 1250,
      },
      {
        id: 2,
        name: "高级会员",
        price: 99,
        duration: 30,
        privileges: ["下载9折", "专属客服", "优先审核"],
        memberCount: 680,
      },
      {
        id: 3,
        name: "超级会员",
        price: 299,
        duration: 30,
        privileges: ["下载8.5折", "专属客服", "优先审核", "专属标识"],
        memberCount: 320,
      },
    ];
    setLevels(mockLevels);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle size={12} />
            生效中
          </span>
        );
      case "expired":
        return (
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            <XCircle size={12} />
            已过期
          </span>
        );
      case "pending":
        return (
          <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
            <Calendar size={12} />
            待生效
          </span>
        );
      default:
        return null;
    }
  };

  const getLevelBadge = (level: number) => {
    const colors = [
      "bg-slate-100 text-slate-700",
      "bg-blue-100 text-blue-700",
      "bg-purple-100 text-purple-700",
      "bg-amber-100 text-amber-700",
    ];
    return (
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${colors[level - 1] || colors[0]}`}>
        LV.{level}
      </span>
    );
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="会员管理"
        subtitle="管理平台会员等级、权益及会员信息"
        isLoading={isLoading}
      />

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">总会员数</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">2,250</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
              <Crown className="text-indigo-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-emerald-600">
            <TrendingUp size={16} />
            <span>+12.5% 较上月</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">本月新增</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">186</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
              <Users className="text-emerald-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-emerald-600">
            <TrendingUp size={16} />
            <span>+8.3% 较上月</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">会员收入</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">¥45,680</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
              <CreditCard className="text-amber-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-emerald-600">
            <TrendingUp size={16} />
            <span>+15.2% 较上月</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">续费率</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">78.5%</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <Star className="text-purple-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-emerald-600">
            <TrendingUp size={16} />
            <span>+3.2% 较上月</span>
          </div>
        </div>
      </div>

      {/* 会员等级配置 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">会员等级配置</h2>
            <p className="text-sm text-slate-500">配置不同等级的会员权益和价格</p>
          </div>
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            添加等级
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {levels.map((level) => (
            <div
              key={level.id}
              className="rounded-xl border border-slate-100 bg-gradient-to-br from-slate-50 to-slate-100 p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">{level.name}</h3>
                <Crown className="text-amber-500" size={24} />
              </div>
              <div className="mt-4">
                <span className="text-3xl font-bold text-slate-900">¥{level.price}</span>
                <span className="text-sm text-slate-500">/{level.duration}天</span>
              </div>
              <div className="mt-4 space-y-2">
                {level.privileges.map((privilege, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={14} className="text-emerald-500" />
                    {privilege}
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">会员人数</span>
                  <span className="font-medium text-slate-900">{level.memberCount}人</span>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button className="flex-1 rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
                  编辑
                </button>
                <button className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                  配置权益
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 会员列表 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">会员列表</h2>
            <p className="text-sm text-slate-500">查看和管理所有会员信息</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="搜索用户名/ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-md border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">全部状态</option>
              <option value="active">生效中</option>
              <option value="expired">已过期</option>
              <option value="pending">待生效</option>
            </select>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">全部等级</option>
              <option value="1">普通会员</option>
              <option value="2">高级会员</option>
              <option value="3">超级会员</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">会员信息</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">等级</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">有效期</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">状态</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">累计消费</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">自动续费</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={member.avatar}
                        alt={member.username}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-slate-900">{member.username}</p>
                        <p className="text-xs text-slate-500">ID: {member.userId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">{getLevelBadge(member.level)}</td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-slate-600">
                      <p>{member.startDate}</p>
                      <p className="text-slate-400">至 {member.endDate}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">{getStatusBadge(member.status)}</td>
                  <td className="px-4 py-4">
                    <span className="font-medium text-slate-900">¥{member.totalSpent}</span>
                  </td>
                  <td className="px-4 py-4">
                    {member.autoRenew ? (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        已开启
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        未开启
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedMember(member);
                          setShowDetailModal(true);
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 分页 */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            共 {members.length} 条记录，第 {currentPage}/{totalPages} 页
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronLeft size={16} />
              上一页
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              下一页
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
