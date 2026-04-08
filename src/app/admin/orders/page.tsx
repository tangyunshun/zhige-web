"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Receipt,
  CreditCard,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Download,
  Eye,
  MoreHorizontal,
  TrendingUp,
  DollarSign,
  Calendar,
  RefreshCcw,
} from "lucide-react";
import { useAdmin } from "@/app/admin/components/AdminContext";
import AdminHeader from "@/app/admin/components/AdminHeader";
import { ExportBuilder } from "@/lib/export-system";

interface Order {
  id: string;
  orderNo: string;
  userId: string;
  username: string;
  avatar?: string;
  type: "recharge" | "payment" | "refund";
  amount: number;
  status: "pending" | "success" | "failed" | "refunded";
  paymentMethod: string;
  description: string;
  createdAt: string;
  paidAt?: string;
  refundAmount?: number;
  refundReason?: string;
}

export default function OrdersManagementPage() {
  const router = useRouter();
  const { user, isCustomDateRange, dateRange, selectedYear, selectedMonth } =
    useAdmin();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterDateRange, setFilterDateRange] = useState({
    start: "",
    end: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState("");

  useEffect(() => {
    fetchOrders();
  }, [currentPage, filterStatus, filterType, searchQuery]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      // 模拟API调用
      const mockOrders: Order[] = [
        {
          id: "1",
          orderNo: "ORD202403010001",
          userId: "user1",
          username: "张三",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
          type: "recharge",
          amount: 100,
          status: "success",
          paymentMethod: "微信支付",
          description: "账户充值",
          createdAt: "2024-03-01 10:30:00",
          paidAt: "2024-03-01 10:31:15",
        },
        {
          id: "2",
          orderNo: "ORD202403010002",
          userId: "user2",
          username: "李四",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=2",
          type: "payment",
          amount: 299,
          status: "success",
          paymentMethod: "支付宝",
          description: "购买高级会员",
          createdAt: "2024-03-01 11:15:00",
          paidAt: "2024-03-01 11:15:30",
        },
        {
          id: "3",
          orderNo: "ORD202403010003",
          userId: "user3",
          username: "王五",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=3",
          type: "recharge",
          amount: 500,
          status: "pending",
          paymentMethod: "微信支付",
          description: "账户充值",
          createdAt: "2024-03-01 14:20:00",
        },
        {
          id: "4",
          orderNo: "ORD202403010004",
          userId: "user4",
          username: "赵六",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=4",
          type: "refund",
          amount: 99,
          status: "refunded",
          paymentMethod: "原路退回",
          description: "会员退款",
          createdAt: "2024-03-01 09:00:00",
          paidAt: "2024-03-01 09:05:00",
          refundAmount: 99,
          refundReason: "用户申请退款",
        },
        {
          id: "5",
          orderNo: "ORD202403010005",
          userId: "user5",
          username: "钱七",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=5",
          type: "payment",
          amount: 199,
          status: "failed",
          paymentMethod: "微信支付",
          description: "购买普通会员",
          createdAt: "2024-03-01 16:45:00",
        },
      ];
      setOrders(mockOrders);
      setTotalPages(10);
    } catch (error) {
      console.error("获取订单列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return (
          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle size={12} />
            支付成功
          </span>
        );
      case "pending":
        return (
          <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
            <Clock size={12} />
            待支付
          </span>
        );
      case "failed":
        return (
          <span className="flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700">
            <XCircle size={12} />
            支付失败
          </span>
        );
      case "refunded":
        return (
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            <RefreshCcw size={12} />
            已退款
          </span>
        );
      default:
        return null;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "recharge":
        return (
          <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
            充值
          </span>
        );
      case "payment":
        return (
          <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
            支付
          </span>
        );
      case "refund":
        return (
          <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700">
            退款
          </span>
        );
      default:
        return null;
    }
  };

  const handleRefund = async () => {
    if (!selectedOrder) return;
    console.log("退款订单:", selectedOrder.id, "原因:", refundReason);
    setShowRefundModal(false);
    setRefundReason("");
    setSelectedOrder(null);
  };

  const handleExport = async () => {
    // 准备导出数据
    const exportData = orders.map((order) => ({
      orderNo: order.orderNo,
      username: order.username,
      type:
        order.type === "recharge"
          ? "充值"
          : order.type === "payment"
            ? "支付"
            : "退款",
      amount: order.amount,
      status:
        order.status === "success"
          ? "成功"
          : order.status === "pending"
            ? "待处理"
            : order.status === "failed"
              ? "失败"
              : "已退款",
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
    }));

    // 设置日期范围
    const exportDateRange = isCustomDateRange
      ? { start: dateRange.startDate, end: dateRange.endDate }
      : {
          start: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`,
          end: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`,
        };

    // 执行导出
    await ExportBuilder.create("order-management", "订单管理")
      .columns([
        { key: "orderNo", header: "订单号", width: 20 },
        { key: "username", header: "用户", width: 15 },
        { key: "type", header: "类型", width: 10 },
        {
          key: "amount",
          header: "金额",
          width: 12,
          alignment: "right",
          format: "¥#,##0.00",
        },
        { key: "status", header: "状态", width: 10 },
        { key: "paymentMethod", header: "支付方式", width: 15 },
        { key: "createdAt", header: "下单时间", width: 20 },
      ])
      .data(exportData)
      .dateRange(exportDateRange.start, exportDateRange.end)
      .dateRangeType(isCustomDateRange ? "custom" : "month")
      .operator(user?.username || "System")
      .export();
  };

  // 统计数据
  const stats = {
    totalAmount: 125680,
    todayAmount: 5680,
    totalOrders: 1256,
    todayOrders: 48,
    refundAmount: 3200,
    pendingOrders: 12,
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="充值与支付订单"
        subtitle="管理用户充值、支付和退款订单"
        isLoading={isLoading}
      />

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">总交易额</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                ¥{stats.totalAmount.toLocaleString()}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
              <DollarSign className="text-emerald-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-emerald-600">
            <TrendingUp size={16} />
            <span>今日 +¥{stats.todayAmount.toLocaleString()}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">总订单数</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.totalOrders.toLocaleString()}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
              <Receipt className="text-indigo-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-emerald-600">
            <TrendingUp size={16} />
            <span>今日 +{stats.todayOrders}单</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">退款金额</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                ¥{stats.refundAmount.toLocaleString()}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100">
              <RefreshCcw className="text-rose-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-amber-600">
            <AlertCircle size={16} />
            <span>{stats.pendingOrders} 笔待处理</span>
          </div>
        </div>
      </div>

      {/* 订单列表 */}
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">订单列表</h2>
            <p className="text-sm text-slate-500">
              查看和管理所有充值、支付和退款订单
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="搜索订单号/用户..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">全部类型</option>
              <option value="recharge">充值</option>
              <option value="payment">支付</option>
              <option value="refund">退款</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">全部状态</option>
              <option value="success">支付成功</option>
              <option value="pending">待支付</option>
              <option value="failed">支付失败</option>
              <option value="refunded">已退款</option>
            </select>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download size={18} />
              导出
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  订单号
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  用户信息
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  类型
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  金额
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  支付方式
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  创建时间
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-500">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-slate-50 hover:bg-slate-50"
                >
                  <td className="px-4 py-4">
                    <span className="font-mono text-sm text-slate-900">
                      {order.orderNo}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={order.avatar}
                        alt={order.username}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {order.username}
                        </p>
                        <p className="text-xs text-slate-500">
                          ID: {order.userId}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">{getTypeBadge(order.type)}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`font-medium ${order.type === "refund" ? "text-rose-600" : "text-slate-900"}`}
                    >
                      {order.type === "refund" ? "-" : "+"}¥{order.amount}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {order.paymentMethod}
                  </td>
                  <td className="px-4 py-4">{getStatusBadge(order.status)}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {order.createdAt}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowDetailModal(true);
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                        title="查看详情"
                      >
                        <Eye size={16} />
                      </button>
                      {order.status === "success" &&
                        order.type !== "refund" && (
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowRefundModal(true);
                            }}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                            title="退款"
                          >
                            <RefreshCcw size={16} />
                          </button>
                        )}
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
            共 {orders.length} 条记录，第 {currentPage}/{totalPages} 页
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
