"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  CheckCircle,
  XCircle,
  Trash2,
  RefreshCw,
  Coins,
  Users,
  MessageSquare,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface Bounty {
  id: number;
  title: string;
  content: string | null;
  authorName: string;
  bountyAmount: number;
  bountyCurrency: string;
  bountyJoined: number;
  status: string;
  views: number;
  likes: number;
  createdAt: string;
  deadline: string | null;
  user: {
    id: string;
    username: string;
    userProfile: {
      nickname: string | null;
      avatar: string | null;
    } | null;
  } | null;
  _count: {
    bountySubmissions: number;
    comments: number;
  };
}

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  open: { label: "进行中", color: "bg-emerald-100 text-emerald-700" },
  closed: { label: "已结束", color: "bg-slate-100 text-slate-700" },
  completed: { label: "已完成", color: "bg-blue-100 text-blue-700" },
  cancelled: { label: "已取消", color: "bg-rose-100 text-rose-700" },
};

const CURRENCY_MAP: Record<string, string> = {
  points: "积分",
  coin: "金币",
  yuan: "元",
};

export default function BountiesPage() {
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [selectedBounty, setSelectedBounty] = useState<Bounty | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: "danger" | "warning" | "info";
  } | null>(null);

  const fetchBounties = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(searchTerm && { keyword: searchTerm }),
      });

      const response = await fetch(`/api/admin/bounties?${params}`, {
        credentials: "include",
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setBounties(result.data);
          setTotal(result.pagination.total);
        }
      }
    } catch (error) {
      console.error("获取悬赏列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, statusFilter, searchTerm]);

  useEffect(() => {
    fetchBounties();
  }, [fetchBounties]);

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const response = await fetch("/api/admin/bounties", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, status: newStatus }),
      });

      if (response.ok) {
        fetchBounties();
      }
    } catch (error) {
      console.error("更新状态失败:", error);
    }
  };

  const handleDelete = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: "删除悬赏",
      message: "确定要删除这个悬赏吗？此操作不可恢复。",
      onConfirm: async () => {
        try {
          const response = await fetch(`/api/admin/bounties?id=${id}`, {
            method: "DELETE",
            credentials: "include",
          });

          if (response.ok) {
            fetchBounties();
          }
        } catch (error) {
          console.error("删除失败:", error);
        }
        setConfirmDialog(null);
      },
      type: "danger",
    });
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-white shadow-lg">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">悬赏管理</h1>
            <p className="mt-1 text-sm text-amber-100">
              管理系统悬赏任务，审核内容和处理举报
            </p>
          </div>
          <Coins className="h-12 w-12 text-white/20" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Coins size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">总悬赏数</p>
              <p className="text-lg font-bold text-slate-800">{total}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <CheckCircle size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">进行中</p>
              <p className="text-lg font-bold text-slate-800">
                {bounties.filter((b) => b.status === "open").length}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Users size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">总参与人数</p>
              <p className="text-lg font-bold text-slate-800">
                {bounties.reduce((sum, b) => sum + b.bountyJoined, 0)}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
              <MessageSquare size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">总投稿数</p>
              <p className="text-lg font-bold text-slate-800">
                {bounties.reduce(
                  (sum, b) => sum + b._count.bountySubmissions,
                  0,
                )}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="搜索悬赏标题或作者..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">全部状态</option>
            <option value="open">进行中</option>
            <option value="closed">已结束</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
          <Button variant="outline" onClick={fetchBounties}>
            <RefreshCw size={16} className="mr-2" />
            刷新
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  悬赏信息
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  悬赏金额
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  参与情况
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  发布时间
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    <RefreshCw
                      size={24}
                      className="mx-auto mb-2 animate-spin"
                    />
                    加载中...
                  </td>
                </tr>
              ) : bounties.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    <AlertCircle size={24} className="mx-auto mb-2" />
                    暂无悬赏数据
                  </td>
                </tr>
              ) : (
                bounties.map((bounty) => (
                  <tr key={bounty.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-600">
                          {bounty.authorName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="line-clamp-1 font-medium text-slate-800">
                            {bounty.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {bounty.authorName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-amber-600">
                        <Coins size={16} />
                        <span className="font-medium">
                          {bounty.bountyAmount}{" "}
                          {CURRENCY_MAP[bounty.bountyCurrency] ||
                            bounty.bountyCurrency}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-1 text-slate-600">
                          <Users size={14} />
                          <span>{bounty.bountyJoined} 人参与</span>
                        </div>
                        <div className="flex items-center gap-1 text-slate-600">
                          <MessageSquare size={14} />
                          <span>{bounty._count.bountySubmissions} 投稿</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          STATUS_MAP[bounty.status]?.color || "bg-slate-100"
                        }
                      >
                        {STATUS_MAP[bounty.status]?.label || bounty.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {new Date(bounty.createdAt).toLocaleDateString("zh-CN")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedBounty(bounty);
                            setShowDetailModal(true);
                          }}
                        >
                          <Eye size={16} />
                        </Button>
                        {bounty.status === "open" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              handleStatusChange(bounty.id, "closed")
                            }
                          >
                            <XCircle size={16} className="text-rose-500" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(bounty.id)}
                        >
                          <Trash2 size={16} className="text-rose-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-sm text-slate-500">
              共 {total} 条记录，第 {page}/{totalPages} 页
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft size={16} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Detail Modal */}
      {showDetailModal && selectedBounty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white p-4">
              <h2 className="text-lg font-bold text-slate-800">悬赏详情</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowDetailModal(false)}
              >
                <XCircle size={20} />
              </Button>
            </div>
            <div className="space-y-4 p-4">
              <div>
                <h3 className="font-medium text-slate-800">
                  {selectedBounty.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  发布者: {selectedBounty.authorName}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1 text-amber-600">
                  <Coins size={16} />
                  {selectedBounty.bountyAmount}{" "}
                  {CURRENCY_MAP[selectedBounty.bountyCurrency]}
                </span>
                <Badge className={STATUS_MAP[selectedBounty.status]?.color}>
                  {STATUS_MAP[selectedBounty.status]?.label}
                </Badge>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                {selectedBounty.content || "暂无描述"}
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-2xl font-bold text-slate-800">
                    {selectedBounty.views}
                  </p>
                  <p className="text-xs text-slate-500">浏览</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-2xl font-bold text-slate-800">
                    {selectedBounty._count.bountySubmissions}
                  </p>
                  <p className="text-xs text-slate-500">投稿</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-2xl font-bold text-slate-800">
                    {selectedBounty._count.comments}
                  </p>
                  <p className="text-xs text-slate-500">评论</p>
                </div>
              </div>
            </div>
          </Card>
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
