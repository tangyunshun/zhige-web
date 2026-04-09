"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Search,
  ChevronLeft,
  ChevronRight,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  TrendingUp,
  DollarSign,
  FileText,
  Download,
} from "lucide-react";
import { useAdmin } from "@/app/admin/components/AdminContext";
import AdminHeader from "@/app/admin/components/AdminHeader";
import { getLocalDateParts } from "@/lib/utils";
import { toast } from "sonner";
import { handleGlobalExport, ExportColumn } from "@/lib/export-utils";

interface VipOrder {
  id: string;
  userId: string;
  username: string;
  nickname: string;
  avatar?: string;
  levelId: number;
  levelName: string;
  level: number;
  amount: number;
  status: string;
  paymentType: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
}

interface OrderStats {
  totalAmount: number;
  totalOrders: number;
  todayAmount: number;
  todayOrders: number;
}

export default function VipOrdersPage() {
  const router = useRouter();
  const { user, hasRole } = useAdmin();
  const [orders, setOrders] = useState<VipOrder[]>([]);
  const [stats, setStats] = useState<OrderStats>({
    totalAmount: 0,
    totalOrders: 0,
    todayAmount: 0,
    todayOrders: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { year: localYear, month: localMonth } = getLocalDateParts();
  const [selectedYear, setSelectedYear] = useState(localYear);
  const [selectedMonth, setSelectedMonth] = useState(localMonth);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isCustomDateRange, setIsCustomDateRange] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [
    currentPage,
    filterStatus,
    filterLevel,
    searchQuery,
    refreshTrigger,
    selectedYear,
    selectedMonth,
    startDate,
    endDate,
  ]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);

      // 构建日期筛选条件
      let dateStart: Date = new Date(selectedYear, selectedMonth - 1, 1);
      let dateEnd: Date = new Date(selectedYear, selectedMonth, 0);
      dateEnd.setHours(23, 59, 59, 999);

      // 如果用户选择了自定义日期范围，优先使用自定义日期
      if (startDate && endDate) {
        dateStart = new Date(startDate);
        dateEnd = new Date(endDate);
        dateEnd.setHours(23, 59, 59, 999);
      }

      const params = new URLSearchParams({
        page: currentPage.toString(),
        pageSize: "10",
        ...(filterStatus !== "all" && { status: filterStatus }),
        ...(filterLevel !== "all" && { levelId: filterLevel }),
        ...(searchQuery && { search: searchQuery }),
        // 添加日期筛选条件
        startDate: dateStart.toISOString(),
        endDate: dateEnd.toISOString(),
        // 添加月份和年份参数，用于计算总收入和总订单数
        year: selectedYear.toString(),
        month: selectedMonth.toString(),
      });

      const response = await fetch(`/api/admin/vip/orders?${params}`);
      if (!response.ok) throw new Error("获取数据失败");

      const data = await response.json();
      setOrders(data.orders || []);
      setTotalPages(data.totalPages || 1);
      setStats(data.stats || stats);
    } catch (error) {
      console.error("获取订单列表失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const configs: Record<
      string,
      { color: string; bg: string; icon: React.ReactNode; label: string }
    > = {
      pending: {
        color: "text-amber-600",
        bg: "bg-amber-50",
        icon: <Clock size={12} />,
        label: "待支付",
      },
      paid: {
        color: "text-emerald-600",
        bg: "bg-emerald-50",
        icon: <CheckCircle size={12} />,
        label: "已支付",
      },
      cancelled: {
        color: "text-slate-600",
        bg: "bg-slate-50",
        icon: <XCircle size={12} />,
        label: "已取消",
      },
      refunded: {
        color: "text-rose-600",
        bg: "bg-rose-50",
        icon: <RefreshCw size={12} />,
        label: "已退款",
      },
    };

    const config = configs[status];
    if (config) {
      return (
        <span
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${config.bg} ${config.color}`}
        >
          {config.icon}
          {config.label}
        </span>
      );
    }
    return (
      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
        {status}
      </span>
    );
  };

  const getLevelBadge = (level: number) => {
    const colors = [
      "bg-slate-100 text-slate-700",
      "bg-teal-100 text-teal-700",
      "bg-amber-100 text-amber-700",
      "bg-purple-100 text-purple-700",
    ];
    return (
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-medium ${colors[level] || colors[0]}`}
      >
        LV.{level}
      </span>
    );
  };

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  // 导出订单数据
  const handleExportOrders = async () => {
    try {
      // 构建筛选参数获取所有数据
      const params = new URLSearchParams();
      params.append("page", "1");
      params.append("pageSize", "1000"); // 获取所有数据
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (filterLevel !== "all") params.append("levelId", filterLevel);
      if (searchQuery) params.append("search", searchQuery);
      // 只有在自定义日期范围模式下才传递 startDate 和 endDate
      if (isCustomDateRange && startDate && endDate) {
        params.append("startDate", startDate);
        params.append("endDate", endDate);
      }
      // 否则传递年份和月份
      params.append("year", selectedYear.toString());
      params.append("month", selectedMonth.toString());

      console.log("导出请求参数:", params.toString());

      const response = await fetch(`/api/admin/vip/orders?${params}`, {
        credentials: "include",
      });

      console.log("响应状态:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API 返回错误:", response.status, errorText);
        throw new Error(`获取数据失败：${response.status} ${errorText}`);
      }

      const data = await response.json();
      console.log("API 返回数据:", data);

      let exportData = data.orders || [];

      // 检查数据是否为空
      if (exportData.length === 0) {
        toast.error("当前筛选条件下未查询到任何记录，无法导出");
        return;
      }

      // 格式化日期时间
      const formatDateTime = (dateStr: string | null) => {
        if (!dateStr) return "-";
        const date = new Date(dateStr);
        const datePart = date.toLocaleDateString("zh-CN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        });
        const timePart = date.toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
        });
        return `${datePart} ${timePart}`;
      };

      // 格式化导出数据
      exportData = exportData.map((order: any, index: number) => ({
        index: index + 1,
        id: order.id,
        username: order.username,
        nickname: order.nickname,
        levelName: order.levelName,
        amount: order.amount,
        status: order.status,
        paymentType: order.paymentType,
        paidAt: formatDateTime(order.paidAt),
        createdAt: formatDateTime(order.createdAt),
      }));

      // 准备导出配置
      const columns: ExportColumn[] = [
        { key: "index", header: "序号", width: 8, alignment: "center" },
        { key: "id", header: "订单号", width: 30 },
        { key: "username", header: "用户名", width: 20 },
        { key: "nickname", header: "姓名", width: 20 },
        { key: "levelName", header: "等级", width: 15, alignment: "center" },
        {
          key: "amount",
          header: "金额",
          width: 12,
          alignment: "right",
          format: "¥#,##0.00",
        },
        {
          key: "status",
          header: "状态",
          width: 12,
          alignment: "center",
        },
        {
          key: "paymentType",
          header: "支付方式",
          width: 15,
          alignment: "center",
        },
        {
          key: "paidAt",
          header: "支付时间",
          width: 20,
          alignment: "center",
        },
        {
          key: "createdAt",
          header: "创建时间",
          width: 20,
          alignment: "center",
        },
      ];

      // 使用全局导出函数
      const exportDateRange =
        startDate && endDate
          ? { start: startDate, end: endDate }
          : {
              start: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-01`,
              end: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-${new Date(selectedYear, selectedMonth, 0).getDate()}`,
            };

      await handleGlobalExport({
        module: "vip-orders",
        moduleName: "VIP 订单管理",
        columns,
        data: exportData,
        dateRange: exportDateRange,
        dateRangeType: startDate && endDate ? "custom" : "month",
        operator: user?.username || "System",
      });
    } catch (error) {
      console.error("导出失败:", error);
      toast.error("导出失败，请联系管理员或稍后重试");
    }
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader
        title="VIP 订单管理"
        subtitle="管理所有 VIP 购买订单"
        isLoading={isLoading}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        setSelectedYear={setSelectedYear}
        setSelectedMonth={setSelectedMonth}
        triggerRefresh={triggerRefresh}
        triggerExport={handleExportOrders}
        isCustomDateRange={isCustomDateRange}
        setIsCustomDateRange={setIsCustomDateRange}
        dateRange={{ startDate, endDate }}
        setDateRange={(range) => {
          setStartDate(range.startDate);
          setEndDate(range.endDate);
        }}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">总收入</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                ¥{stats.totalAmount.toLocaleString()}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
              ¥
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">累计订单收入</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">总订单数</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {stats.totalOrders}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
              <FileText className="text-indigo-600" size={16} />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">已支付订单</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">今日收入</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                ¥{stats.todayAmount.toLocaleString()}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
              <TrendingUp className="text-amber-600" size={16} />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">今日订单收入</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">今日订单</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {stats.todayOrders}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
              <CreditCard className="text-purple-600" size={16} />
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">今日支付订单</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap gap-3">
            <div className="relative max-w-xs flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                placeholder="搜索用户名..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">全部状态</option>
              <option value="pending">待支付</option>
              <option value="paid">已支付</option>
              <option value="cancelled">已取消</option>
              <option value="refunded">已退款</option>
            </select>
            <select
              value={filterLevel}
              onChange={(e) => {
                setFilterLevel(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">全部等级</option>
              <option value="1">青铜会员</option>
              <option value="2">白银会员</option>
              <option value="3">黄金会员</option>
            </select>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <span>至</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                重置
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  订单信息
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  用户
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  会员等级
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  金额
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  支付方式
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  创建时间
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    加载中...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无订单数据
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div>
                        <p
                          className="truncate text-sm font-medium text-slate-900"
                          title={`订单号: ${order.id}`}
                        >
                          订单号: {order.id.substring(0, 12)}...
                        </p>

                        {order.paidAt && (
                          <p
                            className="text-xs text-slate-500"
                            title={`支付时间: ${new Date(order.paidAt).toLocaleString("zh-CN")}`}
                          >
                            支付时间:{" "}
                            {new Date(order.paidAt).toLocaleString("zh-CN")}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-slate-200">
                          {order.avatar ? (
                            <img
                              src={order.avatar}
                              alt={order.username}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-medium text-slate-600">
                              {order.username.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {order.nickname}
                          </p>
                          <p className="text-xs text-slate-500">
                            @{order.username}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {order.levelName}
                        </p>
                        {getLevelBadge(order.level)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-bold text-slate-900">
                        ¥{order.amount.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-600">
                        {order.paymentType === "balance"
                          ? "账户余额"
                          : order.paymentType === "wechat"
                            ? "微信支付"
                            : order.paymentType === "alipay"
                              ? "支付宝"
                              : order.paymentType === "unionpay"
                                ? "银联支付"
                                : order.paymentType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm text-slate-900">
                          {new Date(order.createdAt).toLocaleDateString(
                            "zh-CN",
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(order.createdAt).toLocaleTimeString(
                            "zh-CN",
                          )}
                        </p>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              第 {currentPage} 页，共 {totalPages} 页
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft size={16} />
                上一页
              </button>
              <button
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                下一页
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
