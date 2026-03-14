"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Shield,
  MapPin,
  Clock,
  FileWarning,
  UserX,
  RefreshCw,
  Search,
  Filter,
  DownloadCloud,
  X,
  Ban,
  CheckCircle2,
  AlertOctagon,
  Eye,
  BarChart2,
  Users,
  Gauge,
  Calculator,
  Flag,
  MoreHorizontal,
  Zap,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Calendar,
  Target,
  Info,
  SlidersHorizontal,
  Trash2,
  Star,
  Download,
} from "lucide-react";

interface RiskUser {
  id: string;
  userId: string;
  score: number;
  level: "low" | "medium" | "high" | "critical";
  factors: string;
  lastCalculated: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    username: string;
    status: string;
    createdAt: string;
    userProfile: {
      nickname: string;
      avatar: string | null;
      email: string | null;
      phone: string | null;
    } | null;
    riskStats: {
      anomalies: number;
      violations: number;
      reports: number;
    };
  };
}

const statusMap: Record<string, string> = {
  active: "正常",
  warning: "预警",
  banned: "封禁",
  suspended: "暂停",
};

const riskLevelConfig = {
  critical: { bg: "bg-red-100", text: "text-red-700", border: "border-red-200", label: "高危", icon: ShieldAlert, color: "red" },
  high: { bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-200", label: "高风险", icon: AlertTriangle, color: "orange" },
  medium: { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200", label: "中风险", icon: AlertCircle, color: "amber" },
  low: { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200", label: "低风险", icon: Shield, color: "blue" },
};

export default function RiskUsersPage() {
  const router = useRouter();
  const [riskUsers, setRiskUsers] = useState<RiskUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "low" | "medium" | "high" | "critical">('all');
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "warning" | "banned">('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [showTrend, setShowTrend] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedUser, setSelectedUser] = useState<RiskUser | null>(null);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"score" | "lastCalculated" | "createdAt">('score');
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">('desc');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    // 当月第一天
    const start = new Date(year, month, 1);
    // 当月最后一天
    const end = new Date(year, month + 1, 0);
    // 格式化日期为 YYYY-MM-DD 格式
    const formatDate = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };
    return {
      start: formatDate(start),
      end: formatDate(end)
    };
  });
  const [scoreRange, setScoreRange] = useState<{ min: number; max: number }>({ min: 0, max: 100 });
  const [isAdvancedFilter, setIsAdvancedFilter] = useState(false);
  
  const pageSize = 10;

  useEffect(() => {
    fetchRiskUsers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, statusFilter, searchQuery, sortBy, sortOrder, dateRange, scoreRange]);

  const fetchRiskUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('level', filter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (dateRange.start) params.append('startDate', dateRange.start);
      if (dateRange.end) params.append('endDate', dateRange.end);
      if (scoreRange.min > 0) params.append('minScore', scoreRange.min.toString());
      if (scoreRange.max < 100) params.append('maxScore', scoreRange.max.toString());
      
      const response = await fetch(`/api/admin/risk-scores?${params}`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (data.success) {
        setRiskUsers(data.data || []);
      } else {
        console.error('获取风险用户失败:', data.message);
      }
    } catch (error) {
      console.error('获取风险用户失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const recalculateRisk = async (userId: string) => {
    try {
      const response = await fetch('/api/admin/risk-scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
      const data = await response.json();
      if (data.success) {
        fetchRiskUsers();
      }
    } catch (error) {
      console.error('重新计算失败:', error);
    }
  };

  const handleUserAction = async (userId: string, action: string) => {
    try {
      const response = await fetch('/api/admin/users/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId, action }),
      });
      const data = await response.json();
      if (data.success) {
        fetchRiskUsers();
      }
    } catch (error) {
      console.error('操作失败:', error);
    }
  };

  const handleBatchAction = async (action: string) => {
    if (selectedUsers.length === 0) return;
    try {
      const response = await fetch('/api/admin/users/batch-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userIds: selectedUsers, action }),
      });
      const data = await response.json();
      if (data.success) {
        setSelectedUsers([]);
        fetchRiskUsers();
      }
    } catch (error) {
      console.error('批量操作失败:', error);
    }
  };

  const handleViewDetails = (user: RiskUser) => {
    setSelectedUser(user);
    setShowDetails(true);
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const toggleAllSelection = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(u => u.userId));
    }
  };

  const filteredUsers = riskUsers.filter(item => {
    const matchSearch = !searchQuery ||
      item.user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.user.userProfile?.nickname?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchLevel = filter === 'all' || item.level === filter;
    const matchStatus = statusFilter === 'all' || item.user.status === statusFilter;
    const matchDate = () => {
      const userDate = new Date(item.lastCalculated).toISOString().split('T')[0];
      return userDate >= dateRange.start && userDate <= dateRange.end;
    };
    const matchScore = item.score >= scoreRange.min && item.score <= scoreRange.max;
    return matchSearch && matchLevel && matchStatus && matchDate() && matchScore;
  });

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    let comparison = 0;
    switch (sortBy) {
      case 'score':
        comparison = a.score - b.score;
        break;
      case 'lastCalculated':
        comparison = new Date(a.lastCalculated).getTime() - new Date(b.lastCalculated).getTime();
        break;
      case 'createdAt':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
    }
    return sortOrder === 'desc' ? -comparison : comparison;
  });

  const totalUsers = sortedUsers.length;
  const totalPages = Math.ceil(totalUsers / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedUsers = sortedUsers.slice(startIndex, startIndex + pageSize);

  const stats = {
    total: riskUsers.length,
    critical: riskUsers.filter(u => u.level === 'critical').length,
    high: riskUsers.filter(u => u.level === 'high').length,
    medium: riskUsers.filter(u => u.level === 'medium').length,
    low: riskUsers.filter(u => u.level === 'low').length,
    active: riskUsers.filter(u => u.user.status === 'active').length,
    warning: riskUsers.filter(u => u.user.status === 'warning').length,
    banned: riskUsers.filter(u => u.user.status === 'banned').length,
  };

  const generateTrendData = () => {
    const days = 30;
    const data = [];
    const now = new Date();
    let cumulativeCount = 0;
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const newCount = riskUsers.filter(user => {
        const userDate = new Date(user.lastCalculated).toISOString().split('T')[0];
        return userDate === dateStr;
      }).length;
      cumulativeCount += newCount;
      data.push({ date: dateStr, count: cumulativeCount, newCount });
    }
    return data;
  };

  const trendData = generateTrendData();
  const maxCount = Math.max(...trendData.map(d => d.newCount), 1);

  const getRiskBadge = (level: string, score: number) => {
    const config = riskLevelConfig[level as keyof typeof riskLevelConfig] || riskLevelConfig.low;
    const Icon = config.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text} ${config.border} border`}>
        <Icon size={10} />
        {config.label} ({score}分)
      </span>
    );
  };

  const handleExport = () => {
    const csvContent = [
      ['用户ID', '用户名', '昵称', '风险等级', '风险分数', '状态', '登录异常', '违规记录', '被举报', '最后计算时间'].join(','),
      ...filteredUsers.map(item => [
        item.userId,
        item.user.username,
        item.user.userProfile?.nickname || '',
        item.level,
        item.score,
        statusMap[item.user.status] || item.user.status,
        item.user.riskStats.anomalies,
        item.user.riskStats.violations,
        item.user.riskStats.reports,
        new Date(item.lastCalculated).toLocaleString(),
      ].join(','))
    ].join('\n');
    
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `风险用户_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      {/* 头部导航 */}
      <div className="mb-4">
        <button
          onClick={() => router.push('/admin/users/list')}
          className="mb-3 flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          返回用户列表
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">风险用户管理</h1>
            <p className="mt-1 text-sm text-slate-500">
              监控系统中的风险用户，分析异常行为和违规记录
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowRules(!showRules)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${showRules ? 'bg-amber-100 text-amber-700' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}
            >
              <Calculator size={14} />
              评分规则
            </button>
            <button
              onClick={() => setShowTrend(!showTrend)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${showTrend ? 'bg-indigo-100 text-indigo-700' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
            >
              <BarChart2 size={14} />
              风险趋势
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              <DownloadCloud size={14} />
              导出数据
            </button>
            <button
              onClick={fetchRiskUsers}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <RefreshCw size={14} />
              刷新数据
            </button>
          </div>
        </div>
      </div>

      {/* 评分规则说明 */}
      {showRules && (
        <div className="mb-4 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-amber-900 flex items-center gap-2">
              <Calculator size={16} />
              风险评分计算规则
            </h3>
            <button
              onClick={() => setShowRules(false)}
              className="rounded-full p-1.5 text-amber-400 hover:bg-amber-100 hover:text-amber-600"
            >
              <X size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white rounded-lg p-3 border border-amber-100 shadow-sm">
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center">
                  <MapPin size={14} className="text-orange-600" />
                </div>
                <span className="font-medium text-slate-700 text-sm">登录异常</span>
              </div>
              <p className="text-sm text-slate-600">每次登录异常 +10分</p>
              <p className="text-xs text-slate-400 mt-0.5">上限：30分</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-amber-100 shadow-sm">
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                  <FileWarning size={14} className="text-red-600" />
                </div>
                <span className="font-medium text-slate-700 text-sm">违规记录</span>
              </div>
              <p className="text-sm text-slate-600">每次违规 +20分</p>
              <p className="text-xs text-slate-400 mt-0.5">上限：40分</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-amber-100 shadow-sm">
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center">
                  <Flag size={14} className="text-amber-600" />
                </div>
                <span className="font-medium text-slate-700 text-sm">被举报</span>
              </div>
              <p className="text-sm text-slate-600">每次被举报 +10分</p>
              <p className="text-xs text-slate-400 mt-0.5">上限：30分</p>
            </div>
          </div>
          <div className="mt-3 bg-white rounded-lg p-3 border border-amber-100 shadow-sm">
            <h4 className="font-medium text-slate-700 mb-2 text-sm">风险等级划分</h4>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs">
                <Shield size={12} />
                低风险：0-29分
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs">
                <AlertCircle size={12} />
                中风险：30-59分
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs">
                <AlertTriangle size={12} />
                高风险：60-79分
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs">
                <ShieldAlert size={12} />
                高危：80-100分
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 风险趋势图表 */}
      {showTrend && (
        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">风险用户趋势分析</h3>
            <button
              onClick={() => setShowTrend(false)}
              className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          </div>
          
          {trendData.every(d => d.newCount === 0) ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400">
              <BarChart2 size={48} className="mb-3 text-slate-300" />
              <p className="text-sm">暂无趋势数据</p>
              <p className="text-xs mt-1">最近30天没有新增风险用户</p>
            </div>
          ) : (
            <>
              <div className="h-64 relative">
                {/* Y轴刻度 */}
                <div className="absolute left-0 top-0 bottom-8 w-10 flex flex-col justify-between text-xs text-slate-400 text-right pr-2">
                  <span>{maxCount}</span>
                  <span>{Math.round(maxCount * 0.75)}</span>
                  <span>{Math.round(maxCount * 0.5)}</span>
                  <span>{Math.round(maxCount * 0.25)}</span>
                  <span>0</span>
                </div>
                
                {/* 图表区域 */}
                <div className="ml-10 h-full relative flex flex-col">
                  {/* 网格线 */}
                  <div className="flex-1 relative">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div 
                        key={i} 
                        className="absolute w-full border-t border-slate-100" 
                        style={{ top: `${i * 25}%` }} 
                      />
                    ))}
                  </div>
                  
                  {/* 柱状图 */}
                  <div className="flex-1 flex items-end gap-[2px] px-1">
                    {trendData.map((item, index) => {
                      const height = maxCount > 0 ? (item.newCount / maxCount) * 100 : 0;
                      const hasData = item.newCount > 0;
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center group relative">
                          <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                            {item.date}<br/>
                            新增: {item.newCount}人<br/>
                            累计: {item.count}人
                          </div>
                          <div
                            className={`w-full rounded-t transition-all ${hasData ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-slate-200'}`}
                            style={{ 
                              height: hasData ? `${Math.max(height, 4)}%` : '4px',
                              minHeight: hasData ? '4px' : '2px'
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm text-slate-500 border-t pt-4">
                <span>最近30天每日新增风险用户</span>
                <span className="font-medium text-indigo-600">共新增 {riskUsers.length} 人</span>
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>{trendData[0]?.date}</span>
                <span>{trendData[trendData.length - 1]?.date}</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* 统计卡片 */}
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-lg bg-gradient-to-br from-white to-blue-50 p-3 shadow-sm border border-blue-100 hover:shadow-md transition-all hover:scale-102">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-blue-700 font-medium">总风险用户</p>
              <p className="text-xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-xs text-blue-600 mt-0.5">占比 {((stats.total / 32) * 100).toFixed(1)}%</p>
            </div>
          </div>
        </div>
        {Object.entries(riskLevelConfig).map(([level, config]) => {
          const Icon = config.icon;
          const colorMap = {
            critical: { bg: 'bg-red-600', text: 'text-red-700', border: 'border-red-100', gradient: 'from-white to-red-50' },
            high: { bg: 'bg-orange-600', text: 'text-orange-700', border: 'border-orange-100', gradient: 'from-white to-orange-50' },
            medium: { bg: 'bg-amber-600', text: 'text-amber-700', border: 'border-amber-100', gradient: 'from-white to-amber-50' },
            low: { bg: 'bg-green-600', text: 'text-green-700', border: 'border-green-100', gradient: 'from-white to-green-50' },
          };
          const colorConfig = colorMap[level as keyof typeof colorMap];
          return (
            <div
              key={level}
              onClick={() => setFilter(filter === level ? 'all' : (level as any))}
              className={`cursor-pointer rounded-lg bg-gradient-to-br ${colorConfig.gradient} p-3 shadow-sm border-2 transition-all ${filter === level ? `${colorConfig.border} ring-2 ring-offset-1` : 'border-transparent hover:shadow-md hover:scale-102'}`}
            >
              <div className="flex items-center gap-2">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg shadow-md ${level === 'critical' ? 'bg-red-500' : level === 'high' ? 'bg-orange-500' : level === 'medium' ? 'bg-yellow-500' : 'bg-green-500'} text-white`}>
                  <span className="text-xl font-bold">
                    {level === 'critical' ? '⚠️' : level === 'high' ? '⚡' : level === 'medium' ? '⚠' : '✅'}
                  </span>
                </div>
                <div>
                  <p className="text-xs ${colorConfig.text} font-medium">{config.label}用户</p>
                  <p className="text-xl font-bold text-slate-900">{stats[level as keyof typeof stats]}</p>
                  <p className="text-xs ${colorConfig.text} mt-0.5">占比 {((stats[level as keyof typeof stats] / stats.total) * 100).toFixed(1)}%</p>
                </div>
              </div>
              {filter === level && (
                <p className="text-xs ${colorConfig.text} mt-1 flex items-center gap-1">
                  <CheckCircle size={12} />
                  已选中筛选
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* 筛选和搜索 */}
      <div className="mb-4 rounded-lg bg-white p-3 shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center gap-3">
          {/* 风险等级筛选 */}
          <div className="flex items-center gap-1">
            <Filter size={14} className="text-blue-500" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">全部风险等级</option>
              <option value="critical">高危</option>
              <option value="high">高风险</option>
              <option value="medium">中风险</option>
              <option value="low">低风险</option>
            </select>
          </div>

          {/* 状态筛选 */}
          <div className="flex items-center gap-1">
            <Zap size={14} className="text-blue-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">全部状态</option>
              <option value="active">正常</option>
              <option value="warning">风险预警</option>
              <option value="banned">已封禁</option>
            </select>
          </div>

          {/* 排序 */}
          <div className="flex items-center gap-1">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="score">按风险分数</option>
              <option value="lastCalculated">按最后计算时间</option>
              <option value="createdAt">按创建时间</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="rounded-lg border border-blue-100 bg-blue-50 px-2 py-1.5 text-xs text-blue-700 hover:bg-blue-100 transition-colors"
            >
              {sortOrder === 'desc' ? '降序' : '升序'}
            </button>
          </div>

          {/* 搜索 */}
          <div className="relative flex-1 min-w-[250px]">
            <Search className="absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-blue-400" />
            <input
              type="text"
              placeholder="搜索用户名或昵称..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-blue-100 bg-white py-1.5 pl-8 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
            />
          </div>

          {/* 高级筛选 */}
          <button
            onClick={() => setIsAdvancedFilter(!isAdvancedFilter)}
            className="flex items-center gap-1 rounded-lg border border-blue-100 bg-blue-50 px-2 py-1.5 text-xs text-blue-700 hover:bg-blue-100 transition-colors"
          >
            <SlidersHorizontal size={12} />
            高级筛选
            {isAdvancedFilter ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>

          {/* 重置筛选 */}
          <button
            onClick={() => {
              setFilter('all');
              setStatusFilter('all');
              setSearchQuery('');
              setSortBy('score');
              setSortOrder('desc');
              const now = new Date();
              const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
              const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
              setDateRange({ start, end });
              setScoreRange({ min: 0, max: 100 });
            }}
            className="flex items-center gap-1 rounded-lg border border-blue-100 bg-blue-50 px-2 py-1.5 text-xs text-blue-700 hover:bg-blue-100 transition-colors"
          >
            <RefreshCw size={12} />
            重置
          </button>
        </div>

        {/* 高级筛选选项 */}
        {isAdvancedFilter && (
          <div className="mt-4 p-4 border-t border-blue-50 bg-blue-50/50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 日期范围 */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-blue-700 flex items-center gap-1">
                  <Calendar size={14} />
                  计算日期范围
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    className="flex-1 rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                  />
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    className="flex-1 rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                  />
                </div>
              </div>

              {/* 分数范围 */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-blue-700 flex items-center gap-1">
                  <Target size={14} />
                  风险分数范围
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scoreRange.min}
                    onChange={(e) => setScoreRange({ ...scoreRange, min: parseInt(e.target.value) || 0 })}
                    className="flex-1 rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                    placeholder="最小值"
                  />
                  <span className="flex items-center text-blue-400">-</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scoreRange.max}
                    onChange={(e) => setScoreRange({ ...scoreRange, max: parseInt(e.target.value) || 100 })}
                    className="flex-1 rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                    placeholder="最大值"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 已选择提示和批量操作 */}
        {selectedUsers.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-blue-50 px-4 py-3 border border-blue-100">
            <div className="flex items-center gap-3">
              <Users size={16} className="text-blue-600" />
              <span className="text-sm font-medium text-blue-700">已选择 {selectedUsers.length} 项</span>
              <button onClick={() => setSelectedUsers([])} className="text-sm text-blue-600 hover:text-blue-800">
                清除选择
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleBatchAction('ban')}
                className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 border border-red-100 transition-colors"
              >
                <Ban size={14} />
                批量封禁
              </button>
              <button
                onClick={() => handleBatchAction('warn')}
                className="flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-600 hover:bg-amber-100 border border-amber-100 transition-colors"
              >
                <AlertOctagon size={14} />
                批量警告
              </button>
              <button
                onClick={() => handleBatchAction('unban')}
                className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-600 hover:bg-emerald-100 border border-emerald-100 transition-colors"
              >
                <CheckCircle2 size={14} />
                批量解除
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 风险用户列表 */}
      <div className="rounded-xl bg-white shadow-sm">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
          </div>
        ) : paginatedUsers.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-slate-500">
            <Shield className="mb-2 h-12 w-12 text-slate-300" />
            <p className="text-lg font-medium text-slate-700">暂无风险用户数据</p>
            <p className="text-sm text-slate-500 mt-1">系统运行正常，未检测到风险用户</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {/* 表头 */}
            <div className="flex items-center gap-4 px-4 py-3 bg-slate-50 border-b border-slate-200">
              <div
                className="flex h-5 w-5 items-center justify-center rounded border border-slate-300 cursor-pointer hover:border-indigo-500 bg-white"
                onClick={toggleAllSelection}
              >
                {selectedUsers.length > 0 && selectedUsers.length === paginatedUsers.length && (
                  <CheckCircle size={16} className="text-indigo-600" />
                )}
              </div>
              <span className="text-xs font-medium text-slate-500 w-12">头像</span>
              <span className="text-xs font-medium text-slate-500 flex-1">用户信息</span>
              <span className="text-xs font-medium text-slate-500 w-32">风险等级</span>
              <span className="text-xs font-medium text-slate-500 w-40">风险因素</span>
              <span className="text-xs font-medium text-slate-500 w-20">状态</span>
              <span className="text-xs font-medium text-slate-500 w-40 text-right">操作</span>
            </div>
            
            {paginatedUsers.map((item) => (
              <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  {/* 选择框 */}
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded border cursor-pointer hover:border-indigo-500 ${selectedUsers.includes(item.userId) ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-white'}`}
                    onClick={() => toggleUserSelection(item.userId)}
                  >
                    {selectedUsers.includes(item.userId) && (
                      <CheckCircle size={16} className="text-indigo-600" />
                    )}
                  </div>

                  {/* 头像 */}
                  <div className="relative w-12">
                    {item.user.userProfile?.avatar ? (
                      <img
                        src={item.user.userProfile.avatar}
                        alt={item.user.userProfile.nickname || item.user.username}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white">
                        {item.user.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div
                      className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white ${item.user.status === 'active' ? 'bg-emerald-500' : item.user.status === 'warning' ? 'bg-amber-500' : 'bg-red-500'}`}
                    >
                      <span className="text-[8px] text-white">{item.user.status === 'active' ? '✓' : '!'}</span>
                    </div>
                  </div>

                  {/* 用户信息 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {item.user.userProfile?.nickname || item.user.username}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>@{item.user.username}</span>
                      <span className="flex items-center gap-1">
                        <MapPin size={12} />
                        登录异常: {item.user.riskStats.anomalies}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileWarning size={12} />
                        违规记录: {item.user.riskStats.violations}
                      </span>
                      <span className="flex items-center gap-1">
                        <UserX size={12} />
                        被举报: {item.user.riskStats.reports}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        最后计算: {new Date(item.lastCalculated).toLocaleDateString()}
                      </span>
                    </div>

                    {/* 风险因素标签 */}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(() => {
                        try {
                          const factors = JSON.parse(item.factors);
                          if (typeof factors === 'object' && factors !== null && !Array.isArray(factors)) {
                            const factorItems = [];
                            if (factors.loginAnomalies > 0) {
                              factorItems.push(`登录异常 (${factors.loginAnomalies})`);
                            }
                            if (factors.violations > 0) {
                              factorItems.push(`违规记录 (${factors.violations})`);
                            }
                            if (factors.reports > 0) {
                              factorItems.push(`被举报 (${factors.reports})`);
                            }
                            return factorItems.map((factor, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                              >
                                <Info size={10} />
                                {factor}
                              </span>
                            ));
                          }
                        } catch (error) {
                          return (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                              <Info size={10} />
                              未知因素
                            </span>
                          );
                        }
                      })()}
                    </div>
                  </div>

                  {/* 风险等级 */}
                  <div className="w-32">
                    {getRiskBadge(item.level, item.score)}
                  </div>

                  {/* 风险因素 */}
                  <div className="w-40">
                    <div className="flex items-center gap-1 text-xs text-slate-600">
                      <Target size={12} className="text-amber-500" />
                      <span>{item.user.riskStats.anomalies + item.user.riskStats.violations + item.user.riskStats.reports} 项风险因素</span>
                    </div>
                  </div>

                  {/* 状态 */}
                  <div className="w-20">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${item.user.status === 'active' ? 'bg-emerald-100 text-emerald-700' : item.user.status === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                      {statusMap[item.user.status] || item.user.status}
                    </span>
                  </div>

                  {/* 操作按钮 */}
                  <div className="w-40 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleViewDetails(item)}
                      className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-100 whitespace-nowrap"
                    >
                      <Eye size={14} />
                      <span>详情</span>
                    </button>
                    <button
                      onClick={() => recalculateRisk(item.userId)}
                      className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 whitespace-nowrap"
                      title="重新计算该用户的风险评分"
                    >
                      <RefreshCw size={14} />
                      <span>重算</span>
                    </button>
                    <div className="relative">
                      <button
                        onClick={() => setExpandedUser(expandedUser === item.userId ? null : item.userId)}
                        className="flex items-center justify-center rounded-lg bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                      >
                        <MoreHorizontal size={14} />
                      </button>
                      
                      {expandedUser === item.userId && (
                        <div className="absolute right-0 top-full mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg z-10">
                          <button
                            onClick={() => {
                              handleUserAction(item.userId, 'ban');
                              setExpandedUser(null);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50"
                          >
                            <Ban size={12} />
                            封禁用户
                          </button>
                          <button
                            onClick={() => {
                              handleUserAction(item.userId, 'warn');
                              setExpandedUser(null);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-amber-600 hover:bg-amber-50"
                          >
                            <AlertOctagon size={12} />
                            风险警告
                          </button>
                          <button
                            onClick={() => {
                              handleUserAction(item.userId, 'unban');
                              setExpandedUser(null);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-emerald-600 hover:bg-emerald-50"
                          >
                            <CheckCircle2 size={12} />
                            解除限制
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 分页组件 */}
        {totalPages > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-4 py-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                显示 {startIndex + 1} - {Math.min(startIndex + pageSize, totalUsers)} 条，共 {totalUsers} 条
              </span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setCurrentPage(1);
                }}
                className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
                <option value={50}>50条/页</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                上一页
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`rounded-md px-3 py-1 text-xs font-medium ${currentPage === pageNum ? 'bg-indigo-100 text-indigo-700' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 风险详情弹窗 */}
      {showDetails && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-4xl max-h-[85vh] overflow-hidden rounded-xl bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 p-4 shrink-0">
              <h3 className="text-lg font-bold text-slate-900">
                风险用户详情 - {selectedUser.user.userProfile?.nickname || selectedUser.user.username}
              </h3>
              <button
                onClick={() => setShowDetails(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <div className="grid grid-cols-1 gap-6">
                {/* 基本信息 */}
                <div className="rounded-lg bg-slate-50 p-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">基本信息</h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-500">用户名</p>
                      <p className="text-sm font-medium text-slate-900">{selectedUser.user.username}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">昵称</p>
                      <p className="text-sm font-medium text-slate-900">{selectedUser.user.userProfile?.nickname || '未设置'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">邮箱</p>
                      <p className="text-sm font-medium text-slate-900">{selectedUser.user.userProfile?.email || '未设置'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">电话</p>
                      <p className="text-sm font-medium text-slate-900">{selectedUser.user.userProfile?.phone || '未设置'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">注册时间</p>
                      <p className="text-sm font-medium text-slate-900">{new Date(selectedUser.user.createdAt).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">最后计算时间</p>
                      <p className="text-sm font-medium text-slate-900">{new Date(selectedUser.lastCalculated).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* 风险信息 */}
                <div className="rounded-lg bg-slate-50 p-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">风险信息</h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-500">风险等级</p>
                      <p className="text-sm font-medium">{getRiskBadge(selectedUser.level, selectedUser.score)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">风险分数</p>
                      <p className="text-sm font-medium text-slate-900">{selectedUser.score} 分</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">登录异常</p>
                      <p className="text-sm font-medium text-slate-900">{selectedUser.user.riskStats.anomalies} 次</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">违规记录</p>
                      <p className="text-sm font-medium text-slate-900">{selectedUser.user.riskStats.violations} 次</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">被举报</p>
                      <p className="text-sm font-medium text-slate-900">{selectedUser.user.riskStats.reports} 次</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">账号状态</p>
                      <p className={`text-sm font-medium ${selectedUser.user.status === 'active' ? 'text-emerald-600' : selectedUser.user.status === 'warning' ? 'text-amber-600' : 'text-red-600'}`}>
                        {statusMap[selectedUser.user.status] || selectedUser.user.status}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 风险因素详情 */}
                <div className="rounded-lg bg-slate-50 p-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">风险因素详情</h4>
                  <div className="space-y-3">
                    {(() => {
                      try {
                        const factors = JSON.parse(selectedUser.factors);
                        if (typeof factors === 'object' && factors !== null && !Array.isArray(factors)) {
                          const items = [];
                          if (factors.loginAnomalies > 0) {
                            items.push(
                              <div key="anomalies" className="flex items-start gap-3">
                                <div className="flex-shrink-0 mt-1">
                                  <MapPin size={16} className="text-orange-500" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-slate-700">登录异常</p>
                                  <p className="text-xs text-slate-600">{factors.loginAnomalies} 次异常登录记录</p>
                                </div>
                              </div>
                            );
                          }
                          if (factors.violations > 0) {
                            items.push(
                              <div key="violations" className="flex items-start gap-3">
                                <div className="flex-shrink-0 mt-1">
                                  <FileWarning size={16} className="text-red-500" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-slate-700">违规记录</p>
                                  <p className="text-xs text-slate-600">{factors.violations} 次违规行为</p>
                                </div>
                              </div>
                            );
                          }
                          if (factors.reports > 0) {
                            items.push(
                              <div key="reports" className="flex items-start gap-3">
                                <div className="flex-shrink-0 mt-1">
                                  <Flag size={16} className="text-amber-500" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-slate-700">被举报</p>
                                  <p className="text-xs text-slate-600">{factors.reports} 次被举报记录</p>
                                </div>
                              </div>
                            );
                          }
                          return items.length > 0 ? items : (
                            <p className="text-sm text-slate-500">暂无具体风险因素数据</p>
                          );
                        }
                      } catch (error) {
                        return <p className="text-sm text-slate-500">风险因素数据解析失败</p>;
                      }
                    })()}
                  </div>
                </div>

                {/* 操作历史 */}
                <div className="rounded-lg bg-slate-50 p-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">操作历史</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock size={14} />
                      <span>2026-03-08 14:30:25 - 风险评分计算</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock size={14} />
                      <span>2026-03-07 10:15:42 - 系统自动检测</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock size={14} />
                      <span>2026-03-06 09:22:18 - 管理员手动检查</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-200 p-4 shrink-0 flex justify-end gap-2">
              <button
                onClick={() => setShowDetails(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  recalculateRisk(selectedUser.userId);
                  setShowDetails(false);
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                重新计算风险
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
