"use client";

import { useState } from "react";
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  Clock,
  User,
  Lock,
  Key,
  Smartphone,
  Globe,
  Activity,
  TrendingUp,
  Users,
  Ban,
  RefreshCw,
  Download,
  Filter,
  Search,
  ChevronRight,
  Bell,
  Server,
  Database,
  Wifi,
  Zap,
  FileWarning,
  UserCheck,
  Settings,
} from "lucide-react";

interface SecurityEvent {
  id: string;
  type: "login" | "sensitive" | "attack" | "abnormal" | "permission";
  level: "info" | "warning" | "danger" | "critical";
  title: string;
  description: string;
  ip: string;
  location: string;
  user?: string;
  time: string;
  status: "pending" | "handled" | "ignored";
}

interface SecurityStat {
  label: string;
  value: number;
  change: number;
  trend: "up" | "down";
  icon: any;
  color: string;
}

const securityStats: SecurityStat[] = [
  { label: "今日登录", value: 12580, change: 12.5, trend: "up", icon: Users, color: "text-indigo-600" },
  { label: "异常登录", value: 23, change: -8.2, trend: "down", icon: AlertTriangle, color: "text-amber-600" },
  { label: "封禁账户", value: 156, change: 3.2, trend: "up", icon: Ban, color: "text-red-600" },
  { label: "安全评分", value: 92, change: 2.1, trend: "up", icon: Shield, color: "text-emerald-600" },
];

const initialEvents: SecurityEvent[] = [
  {
    id: "SE001",
    type: "attack",
    level: "critical",
    title: "检测到SQL注入攻击尝试",
    description: "用户输入包含恶意SQL代码，已被系统拦截",
    ip: "192.168.1.100",
    location: "北京市朝阳区",
    time: "2024-01-15 14:32:15",
    status: "pending",
  },
  {
    id: "SE002",
    type: "login",
    level: "warning",
    title: "异地登录提醒",
    description: "账户在非常用地点登录",
    ip: "220.181.38.148",
    location: "上海市浦东新区",
    user: "user_001",
    time: "2024-01-15 14:28:30",
    status: "pending",
  },
  {
    id: "SE003",
    type: "sensitive",
    level: "danger",
    title: "敏感操作预警",
    description: "管理员账户进行了批量数据导出操作",
    ip: "192.168.1.50",
    location: "北京市海淀区",
    user: "admin_001",
    time: "2024-01-15 14:15:00",
    status: "handled",
  },
  {
    id: "SE004",
    type: "abnormal",
    level: "warning",
    title: "异常流量检测",
    description: "检测到短时间内大量API请求",
    ip: "103.45.67.89",
    location: "广东省深圳市",
    time: "2024-01-15 13:45:22",
    status: "pending",
  },
  {
    id: "SE005",
    type: "permission",
    level: "info",
    title: "权限变更通知",
    description: "用户角色从普通用户升级为创作者",
    ip: "192.168.1.88",
    location: "北京市朝阳区",
    user: "user_002",
    time: "2024-01-15 13:30:00",
    status: "handled",
  },
  {
    id: "SE006",
    type: "attack",
    level: "danger",
    title: "XSS攻击拦截",
    description: "检测到跨站脚本攻击尝试，已自动拦截",
    ip: "45.33.32.156",
    location: "美国加利福尼亚",
    time: "2024-01-15 12:20:45",
    status: "handled",
  },
  {
    id: "SE007",
    type: "login",
    level: "info",
    title: "新设备登录",
    description: "用户在新设备上首次登录",
    ip: "192.168.1.200",
    location: "北京市西城区",
    user: "user_003",
    time: "2024-01-15 11:55:30",
    status: "handled",
  },
  {
    id: "SE008",
    type: "abnormal",
    level: "warning",
    title: "频繁登录失败",
    description: "同一IP在5分钟内登录失败超过10次",
    ip: "123.45.67.89",
    location: "浙江省杭州市",
    time: "2024-01-15 11:30:00",
    status: "pending",
  },
];

export default function SecurityCenterPage() {
  const [events, setEvents] = useState(initialEvents);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterLevel, setFilterLevel] = useState("all");
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" as "success" | "error" });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const getLevelBadge = (level: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      info: { bg: "bg-blue-100", text: "text-blue-600", label: "信息" },
      warning: { bg: "bg-amber-100", text: "text-amber-600", label: "警告" },
      danger: { bg: "bg-red-100", text: "text-red-600", label: "危险" },
      critical: { bg: "bg-purple-100", text: "text-purple-600", label: "严重" },
    };
    return badges[level] || badges.info;
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      login: User,
      sensitive: Key,
      attack: Shield,
      abnormal: Activity,
      permission: Lock,
    };
    return icons[type] || AlertTriangle;
  };

  const handleEvent = (eventId: string, action: "handle" | "ignore") => {
    setEvents(events.map(e =>
      e.id === eventId ? { ...e, status: action === "handle" ? "handled" : "ignored" } : e
    ));
    showToast(action === "handle" ? "事件已处理" : "事件已忽略");
    setSelectedEvent(null);
  };

  const filteredEvents = events.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.ip.includes(searchQuery) ||
      e.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = filterType === "all" || e.type === filterType;
    const matchLevel = filterLevel === "all" || e.level === filterLevel;
    return matchSearch && matchType && matchLevel;
  });

  const pendingCount = events.filter(e => e.status === "pending").length;
  const criticalCount = events.filter(e => e.level === "critical" || e.level === "danger").length;

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] p-4 pb-24 font-sans text-slate-800 md:p-6 lg:p-8">
      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg ${
          toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
        } text-white`}>
          {toast.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">安全中心</h1>
            <p className="text-sm text-slate-500 mt-1">监控系统安全状态，处理安全事件</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
              <Download size={16} />
              导出报告
            </button>
            <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
              <RefreshCw size={16} />
              刷新数据
            </button>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {securityStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value.toLocaleString()}</p>
                  <div className={`flex items-center gap-1 mt-1 text-xs ${
                    stat.trend === "up" ? "text-emerald-600" : "text-red-500"
                  }`}>
                    <TrendingUp size={12} className={stat.trend === "down" ? "rotate-180" : ""} />
                    <span>{stat.change > 0 ? "+" : ""}{stat.change}%</span>
                    <span className="text-slate-400">较昨日</span>
                  </div>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100`}>
                  <Icon size={24} className={stat.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
              <CheckCircle2 size={16} className="text-emerald-600" />
            </div>
            <h3 className="font-bold text-slate-800">安全状态</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">SSL证书</span>
              <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
                <CheckCircle2 size={14} /> 正常
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">防火墙</span>
              <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
                <CheckCircle2 size={14} /> 运行中
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">DDoS防护</span>
              <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
                <CheckCircle2 size={14} /> 已启用
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">数据加密</span>
              <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
                <CheckCircle2 size={14} /> AES-256
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
              <AlertTriangle size={16} className="text-amber-600" />
            </div>
            <h3 className="font-bold text-slate-800">待处理事件</h3>
          </div>
          <div className="flex items-center justify-center py-4">
            <div className="relative">
              <svg className="h-24 w-24 -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="#f1f5f9" strokeWidth="8" fill="none" />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="#f59e0b"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${(pendingCount / events.length) * 251.2} 251.2`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-slate-800">{pendingCount}</div>
                  <div className="text-xs text-slate-500">待处理</div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 text-xs">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              待处理 {pendingCount}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              已处理 {events.filter(e => e.status === "handled").length}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
              <Ban size={16} className="text-red-600" />
            </div>
            <h3 className="font-bold text-slate-800">风险等级分布</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-16 text-xs text-slate-600">严重</span>
              <div className="flex-1 h-2 rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-purple-500" style={{ width: "15%" }} />
              </div>
              <span className="w-8 text-xs text-slate-600 text-right">2</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-16 text-xs text-slate-600">危险</span>
              <div className="flex-1 h-2 rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-red-500" style={{ width: "25%" }} />
              </div>
              <span className="w-8 text-xs text-slate-600 text-right">3</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-16 text-xs text-slate-600">警告</span>
              <div className="flex-1 h-2 rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-amber-500" style={{ width: "35%" }} />
              </div>
              <span className="w-8 text-xs text-slate-600 text-right">4</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-16 text-xs text-slate-600">信息</span>
              <div className="flex-1 h-2 rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-blue-500" style={{ width: "25%" }} />
              </div>
              <span className="w-8 text-xs text-slate-600 text-right">2</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="搜索事件..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">全部类型</option>
          <option value="login">登录事件</option>
          <option value="sensitive">敏感操作</option>
          <option value="attack">攻击检测</option>
          <option value="abnormal">异常行为</option>
          <option value="permission">权限变更</option>
        </select>
        <select
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">全部级别</option>
          <option value="critical">严重</option>
          <option value="danger">危险</option>
          <option value="warning">警告</option>
          <option value="info">信息</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="grid grid-cols-12 gap-4 border-b border-slate-100 bg-slate-50/50 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
          <div className="col-span-4">事件信息</div>
          <div className="col-span-2 text-center">级别</div>
          <div className="col-span-2 text-center">来源</div>
          <div className="col-span-2 text-center">时间</div>
          <div className="col-span-2 text-center">状态</div>
        </div>

        <div className="divide-y divide-slate-50">
          {filteredEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 size={32} className="mb-2 text-slate-300" />
              <p className="text-sm text-slate-400">暂无安全事件</p>
            </div>
          ) : (
            filteredEvents.map(event => {
              const levelBadge = getLevelBadge(event.level);
              const TypeIcon = getTypeIcon(event.type);
              return (
                <div
                  key={event.id}
                  className="grid grid-cols-12 gap-4 items-center px-4 py-3 hover:bg-slate-50/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedEvent(event)}
                >
                  <div className="col-span-4 flex items-center gap-3">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      event.level === "critical" ? "bg-purple-100" :
                      event.level === "danger" ? "bg-red-100" :
                      event.level === "warning" ? "bg-amber-100" : "bg-blue-100"
                    }`}>
                      <TypeIcon size={16} className={
                        event.level === "critical" ? "text-purple-600" :
                        event.level === "danger" ? "text-red-600" :
                        event.level === "warning" ? "text-amber-600" : "text-blue-600"
                      } />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-700 truncate">{event.title}</div>
                      <div className="text-xs text-slate-400 truncate">{event.description}</div>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${levelBadge.bg} ${levelBadge.text}`}>
                      {levelBadge.label}
                    </span>
                  </div>
                  <div className="col-span-2 text-center">
                    <div className="text-xs text-slate-600">{event.ip}</div>
                    <div className="text-[10px] text-slate-400">{event.location}</div>
                  </div>
                  <div className="col-span-2 text-center">
                    <div className="text-xs text-slate-600">{event.time.split(" ")[0]}</div>
                    <div className="text-[10px] text-slate-400">{event.time.split(" ")[1]}</div>
                  </div>
                  <div className="col-span-2 text-center">
                    {event.status === "pending" ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-600">待处理</span>
                    ) : event.status === "handled" ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-600">已处理</span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">已忽略</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="font-bold text-slate-800">事件详情</h3>
              <button onClick={() => setSelectedEvent(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  selectedEvent.level === "critical" ? "bg-purple-100" :
                  selectedEvent.level === "danger" ? "bg-red-100" :
                  selectedEvent.level === "warning" ? "bg-amber-100" : "bg-blue-100"
                }`}>
                  {(() => {
                    const Icon = getTypeIcon(selectedEvent.type);
                    return <Icon size={20} className={
                      selectedEvent.level === "critical" ? "text-purple-600" :
                      selectedEvent.level === "danger" ? "text-red-600" :
                      selectedEvent.level === "warning" ? "text-amber-600" : "text-blue-600"
                    } />;
                  })()}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800">{selectedEvent.title}</h4>
                  <p className="text-sm text-slate-500 mt-1">{selectedEvent.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-3">
                <div>
                  <div className="text-xs text-slate-500">IP地址</div>
                  <div className="text-sm font-medium text-slate-700">{selectedEvent.ip}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">地理位置</div>
                  <div className="text-sm font-medium text-slate-700">{selectedEvent.location}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">发生时间</div>
                  <div className="text-sm font-medium text-slate-700">{selectedEvent.time}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">事件级别</div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getLevelBadge(selectedEvent.level).bg} ${getLevelBadge(selectedEvent.level).text}`}>
                    {getLevelBadge(selectedEvent.level).label}
                  </span>
                </div>
                {selectedEvent.user && (
                  <div className="col-span-2">
                    <div className="text-xs text-slate-500">关联用户</div>
                    <div className="text-sm font-medium text-slate-700">{selectedEvent.user}</div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-3">
              {selectedEvent.status === "pending" && (
                <>
                  <button
                    onClick={() => handleEvent(selectedEvent.id, "ignore")}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    忽略
                  </button>
                  <button
                    onClick={() => handleEvent(selectedEvent.id, "handle")}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                  >
                    标记已处理
                  </button>
                </>
              )}
              {selectedEvent.status !== "pending" && (
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200"
                >
                  关闭
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
