"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wallet,
  DownloadCloud,
  Target,
  Eye,
  ChevronRight,
  TrendingUp,
  Award,
  AlertCircle,
  CheckCircle2,
  Clock,
  MessageSquare,
  ArrowRight,
  Activity,
  Zap,
  BarChart3,
  PieChart,
  Calendar,
  Users,
  Star,
  Info,
  Filter,
  ArrowUpRight,
  User,
  Gift,
  Heart,
  Coins,
  RefreshCw,
  Search,
  Menu,
  X,
  Crown,
  Sparkles,
} from "lucide-react";
import { getDashboardStats } from "@/actions/dashboard";

function CreatorUpgradeSection() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<string>("user");
  const [showPrompt, setShowPrompt] = useState(true);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setUserRole((data.data.role || "user").toLowerCase());
          }
        }
      } catch (error) {
        console.error("获取用户角色失败:", error);
      }
    };

    fetchUserRole();
  }, []);

  if (userRole !== "user" || !showPrompt) return null;

  const CREATOR_BENEFITS = [
    { icon: Gift, title: "积分收益", desc: "最高70%分成" },
    { icon: TrendingUp, title: "流量扶持", desc: "曝光提升300%" },
    { icon: Crown, title: "专属标识", desc: "金色认证徽章" },
    { icon: Users, title: "粉丝运营", desc: "私域流量池" },
  ];

  if (showDetails) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-5 text-white">
            <button
              onClick={() => setShowDetails(false)}
              className="absolute right-3 top-3 rounded-full p-1 transition-colors hover:bg-white/20"
            >
              <X size={18} />
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <Crown size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold">成为创作者</h2>
                <p className="text-xs text-white/80">开启您的创作之旅</p>
              </div>
            </div>
          </div>

          <div className="max-h-[50vh] overflow-y-auto p-5">
            <h3 className="mb-3 text-sm font-bold text-slate-800">
              创作者专属福利
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {CREATOR_BENEFITS.map((b, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100">
                    <b.icon size={14} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-800">
                      {b.title}
                    </p>
                    <p className="text-[10px] text-slate-500">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50 p-3">
              <div className="flex items-center gap-2">
                <Gift className="h-4 w-4 text-indigo-600" />
                <p className="text-xs text-indigo-800">
                  首次成为创作者，获得{" "}
                  <span className="font-bold">500积分</span> 新手奖励！
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 p-4">
            <div className="flex gap-2">
              <button
                onClick={() => setShowDetails(false)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600"
              >
                稍后再说
              </button>
              <button
                onClick={() => {
                  setShowDetails(false);
                  router.push("/profile/settings/creator");
                }}
                className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-bold text-white"
              >
                <Sparkles size={14} />
                立即申请
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mb-4 overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 shadow-sm">
      <button
        onClick={() => setShowPrompt(false)}
        className="absolute right-2 top-2 rounded-full p-1 text-amber-400 transition-colors hover:bg-amber-100 hover:text-amber-600"
      >
        <X size={14} />
      </button>

      <div className="flex items-center gap-3 pr-6">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-md">
          <Crown size={18} className="text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-amber-800">
            升级为创作者，享受更多权益
          </h3>
          <p className="mt-0.5 text-xs text-amber-700">
            积分收益、流量扶持、专属标识等福利等你解锁
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => setShowDetails(true)}
            className="rounded-lg bg-white/80 px-3 py-1.5 text-xs font-medium text-amber-700 shadow-sm transition-all hover:bg-white hover:shadow-md"
          >
            查看福利
          </button>
          <button
            onClick={() => router.push("/profile/settings/creator")}
            className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:shadow-md"
          >
            <Sparkles size={12} />
            立即申请
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardOverviewPage() {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "year">("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    resourceType: "all",
    dateRange: "all",
  });
  // 定义类型
  interface Stat {
    label: string;
    value: number | string;
    change: string;
    icon: string;
    color: string;
    bgColor: string;
    trend: string;
    source: string;
    link: string;
  }

  interface ChartData {
    visits: number[];
    revenue: number[];
    categories: string[];
  }

  interface RecentActivity {
    id: string;
    type: string;
    title: string;
    time: string;
    user: string;
    avatar: string;
    action: string;
    link: string;
  }

  interface Task {
    id: number;
    title: string;
    status: string;
    progress: number;
    deadline: string;
    points: number;
  }

  interface ResourceStat {
    name: string;
    value: number;
    icon: string;
  }

  interface TopEarningItem {
    rank: number;
    title: string;
    pts: number;
    type: string;
  }

  interface SmartTask {
    id: string;
    type: string;
    title: string;
    description: string;
    action: string;
    link: string;
    priority: string;
  }

  interface DashboardData {
    stats: Stat[];
    chartData: ChartData;
    recentActivities: RecentActivity[];
    tasks: Task[];
    smartTasks: SmartTask[];
    resourceStats: ResourceStat[];
    topEarningItems: TopEarningItem[];
  }

  // 初始化状态
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    stats: [],
    chartData: {
      visits: [120, 190, 300, 250, 400, 310, 450],
      revenue: [65, 120, 180, 140, 220, 190, 280],
      categories: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    },
    recentActivities: [],
    tasks: [],
    smartTasks: [],
    resourceStats: [],
    topEarningItems: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCheckingLogin, setIsCheckingLogin] = useState(true);

  // 用户信息状态
  const [userInfo, setUserInfo] = useState<any>(null);

  // 检查登录状态
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const userResult = await fetch("/api/user/profile", {
          credentials: "include",
        });
        if (!userResult.ok) {
          // 如果获取用户信息失败，可能是未登录
          window.location.href = "/";
          return;
        }
        // 登录状态检查成功
        setIsCheckingLogin(false);
      } catch (error) {
        // 网络错误也重定向到登录页面
        window.location.href = "/";
        return;
      }
    };

    checkLoginStatus();
  }, []);

  // 从数据库获取真实数据
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        console.log("开始调用 getDashboardStats API");
        // 获取仪表盘数据
        try {
          const dashboardResult = await fetch("/api/dashboard/stats", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          });

          console.log("dashboardResult:", dashboardResult);

          const result = await dashboardResult.json();
          console.log("getDashboardStats result:", result);
          // 检查 result 是否是一个对象且具有 success 属性
          if (
            typeof result === "object" &&
            result !== null &&
            result.success &&
            result.data
          ) {
            console.log("getDashboardStats data:", result.data);
            setDashboardData(result.data);
          } else {
            console.error(
              "getDashboardStats error:",
              result.message || "获取数据失败",
            );
            // 如果是未登录或用户不存在错误，直接重定向到首页登录，不显示错误信息
            if (
              result.message === "未登录" ||
              result.message === "用户不存在"
            ) {
              localStorage.removeItem("zhige_user");
              localStorage.removeItem("zhige_token");
              document.cookie = "zhige_token=; path=/; max-age=0;";
              window.location.href = "/?auth=login";
              return;
            }
            // 其他错误显示错误信息
            setError(result.message || "获取数据失败");
            // 即使获取数据失败，也显示默认统计数据
            setDashboardData((prev) => ({
              ...prev,
              stats: defaultStats,
            }));
          }
        } catch (error) {
          console.error("API调用失败:", error);
          setError("API调用失败");
          // 即使获取数据失败，也显示默认统计数据
          setDashboardData((prev) => ({
            ...prev,
            stats: defaultStats,
          }));
        }

        // 获取用户信息
        try {
          const userResult = await fetch("/api/user/profile", {
            credentials: "include",
          });
          if (userResult.ok) {
            try {
              const userData = await userResult.json();
              setUserInfo(userData);
            } catch (jsonErr) {
              console.error("解析用户信息失败:", jsonErr);
            }
          } else {
            // 直接显示错误状态，不解析响应体
            console.error(
              "获取用户信息失败:",
              userResult.status,
              userResult.statusText,
            );
          }
        } catch (err) {
          console.error("获取用户信息失败:", err);
        }
      } catch (err) {
        setError("网络错误，请稍后重试");
        console.error("获取仪表盘数据失败:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // 搜索功能
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const searchInput = e.target as HTMLFormElement;
    const searchTerm = searchInput.querySelector("input")?.value;
    if (searchTerm) {
      // 实现搜索逻辑
      console.log("搜索:", searchTerm);
      // 跳转到搜索结果页面
      window.location.href = `/search?q=${encodeURIComponent(searchTerm)}`;
    }
  };

  // 刷新功能
  const handleRefresh = () => {
    // 重新获取数据
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const dashboardResult = await fetch("/api/dashboard/stats", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        const result = await dashboardResult.json();
        if (result.success && result.data) {
          setDashboardData(result.data);
        }
      } catch (err) {
        console.error("刷新数据失败:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  };

  // 过滤功能
  const handleFilterToggle = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const applyFilters = async () => {
    // 应用过滤条件，重新获取数据
    setIsLoading(true);
    try {
      // 这里可以根据过滤条件调用不同的API
      const dashboardResult = await fetch("/api/dashboard/stats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(filters),
        credentials: "include",
      });

      const result = await dashboardResult.json();
      if (result.success && result.data) {
        setDashboardData(result.data);
      }
    } catch (err) {
      console.error("应用过滤条件失败:", err);
    } finally {
      setIsLoading(false);
      setIsFilterOpen(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      resourceType: "all",
      dateRange: "all",
    });
    // 重置后自动应用
    applyFilters();
  };

  // 实时更新数据
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDate(new Date());
      // 重新获取数据，带上当前过滤条件
      const fetchData = async () => {
        try {
          const dashboardResult = await fetch("/api/dashboard/stats", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(filters),
            credentials: "include",
          });

          const result = await dashboardResult.json();
          if (result.success && result.data) {
            setDashboardData(result.data);
          }
        } catch (err) {
          console.error("刷新数据失败:", err);
        }
      };
      fetchData();
    }, 60000); // 每分钟更新一次
    return () => clearInterval(interval);
  }, [filters.resourceType, filters.dateRange]);

  // 图标映射
  const iconMap: Record<string, React.ElementType> = {
    Wallet,
    DownloadCloud,
    Target,
    Eye,
    Heart,
    Coins,
  };

  // 默认统计数据
  const defaultStats: Stat[] = [
    {
      label: "可用积分余额",
      value: 0,
      change: "0%",
      icon: "Wallet",
      color: "bg-indigo-500",
      bgColor: "bg-indigo-50",
      trend: "up",
      source: "个人钱包余额",
      link: "/dashboard/wallet",
    },
    {
      label: "资源总下载量",
      value: 0,
      change: "0%",
      icon: "DownloadCloud",
      color: "bg-blue-500",
      bgColor: "bg-blue-50",
      trend: "up",
      source: "所有资源的下载次数",
      link: "/dashboard/content",
    },
    {
      label: "悬赏中标次数",
      value: 0,
      change: "0 单",
      icon: "Target",
      color: "bg-rose-500",
      bgColor: "bg-rose-50",
      trend: "up",
      source: "成功中标的悬赏任务",
      link: "/dashboard/bounty",
    },
    {
      label: "总访问量",
      value: 0,
      change: "0%",
      icon: "Eye",
      color: "bg-purple-500",
      bgColor: "bg-purple-50",
      trend: "up",
      source: "个人主页与资源页面访问数据",
      link: "/community",
    },
    {
      label: "获得点赞",
      value: 0,
      change: "0%",
      icon: "Heart",
      color: "bg-pink-500",
      bgColor: "bg-pink-50",
      trend: "up",
      source: "所有资源的点赞数总和",
      link: "/dashboard/content",
    },
    {
      label: "累计收益",
      value: 0,
      change: "0%",
      icon: "Coins",
      color: "bg-emerald-500",
      bgColor: "bg-emerald-50",
      trend: "up",
      source: "资源销售与悬赏收入",
      link: "/dashboard/wallet",
    },
  ];

  // 格式化日期
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
  };

  // 预计算的柱状图位置
  const barPositions = [3.34, 17.62, 31.9, 46.18, 60.46, 74.74, 89.02];

  // 预计算的颜色数组
  const chartColors = [
    "#3b82f6",
    "#ef4444",
    "#10b981",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#10b981",
  ];

  // 在登录状态检查完成之前不显示任何内容
  if (isCheckingLogin) {
    return null;
  }

  return (
    <div className="min-h-screen">
      {/* 主要内容 */}
      <main className="container mx-auto px-4 py-4">
        {/* 页面标题 */}
        <div className="mb-4 flex flex-col gap-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-lg font-bold text-indigo-800 dark:text-indigo-300">
                数据概览
              </h1>
              <p className="mt-0.5 text-[10px] text-indigo-600 dark:text-indigo-400">
                查看您的个人数据表现与收益走势，发现增长机会
              </p>
            </div>
            <div className="relative flex items-center gap-2">
              <div className="flex items-center gap-1 text-[10px] text-indigo-600 dark:text-indigo-400">
                <Calendar
                  size={10}
                  className="text-indigo-500 dark:text-indigo-400"
                />
                {formatDate(currentDate)}
              </div>
              <button
                onClick={handleFilterToggle}
                className="rounded-md bg-indigo-100 p-1 transition-colors hover:bg-indigo-200 dark:bg-indigo-900/30 dark:hover:bg-indigo-800"
                title="筛选数据"
              >
                <Filter
                  size={12}
                  className="text-indigo-700 dark:text-indigo-400"
                />
              </button>

              {/* 过滤面板 */}
              {isFilterOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-lg border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <h4 className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                    数据过滤
                  </h4>

                  {/* 资源类型过滤 */}
                  <div className="mb-3">
                    <label className="mb-1.5 block text-[10px] text-slate-600 dark:text-slate-400">
                      资源类型
                    </label>
                    <select
                      value={filters.resourceType}
                      onChange={(e) =>
                        handleFilterChange("resourceType", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="all">全部类型</option>
                      <option value="document">文档</option>
                      <option value="video">视频</option>
                      <option value="code">代码</option>
                      <option value="image">图片</option>
                      <option value="audio">音频</option>
                    </select>
                  </div>

                  {/* 日期范围过滤 */}
                  <div className="mb-3">
                    <label className="mb-1.5 block text-[10px] text-slate-600 dark:text-slate-400">
                      日期范围
                    </label>
                    <select
                      value={filters.dateRange}
                      onChange={(e) =>
                        handleFilterChange("dateRange", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="all">全部时间</option>
                      <option value="today">今天</option>
                      <option value="week">本周</option>
                      <option value="month">本月</option>
                      <option value="year">本年</option>
                    </select>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2">
                    <button
                      onClick={applyFilters}
                      className="flex-1 rounded-lg bg-indigo-500 px-3 py-1.5 text-xs text-white transition-colors hover:bg-indigo-600"
                    >
                      应用
                    </button>
                    <button
                      onClick={resetFilters}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      重置
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 时间范围选择 */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg border border-indigo-200 bg-white p-0.5 shadow-sm">
              {(["week", "month", "year"] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-all duration-200 ${timeRange === range ? "bg-indigo-500 text-white shadow-md" : "text-indigo-700 hover:bg-indigo-50"}`}
                >
                  {range === "week"
                    ? "本周"
                    : range === "month"
                      ? "本月"
                      : "全年"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 创作者升级提示 - 仅普通用户显示 */}
        <CreatorUpgradeSection />

        {/* 统计卡片 - 精致版 */}
        <div className="mb-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {isLoading
            ? Array(6)
                .fill(0)
                .map((_, index) => (
                  <div
                    key={index}
                    className="min-h-[60px] animate-pulse rounded-md border border-indigo-100 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex flex-1 flex-col">
                      <div className="mb-1 flex items-center gap-1">
                        <div className="h-5 w-5 flex-shrink-0 rounded-md bg-indigo-100 dark:bg-indigo-900/30"></div>
                        <div className="h-2 w-3/4 flex-1 rounded bg-indigo-100 dark:bg-indigo-800"></div>
                      </div>
                      <div className="mb-0.5 h-3 w-1/2 flex-shrink-0 rounded bg-indigo-200 dark:bg-indigo-700"></div>
                      <div className="h-1.5 w-1/3 flex-shrink-0 rounded bg-indigo-100 dark:bg-indigo-800"></div>
                    </div>
                  </div>
                ))
            : (dashboardData.stats.length > 0
                ? dashboardData.stats
                : defaultStats
              ).map((stat) => {
                const Icon =
                  iconMap[stat.icon as keyof typeof iconMap] || Wallet;
                const formattedValue =
                  typeof stat.value === "number"
                    ? stat.value.toLocaleString()
                    : stat.value;
                return (
                  <Link
                    key={stat.label}
                    href={stat.link}
                    className="group relative flex h-full min-h-[60px] flex-col overflow-hidden rounded-md border border-indigo-100 bg-white p-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex flex-1 flex-col">
                      <div className="mb-1 flex items-center gap-1.5">
                        <div
                          className={`flex h-5 w-5 items-center justify-center rounded-md ${stat.bgColor} flex-shrink-0 shadow-sm`}
                        >
                          <Icon
                            size={12}
                            className={stat.color.replace("bg-", "text-")}
                          />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                            {stat.label}
                          </p>
                        </div>
                      </div>
                      <div className="mb-1 flex items-baseline gap-2">
                        <p className="flex-shrink-0 text-lg font-bold text-indigo-800 dark:text-indigo-200">
                          {formattedValue}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-emerald-600">
                        <TrendingUp
                          size={12}
                          className="flex-shrink-0 text-emerald-500"
                        />
                        <span className="flex-shrink-0 font-medium">
                          {stat.change}
                        </span>
                      </div>
                    </div>
                    {/* 装饰性背景 */}
                    <div
                      className="absolute -bottom-4 -right-4 h-12 w-12 rounded-full opacity-5"
                      style={{ backgroundColor: stat.color.replace("bg-", "") }}
                    />
                  </Link>
                );
              })}
        </div>

        {/* 智能待办和待办任务 */}
        <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* 智能待办 */}
          <div className="rounded-lg border border-indigo-100 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-indigo-800 dark:text-indigo-300">
                <Zap size={16} className="text-indigo-500" /> 智能待办
              </h3>
              <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                {dashboardData.smartTasks?.filter(
                  (task) => task.priority === "high",
                ).length || 0}{" "}
                项急需处理
              </span>
            </div>
            <div className="space-y-2.5">
              {isLoading ? (
                Array(2)
                  .fill(0)
                  .map((_, index) => (
                    <div
                      key={index}
                      className="flex animate-pulse items-start gap-2.5 rounded-lg border border-indigo-100 p-3"
                    >
                      <div className="h-5 w-5 flex-shrink-0 rounded-full bg-indigo-100"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-2/3 rounded bg-indigo-100"></div>
                        <div className="h-2 w-3/4 rounded bg-indigo-100"></div>
                        <div className="h-6 w-1/3 rounded bg-indigo-100"></div>
                      </div>
                    </div>
                  ))
              ) : dashboardData.smartTasks?.length > 0 ? (
                dashboardData.smartTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-start gap-2.5 rounded-lg border ${task.priority === "high" ? "border-indigo-200 bg-indigo-50" : "border-indigo-100 bg-indigo-50/50"} p-3 transition-colors hover:bg-indigo-100/50`}
                  >
                    {task.type === "bounty" ? (
                      <AlertCircle
                        size={16}
                        className="mt-0.5 shrink-0 text-indigo-500"
                      />
                    ) : (
                      <MessageSquare
                        size={16}
                        className="mt-0.5 shrink-0 text-indigo-500"
                      />
                    )}
                    <div className="flex-1">
                      <p className="mb-1 text-xs font-bold text-slate-800 dark:text-slate-200">
                        {task.title}
                      </p>
                      <p className="mb-2 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        {task.description}
                      </p>
                      <Link
                        href={task.link}
                        className={`inline-flex items-center gap-1 rounded-lg ${task.priority === "high" ? "bg-indigo-500 text-white" : "border border-indigo-200 bg-white text-indigo-600"} px-3 py-1.5 text-[10px] font-bold transition-colors ${task.priority === "high" ? "hover:bg-indigo-600" : "hover:border-indigo-400"}`}
                      >
                        {task.action} <ChevronRight size={12} />
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center">
                  <p className="text-xs text-indigo-600 dark:text-indigo-400">
                    暂无智能待办
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 待办任务 */}
          <div className="rounded-lg border border-indigo-100 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-indigo-800 dark:text-indigo-300">
                  待办任务
                </h3>
                <p className="text-xs text-indigo-600 dark:text-indigo-400">
                  完成任务获得积分奖励
                </p>
              </div>
              <Link
                href="/dashboard/tasks"
                className="flex items-center gap-1 text-xs text-indigo-600 transition-colors hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                查看全部 <ArrowUpRight size={12} />
              </Link>
            </div>

            <div className="space-y-3">
              {isLoading ? (
                Array(3)
                  .fill(0)
                  .map((_, index) => (
                    <div
                      key={index}
                      className="animate-pulse space-y-1.5 rounded-lg border border-indigo-100 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="h-3.5 w-3.5 rounded-full bg-indigo-100"></div>
                          <div className="h-3.5 w-2/3 rounded bg-indigo-100"></div>
                        </div>
                        <div className="h-5 rounded-full bg-indigo-100 px-2 py-1"></div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="h-2.5 w-1/3 rounded bg-indigo-100"></div>
                        <div className="h-2.5 w-1/6 rounded bg-indigo-100"></div>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100">
                        <div
                          className="h-full rounded-full bg-indigo-200"
                          style={{ width: "60%" }}
                        ></div>
                      </div>
                    </div>
                  ))
              ) : dashboardData.tasks.length > 0 ? (
                dashboardData.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="space-y-1.5 rounded-lg border border-indigo-100 p-3 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        {task.status === "completed" ? (
                          <CheckCircle2
                            size={16}
                            className="text-emerald-500"
                          />
                        ) : task.status === "in_progress" ? (
                          <Clock size={16} className="text-indigo-500" />
                        ) : (
                          <AlertCircle size={16} className="text-indigo-400" />
                        )}
                        <span
                          className={`text-xs font-medium ${task.status === "completed" ? "text-indigo-500 line-through" : "text-indigo-800 dark:text-indigo-200"}`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <span className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                        {task.points} 积分
                      </span>
                    </div>
                    <div className="mb-1 flex items-center justify-between text-[10px] text-indigo-600 dark:text-indigo-400">
                      <span>截止日期: {task.deadline}</span>
                      <span>{task.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-900/30">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${task.status === "completed" ? "bg-emerald-500" : task.status === "in_progress" ? "bg-indigo-500" : "bg-indigo-300"}`}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center">
                  <p className="text-xs text-indigo-600 dark:text-indigo-400">
                    暂无待办任务
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 趋势与排行榜 */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* 左侧：双核趋势图 */}
          <div className="flex flex-col rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-indigo-800">
                  流量与变现转化率
                </h3>
                <p className="mt-0.5 text-sm text-indigo-600">
                  最近 7 天的访问量与积分收益对比
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium">
                <span className="flex items-center gap-1.5 text-indigo-600">
                  <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                  访问量
                </span>
                <span className="flex items-center gap-1.5 text-indigo-600">
                  <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                  收益(PT)
                </span>
              </div>
            </div>
            <div className="relative flex min-h-[240px] flex-1 items-end justify-between gap-2 overflow-hidden rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
              {/* 纯 CSS 模拟图表效果 */}
              {[40, 60, 45, 80, 55, 90, 75].map((h, i) => {
                const barHeight = h;
                const lineHeight = h + 10;
                const colors = [
                  "#3b82f6",
                  "#8b5cf6",
                  "#10b981",
                  "#6366f1",
                  "#ec4899",
                  "#14b8a6",
                  "#8b5cf6",
                ];
                const barColor = colors[i % colors.length];
                return (
                  <div
                    key={i}
                    className="group relative flex h-full flex-1 items-end justify-center"
                  >
                    {/* 收益柱子 */}
                    <div
                      className="w-1/2 max-w-[24px] rounded-t-md transition-all duration-500 ease-out group-hover:scale-y-105"
                      style={{
                        height: `${barHeight}%`,
                        backgroundColor: `${barColor}20`,
                        boxShadow: `0 4px 12px ${barColor}33`,
                        transition: "all 0.3s ease",
                      }}
                    ></div>
                    {/* 流量折线点 */}
                    <div
                      className="absolute z-10 h-3 w-3 rounded-full shadow-lg transition-all duration-300 group-hover:scale-125"
                      style={{
                        bottom: `${lineHeight}%`,
                        backgroundColor: "#6366f1",
                        boxShadow: "0 0 12px rgba(99, 102, 241, 0.8)",
                        transition: "all 0.3s ease",
                      }}
                    ></div>
                  </div>
                );
              })}
              {/* 折线连接线 */}
              <svg
                className="z-5 absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
              >
                <polyline
                  points="7.14,60 21.43,40 35.71,55 50,20 64.29,45 78.57,10 92.86,25"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center bg-white/60 opacity-0 backdrop-blur-sm transition-opacity hover:opacity-100">
                <span className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-lg">
                  此处预留给 Recharts 真实图表组件
                </span>
              </div>
            </div>
          </div>

          {/* 右侧：Top 5 知识提款机 */}
          <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-indigo-800">
                  高收益知识提款机
                </h3>
                <p className="mt-0.5 text-sm text-indigo-600">
                  累计为您赚取积分最多的单品
                </p>
              </div>
              <Award size={18} className="text-indigo-500" />
            </div>
            <div className="space-y-4">
              {isLoading ? (
                Array(5)
                  .fill(0)
                  .map((_, index) => (
                    <div
                      key={index}
                      className="flex animate-pulse items-center justify-between rounded-xl border border-transparent p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-6 w-6 rounded-md bg-indigo-100"></div>
                        <div className="h-4 w-3/4 rounded bg-indigo-100"></div>
                      </div>
                      <div className="h-4 w-1/4 rounded bg-indigo-100"></div>
                    </div>
                  ))
              ) : dashboardData.topEarningItems.length > 0 ? (
                dashboardData.topEarningItems.map((item) => (
                  <Link
                    href={item.type === "bounty" ? "/bounty/2" : "/market/1"}
                    key={item.rank}
                    className="group flex cursor-pointer items-center justify-between rounded-xl border border-transparent p-3 transition-all hover:border-indigo-100 hover:bg-indigo-50"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-black ${item.rank === 1 ? "bg-indigo-100 text-indigo-700" : item.rank === 2 ? "bg-indigo-50 text-indigo-600" : item.rank === 3 ? "bg-purple-100 text-purple-700" : "bg-indigo-50 text-indigo-400"}`}
                      >
                        {item.rank}
                      </span>
                      <p className="truncate text-sm font-bold text-indigo-800 transition-colors group-hover:text-indigo-600">
                        {item.title}
                      </p>
                    </div>
                    <span className="ml-4 flex shrink-0 items-center gap-1 text-xs font-black text-indigo-800">
                      {item.pts}{" "}
                      <span className="text-[10px] font-bold text-indigo-400">
                        积分(PT)
                      </span>
                    </span>
                  </Link>
                ))
              ) : (
                <div className="py-8 text-center">
                  <p className="text-sm text-indigo-600">暂无数据</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 图表区域 - 精致版 */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* 访问量趋势 */}
          <div className="rounded-xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-indigo-800">
                  访问量趋势
                </h3>
                <p className="text-sm text-indigo-600">
                  个人主页与资源的访问数据
                </p>
              </div>
              <Link
                href="/dashboard/analytics"
                className="flex items-center gap-1 text-sm text-indigo-600 transition-colors hover:text-indigo-800"
              >
                查看详情 <ArrowUpRight size={14} />
              </Link>
            </div>

            {/* 图表 */}
            <div className="h-64 w-full">
              <div className="relative h-full w-full">
                {isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="animate-pulse">
                      <div className="mx-auto mb-2 h-4 w-1/2 rounded bg-indigo-100"></div>
                      <div className="mx-auto h-4 w-1/3 rounded bg-indigo-100"></div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* 网格线 */}
                    {[0, 25, 50, 75, 100].map((y) => (
                      <div
                        key={y}
                        className="absolute left-0 right-0 h-px bg-slate-100"
                        style={{ top: `${y}%` }}
                      />
                    ))}
                    {dashboardData.chartData.categories.map(
                      (category, index) => (
                        <div
                          key={category}
                          className="w-1/7 absolute bottom-0 h-px bg-slate-100"
                          style={{ left: `${index * 14.28}%` }}
                        />
                      ),
                    )}

                    {/* 柱状图 */}
                    {dashboardData.chartData.visits.map((value, index) => {
                      const maxValue = Math.max(
                        ...dashboardData.chartData.visits,
                      );
                      const height =
                        Math.round((value / maxValue) * 100 * 100) / 100;
                      const colors = [
                        "#3b82f6",
                        "#8b5cf6",
                        "#10b981",
                        "#6366f1",
                        "#ec4899",
                        "#14b8a6",
                        "#8b5cf6",
                      ];
                      const color = colors[index % colors.length];
                      const barPositions = [
                        3.34, 17.62, 31.9, 46.18, 60.46, 74.74, 89.02,
                      ];
                      const left = barPositions[index];
                      const delay = Math.round(index * 0.1 * 10) / 10;
                      return (
                        <div
                          key={index}
                          className="animate-fadeIn absolute bottom-0 w-6 rounded-t-md transition-all duration-300 ease-out hover:scale-105 hover:shadow-lg"
                          style={{
                            left: `${left}%`,
                            height: `${height}%`,
                            backgroundColor: color,
                            animationDelay: `${delay}s`,
                            boxShadow: `0 4px 12px ${color}33`,
                          }}
                        >
                          {/* 数据标签 */}
                          <div className="absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-white px-2 py-1 text-xs font-medium text-slate-700 shadow-sm transition-opacity duration-300">
                            {value}
                          </div>
                          {/* 悬停提示 */}
                          <div className="absolute -top-16 left-1/2 -translate-x-1/2 rounded bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition-opacity duration-300 hover:opacity-100">
                            <div>
                              {dashboardData.chartData.categories[index]}
                            </div>
                            <div className="mt-1 text-indigo-300">
                              {value} 访问
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* X轴标签 */}
                    {dashboardData.chartData.categories.map(
                      (category, index) => (
                        <div
                          key={category}
                          className="absolute bottom-[-20px] text-xs text-indigo-500"
                          style={{
                            left: `${index * 14.28 + 7.14}%`,
                            transform: "translateX(-50%)",
                          }}
                        >
                          {category}
                        </div>
                      ),
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 收益走势 */}
          <div className="rounded-xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-indigo-800">收益走势</h3>
                <p className="text-sm text-indigo-600">
                  资源销售与悬赏收入统计
                </p>
              </div>
              <Link
                href="/dashboard/wallet"
                className="flex items-center gap-1 text-sm text-indigo-600 transition-colors hover:text-indigo-800"
              >
                查看详情 <ArrowUpRight size={14} />
              </Link>
            </div>

            {/* 图表 */}
            <div className="h-64 w-full">
              <div className="relative h-full w-full">
                {isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="animate-pulse">
                      <div className="mx-auto mb-2 h-4 w-1/2 rounded bg-indigo-100"></div>
                      <div className="mx-auto h-4 w-1/3 rounded bg-indigo-100"></div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* 网格线 */}
                    {[0, 25, 50, 75, 100].map((y) => (
                      <div
                        key={y}
                        className="absolute left-0 right-0 h-px bg-slate-100"
                        style={{ top: `${y}%` }}
                      />
                    ))}
                    {dashboardData.chartData.categories.map(
                      (category, index) => (
                        <div
                          key={category}
                          className="w-1/7 absolute bottom-0 h-px bg-slate-100"
                          style={{ left: `${index * 14.28}%` }}
                        />
                      ),
                    )}

                    {/* 折线图 */}
                    <svg
                      className="absolute inset-0 h-full w-full"
                      viewBox="0 0 400 200"
                    >
                      <defs>
                        <linearGradient
                          id="revenueGradient"
                          x1="0%"
                          y1="0%"
                          x2="0%"
                          y2="100%"
                        >
                          <stop
                            offset="0%"
                            stopColor="#6366f1"
                            stopOpacity="0.3"
                          />
                          <stop
                            offset="100%"
                            stopColor="#6366f1"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>
                      <path
                        d={dashboardData.chartData.revenue
                          .map((value, index) => {
                            const x =
                              (index /
                                (dashboardData.chartData.revenue.length - 1)) *
                              400;
                            const y =
                              200 -
                              (value /
                                Math.max(...dashboardData.chartData.revenue)) *
                                200;
                            return `${index === 0 ? "M" : "L"} ${x} ${y}`;
                          })
                          .join(" ")}
                        fill="url(#revenueGradient)"
                        stroke="#6366f1"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={dashboardData.chartData.revenue
                          .map((value, index) => {
                            const x =
                              (index /
                                (dashboardData.chartData.revenue.length - 1)) *
                              400;
                            const y =
                              200 -
                              (value /
                                Math.max(...dashboardData.chartData.revenue)) *
                                200;
                            return `${index === 0 ? "M" : "L"} ${x} ${y}`;
                          })
                          .join(" ")}
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* 数据点和标签 */}
                      {dashboardData.chartData.revenue.map((value, index) => {
                        const x =
                          (index /
                            (dashboardData.chartData.revenue.length - 1)) *
                          400;
                        const maxRevenue = Math.max(
                          ...dashboardData.chartData.revenue,
                        );
                        const y =
                          maxRevenue > 0
                            ? 200 - (value / maxRevenue) * 200
                            : 200; // 如果所有值都是0，显示在图表底部
                        return (
                          <g key={index}>
                            {/* 数据点 */}
                            <circle
                              cx={x}
                              cy={y}
                              r="4"
                              fill="#6366f1"
                              stroke="white"
                              strokeWidth="2"
                              className="hover:r-6 transition-all duration-300 hover:fill-indigo-700"
                            />
                            {/* 数据标签 */}
                            <text
                              x={x}
                              y={y - 10}
                              textAnchor="middle"
                              className="fill-slate-700 text-xs font-medium text-slate-700"
                            >
                              {value}
                            </text>
                            {/* 悬停提示 */}
                            <circle
                              cx={x}
                              cy={y}
                              r="15"
                              fill="transparent"
                              className="cursor-pointer transition-all duration-300 hover:fill-indigo-100"
                            />
                            <title>
                              {dashboardData.chartData.categories[index]}:{" "}
                              {value} 积分
                            </title>
                          </g>
                        );
                      })}
                    </svg>

                    {/* X轴标签 */}
                    {dashboardData.chartData.categories.map(
                      (category, index) => (
                        <div
                          key={category}
                          className="absolute bottom-[-20px] text-xs text-indigo-500"
                          style={{
                            left: `${index * 14.28 + 7.14}%`,
                            transform: "translateX(-50%)",
                          }}
                        >
                          {category}
                        </div>
                      ),
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 资源分布与实时收益动态 */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* 资源分布 */}
          <div className="rounded-xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-indigo-800">资源分布</h3>
                <p className="text-sm text-indigo-600">各类资源占比统计</p>
              </div>
              <Link
                href="/dashboard/resources"
                className="flex items-center gap-1 text-sm text-indigo-600 transition-colors hover:text-indigo-800"
              >
                查看详情 <ArrowUpRight size={14} />
              </Link>
            </div>

            {/* 饼图 */}
            <div className="flex h-64 flex-col items-center justify-center">
              {isLoading ? (
                <div className="animate-pulse">
                  <div className="h-48 w-48 rounded-full bg-indigo-50"></div>
                  <div className="mt-6 grid w-full grid-cols-2 gap-3">
                    {Array(4)
                      .fill(0)
                      .map((_, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-2"
                        >
                          <div className="h-4 w-4 rounded-full bg-indigo-100"></div>
                          <div className="flex flex-1 items-center justify-between">
                            <div className="h-4 w-1/2 rounded bg-indigo-100"></div>
                            <div className="h-4 w-1/6 rounded bg-indigo-100"></div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ) : dashboardData.resourceStats.length > 0 ? (
                <>
                  {/* 现代风格饼图 */}
                  <div className="relative mb-8 h-48 w-48">
                    <svg className="h-full w-full" viewBox="0 0 100 100">
                      {dashboardData.resourceStats.map((item, index) => {
                        const startAngle =
                          (dashboardData.resourceStats
                            .slice(0, index)
                            .reduce((sum, s) => sum + s.value, 0) /
                            100) *
                          360;
                        const endAngle = startAngle + (item.value / 100) * 360;
                        const colors = [
                          "#3b82f6",
                          "#8b5cf6",
                          "#10b981",
                          "#6366f1",
                        ];
                        const color = colors[index % colors.length];

                        // 计算路径
                        const startRad = ((startAngle - 90) * Math.PI) / 180;
                        const endRad = ((endAngle - 90) * Math.PI) / 180;
                        const startX = 50 + 40 * Math.cos(startRad);
                        const startY = 50 + 40 * Math.sin(startRad);
                        const endX = 50 + 40 * Math.cos(endRad);
                        const endY = 50 + 40 * Math.sin(endRad);
                        const largeArcFlag =
                          endAngle - startAngle > 180 ? 1 : 0;

                        return (
                          <path
                            key={`${item.name}-${index}`}
                            d={`M 50 50 L ${startX} ${startY} A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY} Z`}
                            fill={color}
                            className="transition-all duration-300 ease-out hover:scale-105 hover:opacity-80 hover:brightness-110 hover:filter"
                          />
                        );
                      })}
                      {/* 中心圆 */}
                      <circle
                        cx="50"
                        cy="50"
                        r="25"
                        fill="white"
                        stroke="#f1f5f9"
                        strokeWidth="2"
                        className="transition-all duration-300 hover:stroke-indigo-200"
                      />
                      {/* 中心文字 */}
                      <text
                        x="50"
                        y="48"
                        textAnchor="middle"
                        className="text-2xl font-bold text-slate-900 transition-all duration-300 hover:text-indigo-600"
                      >
                        {dashboardData.resourceStats.length > 0
                          ? dashboardData.resourceStats.reduce(
                              (sum, item) => sum + item.value,
                              0,
                            )
                          : 0}
                      </text>
                      <text
                        x="50"
                        y="60"
                        textAnchor="middle"
                        className="text-xs text-slate-500 transition-all duration-300 hover:text-indigo-500"
                      >
                        总资源
                      </text>
                    </svg>
                  </div>

                  {/* 图例 */}
                  <div className="grid w-full grid-cols-2 gap-4">
                    {dashboardData.resourceStats.map((item, index) => {
                      const colors = [
                        "#3b82f6",
                        "#8b5cf6",
                        "#10b981",
                        "#6366f1",
                      ];
                      const color = colors[index % colors.length];
                      return (
                        <div
                          key={`${item.name}-${index}`}
                          className="group flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-all duration-200 hover:bg-indigo-50"
                        >
                          <div
                            className="h-4 w-4 rounded-full transition-all duration-300 group-hover:scale-110 group-hover:shadow-md"
                            style={{ backgroundColor: color }}
                          />
                          <div className="flex items-center gap-2">
                            <span className="group-hover:rotate-5 text-lg transition-all duration-300 group-hover:scale-110">
                              {item.icon}
                            </span>
                            <span className="text-sm font-medium text-slate-700 transition-all duration-300 group-hover:font-bold group-hover:text-indigo-600">
                              {item.name}
                            </span>
                          </div>
                          <span className="ml-auto text-sm font-bold text-slate-900 transition-all duration-300 group-hover:scale-105 group-hover:text-indigo-600">
                            {item.value}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="py-8 text-center">
                  <div className="mx-auto mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-indigo-50">
                    <span className="text-4xl">📁</span>
                  </div>
                  <p className="text-sm text-indigo-600">暂无资源数据</p>
                </div>
              )}
            </div>
          </div>

          {/* 实时收益动态 */}
          <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-indigo-800">
                <Clock size={18} className="text-indigo-500" /> 实时收益动态
              </h3>
              <Link
                href="/dashboard/wallet"
                className="flex items-center gap-1 text-sm text-indigo-600 transition-colors hover:text-indigo-800"
              >
                查看流水明细 <ChevronRight size={14} />
              </Link>
            </div>
            <div className="space-y-4">
              {isLoading ? (
                Array(4)
                  .fill(0)
                  .map((_, index) => (
                    <div
                      key={index}
                      className="flex animate-pulse items-center justify-between p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-indigo-100"></div>
                        <div className="space-y-2">
                          <div className="h-4 w-3/4 rounded bg-indigo-100"></div>
                          <div className="h-3 w-1/2 rounded bg-indigo-100"></div>
                        </div>
                      </div>
                      <div className="h-4 w-1/4 rounded bg-indigo-100"></div>
                    </div>
                  ))
              ) : dashboardData.recentActivities.length > 0 ? (
                dashboardData.recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="group flex items-center justify-between rounded-lg p-3 transition-colors hover:bg-indigo-50"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={activity.avatar}
                        alt={activity.user}
                        className="h-8 w-8 rounded-full border border-indigo-200 object-cover"
                      />
                      <div>
                        <p className="text-xs font-medium text-indigo-600">
                          <span className="font-bold text-indigo-800">
                            {activity.user}
                          </span>
                          {activity.title}
                        </p>
                        <p className="text-[10px] font-bold text-indigo-400">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={activity.link}
                      className="flex items-center gap-1 text-xs font-bold text-indigo-600 transition-colors hover:text-indigo-800"
                    >
                      {activity.action} <ChevronRight size={12} />
                    </Link>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center">
                  <p className="text-sm text-indigo-600">暂无动态数据</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
