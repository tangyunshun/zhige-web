"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { handleGlobalExport } from "@/lib/export-utils";
import { createReportColumns, formatDateChinese } from "@/lib/export-template";
import {
  ArrowLeft,
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  MapPin,
  FileWarning,
  UserX,
  RefreshCw,
  Search,
  DownloadCloud,
  X,
  Ban,
  CheckCircle2,
  AlertOctagon,
  Eye,
  BarChart2,
  Users,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  TrendingUp,
  Activity,
  Settings,
  Bell,
  Shield,
  FileText,
  PieChart,
  Calendar,
  Clock,
  MoreHorizontal,
  Filter,
  Trash2,
  Edit3,
  Plus,
  Minus,
  Zap,
  Lock,
  Unlock,
  History,
  Mail,
  MessageSquare,
  ExternalLink,
  Printer,
  FileSpreadsheet,
  File as FilePdf,
  Layers,
  Target,
  Gauge,
  Sparkles,
  Brain,
  Scan,
  Info,
  RotateCcw,
} from "lucide-react";
import AdminHeader from "../../components/AdminHeader";
import { getLocalDateParts } from "@/lib/utils";

// 动画样式
const animationStyles = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes slideIn {
    from { transform: translateY(-20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  
  @keyframes scaleIn {
    from { transform: scale(0.95); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  
  @keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  .animate-fade-in {
    animation: fadeIn 0.3s ease-out;
  }
  
  .animate-slide-in {
    animation: slideIn 0.3s ease-out;
  }
  
  .animate-scale-in {
    animation: scaleIn 0.2s ease-out;
  }
  
  .animate-pulse-slow {
    animation: pulse 2s ease-in-out infinite;
  }
  
  .animate-slide-in-right {
    animation: slideInRight 0.3s ease-out;
  }
  
  .custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: #cbd5e1 #f1f5f9;
  }
  
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f5f9;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 3px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background-color: #94a3b8;
  }
`;

// 注入样式
if (typeof window !== "undefined") {
  const styleId = "risk-page-animations";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = animationStyles;
    document.head.appendChild(style);
  }
}

// ==================== 类型定义 ====================

interface RiskUser {
  id: string;
  userId: string;
  score: number;
  level: string;
  lastCalculated: string;
  lastScoreUpdate?: string;
  user: {
    id: string;
    username: string;
    email?: string;
    status: string;
    createdAt?: string;
    riskStats?: {
      anomalies: number;
      violations: number;
      reports: number;
      loginAttempts: number;
      suspiciousActivities: number;
    };
  };
  isWhitelisted?: boolean;
  autoAction?: string;
}

interface RiskStats {
  totalUsers: number;
  highRiskUsers: number;
  mediumRiskUsers: number;
  lowRiskUsers: number;
  criticalRiskUsers: number;
  newToday: number;
  resolvedToday: number;
}

interface TrendData {
  date: string;
  newCount: number;
  resolvedCount: number;
  totalCount: number;
}

interface OperationHistory {
  id: string;
  operatorName: string;
  operatorId: string;
  action: string;
  reason: string;
  createdAt: string;
  ipAddress?: string;
}

interface ToastState {
  type: "success" | "error" | "info" | "warning";
  message: string;
  show: boolean;
}

interface CurrentUser {
  id: string;
  username: string;
  role: string;
}

interface RiskRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  weight: number;
  threshold: number;
  action: string;
}

interface AlertConfig {
  id: string;
  name: string;
  enabled: boolean;
  threshold: number;
  notifyType: string[];
  recipients: string[];
}

interface BatchOperation {
  type: string;
  userIds: string[];
  reason: string;
}

interface UserBehavior {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  severity: string;
}

// ==================== 常量定义 ====================

// 操作映射 - 这些是业务操作，不是配置数据
const actionMap: Record<string, string> = {
  ban: "封禁",
  warn: "警告",
  unban: "解除限制",
  whitelist: "加入白名单",
  remove_whitelist: "移除白名单",
  recalculate: "重新计算",
  notify: "发送通知",
};

// ==================== 子组件 ====================

// 风险等级徽章
const RiskBadge = ({
  level,
  score,
  levelMap,
}: {
  level: string;
  score: number;
  levelMap: Record<string, string>;
}) => {
  const badges: Record<
    string,
    {
      bg: string;
      text: string;
      border: string;
      label: string;
      gradient: string;
    }
  > = {
    low: {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-200",
      label: levelMap?.["low"] || "低风险",
      gradient: "from-emerald-400 to-emerald-500",
    },
    medium: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      border: "border-amber-200",
      label: levelMap?.["medium"] || "中风险",
      gradient: "from-amber-400 to-amber-500",
    },
    high: {
      bg: "bg-orange-50",
      text: "text-orange-700",
      border: "border-orange-200",
      label: levelMap?.["high"] || "高风险",
      gradient: "from-orange-400 to-orange-500",
    },
    critical: {
      bg: "bg-red-50",
      text: "text-red-700",
      border: "border-red-200",
      label: levelMap?.["critical"] || "极高风险",
      gradient: "from-red-400 to-red-500",
    },
  };

  const badge = badges[level] || badges.low;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium shadow-sm">
      <span
        className={`animate-pulse-slow h-2.5 w-2.5 rounded-full bg-gradient-to-r ${badge.gradient}`}
      ></span>
      <span className={`font-medium ${badge.text}`}>{badge.label}</span>
      <span
        className={`ml-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold ${badge.text}`}
      >
        {score}
      </span>
    </span>
  );
};

// 状态徽章
const StatusBadge = ({
  status,
  statusMap,
}: {
  status: string;
  statusMap?: Record<string, string>;
}) => {
  const colors: Record<
    string,
    { bg: string; text: string; border: string; gradient: string }
  > = {
    active: {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-200",
      gradient: "from-emerald-400 to-emerald-500",
    },
    warning: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      border: "border-amber-200",
      gradient: "from-amber-400 to-amber-500",
    },
    banned: {
      bg: "bg-red-50",
      text: "text-red-700",
      border: "border-red-200",
      gradient: "from-red-400 to-red-500",
    },
    restricted: {
      bg: "bg-slate-100",
      text: "text-slate-700",
      border: "border-slate-200",
      gradient: "from-slate-400 to-slate-500",
    },
  };

  const color = colors[status] || colors.active;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium shadow-sm">
      <span
        className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${color.gradient}`}
      ></span>
      <span className={`font-medium ${color.text}`}>
        {statusMap?.[status] || status}
      </span>
    </span>
  );
};

// 统计卡片
const StatCard = ({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel,
  color,
  onClick,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  trend?: number;
  trendLabel?: string;
  color: "blue" | "red" | "orange" | "amber" | "emerald" | "purple";
  onClick?: () => void;
}) => {
  const colorClasses = {
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      icon: "text-blue-500",
      border: "border-blue-200",
      gradient: "from-blue-400 to-blue-500",
    },
    red: {
      bg: "bg-red-50",
      text: "text-red-600",
      icon: "text-red-500",
      border: "border-red-200",
      gradient: "from-red-400 to-red-500",
    },
    orange: {
      bg: "bg-orange-50",
      text: "text-orange-600",
      icon: "text-orange-500",
      border: "border-orange-200",
      gradient: "from-orange-400 to-orange-500",
    },
    amber: {
      bg: "bg-amber-50",
      text: "text-amber-600",
      icon: "text-amber-500",
      border: "border-amber-200",
      gradient: "from-amber-400 to-amber-500",
    },
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      icon: "text-emerald-500",
      border: "border-emerald-200",
      gradient: "from-emerald-400 to-emerald-500",
    },
    purple: {
      bg: "bg-purple-50",
      text: "text-purple-600",
      icon: "text-purple-500",
      border: "border-purple-200",
      gradient: "from-purple-400 to-purple-500",
    },
  };

  const colors = colorClasses[color];

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${onClick ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="whitespace-nowrap text-sm font-medium text-slate-500">
            {title}
          </p>
          <div className="mt-3 flex items-baseline gap-2">
            <h3 className={`text-3xl font-bold ${colors.text}`}>
              {(value ?? 0).toLocaleString()}
            </h3>
            {trend !== undefined && (
              <span
                className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${
                  trend >= 0
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                <TrendingUp
                  size={12}
                  className={trend < 0 ? "rotate-180" : ""}
                />
                {Math.abs(trend)}%
              </span>
            )}
          </div>
          {trendLabel && (
            <p className="mt-1 whitespace-nowrap text-xs text-slate-400">
              {trendLabel}
            </p>
          )}
        </div>
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${colors.gradient} text-white shadow-md`}
        >
          {title === "总风险用户" && <Users size={24} />}
          {title === "极高风险" && <ShieldAlert size={24} />}
          {title === "高风险" && <AlertTriangle size={24} />}
          {title === "中风险" && <AlertCircle size={24} />}
          {title === "今日新增" && <TrendingUp size={24} />}
          {title === "今日处置" && <CheckCircle2 size={24} />}
        </div>
      </div>
    </div>
  );
};

// Toast 提示
const Toast = ({
  toast,
  onClose,
}: {
  toast: ToastState;
  onClose: () => void;
}) => {
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.show, onClose]);

  if (!toast.show) return null;

  const bgColors = {
    success: "bg-emerald-500",
    error: "bg-red-500",
    info: "bg-blue-500",
    warning: "bg-amber-500",
  };

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: AlertTriangle,
    warning: AlertOctagon,
  };

  const Icon = icons[toast.type];

  return (
    <div className="animate-slide-in fixed left-1/2 top-6 z-50 -translate-x-1/2">
      <div
        className={`flex items-center gap-3 rounded-xl ${bgColors[toast.type]} px-5 py-3 text-white shadow-lg`}
      >
        <Icon size={20} />
        <span className="text-sm font-medium">{toast.message}</span>
        <button
          onClick={onClose}
          className="ml-2 rounded-full p-1 hover:bg-white/20"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

// 确认对话框
const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  type = "danger",
  inputField,
}: {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: (input?: string) => void;
  onCancel: () => void;
  type?: "danger" | "warning" | "info";
  inputField?: {
    label: string;
    placeholder: string;
    minLength?: number;
  };
}) => {
  const [inputValue, setInputValue] = useState("");

  if (!isOpen) return null;

  const colors = {
    danger: { bg: "bg-red-500", hover: "hover:bg-red-600" },
    warning: { bg: "bg-amber-500", hover: "hover:bg-amber-600" },
    info: { bg: "bg-blue-500", hover: "hover:bg-blue-600" },
  };

  const handleConfirm = () => {
    if (
      inputField &&
      inputField.minLength &&
      inputValue.trim().length < inputField.minLength
    ) {
      return;
    }
    onConfirm(inputValue);
    setInputValue("");
  };

  const handleCancel = () => {
    onCancel();
    setInputValue("");
  };

  const isConfirmDisabled =
    inputField && inputField.minLength
      ? inputValue.trim().length < inputField.minLength
      : false;

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/50 p-4">
      <div className="animate-scale-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
          <AlertTriangle size={24} className="text-slate-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-slate-900">{title}</h3>
        <p className="mb-4 text-sm text-slate-500">{message}</p>
        {inputField && (
          <div className="mb-6 space-y-2">
            <label className="text-sm font-medium text-slate-700">
              {inputField.label}
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={inputField.placeholder}
              minLength={inputField.minLength}
              className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {inputField.minLength &&
              inputValue.trim().length > 0 &&
              inputValue.trim().length < inputField.minLength && (
                <p className="text-xs text-red-500">
                  封禁原因至少需要{inputField.minLength}个字符，当前
                  {inputValue.trim().length}个字符
                </p>
              )}
          </div>
        )}
        <div className="flex gap-3">
          <button
            onClick={handleCancel}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            className={`flex-1 rounded-lg ${colors[type].bg} px-4 py-2.5 text-sm font-medium text-white transition-colors ${colors[type].hover} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

// 侧边栏抽屉
const Drawer = ({
  isOpen,
  onClose,
  title,
  children,
  onOpen,
  hasOpened,
  levelMap,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onOpen?: (showLoading: boolean) => void;
  hasOpened?: boolean;
  levelMap?: Record<string, string>;
}) => {
  const hasOpenedRef = useRef(hasOpened);
  const onOpenRef = useRef(onOpen);

  // 更新 ref
  hasOpenedRef.current = hasOpened;
  onOpenRef.current = onOpen;

  useEffect(() => {
    if (isOpen && onOpenRef.current) {
      // 首次打开显示加载动画，后续静默更新
      onOpenRef.current(!hasOpenedRef.current);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in">
      <div className="flex-1 bg-black/30" onClick={onClose}></div>
      <div className="animate-slide-in-right flex w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>
        <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

// ==================== 主页面组件 ====================

export default function RiskPage() {
  const router = useRouter();

  // 月份筛选状态
  const { year: localYear, month: localMonth } = getLocalDateParts();
  const [selectedYear, setSelectedYear] = useState(localYear);
  const [selectedMonth, setSelectedMonth] = useState(localMonth);
  const [isCustomDateRange, setIsCustomDateRange] = useState(false);
  const [dateRange, setDateRange] = useState<{
    startDate: string;
    endDate: string;
  }>({ startDate: "", endDate: "" });

  // 基础状态
  const [loading, setLoading] = useState(true);
  const [riskUsers, setRiskUsers] = useState<RiskUser[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // 筛选状态
  const [riskLevel, setRiskLevel] = useState("");
  const [userStatus, setUserStatus] = useState("");
  const [sortBy, setSortBy] = useState("score");
  const [sortOrder, setSortOrder] = useState("desc");
  const [searchTerm, setSearchTerm] = useState("");

  // 批量操作状态
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false); // 操作菜单状态
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

  // 弹窗状态
  const [showDetails, setShowDetails] = useState(false);
  const [selectedUser, setSelectedUser] = useState<RiskUser | null>(null);
  const [operationHistory, setOperationHistory] = useState<OperationHistory[]>(
    [],
  );
  const [userBehaviors, setUserBehaviors] = useState<UserBehavior[]>([]);

  // 抽屉状态
  const [showSettings, setShowSettings] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showWhitelist, setShowWhitelist] = useState(false);
  const [showBatchOperation, setShowBatchOperation] = useState(false);

  // 记录抽屉是否已打开过（用于控制加载动画）
  const [hasOpenedRules, setHasOpenedRules] = useState(false);
  const [hasOpenedAlerts, setHasOpenedAlerts] = useState(false);
  const [hasOpenedWhitelist, setHasOpenedWhitelist] = useState(false);

  // 规则、预警、白名单数据
  const [riskRules, setRiskRules] = useState<any[]>([]);
  const [alertConfigs, setAlertConfigs] = useState<any[]>([]);
  const [whitelistUsers, setWhitelistUsers] = useState<any[]>([]);
  const [isLoadingRules, setIsLoadingRules] = useState(false);
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false);

  // 动态配置数据
  const [statusMap, setStatusMap] = useState<Record<string, string>>({});
  const [actionMap, setActionMap] = useState<Record<string, string>>({});
  const [levelMap, setLevelMap] = useState<Record<string, string>>({});
  const [levelColors, setLevelColors] = useState<Record<string, string>>({});
  const [isLoadingConfigs, setIsLoadingConfigs] = useState(false);

  // 规则编辑状态
  const [editingRule, setEditingRule] = useState<any>(null);
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [isSavingRule, setIsSavingRule] = useState(false);

  // 预警编辑状态
  const [editingAlert, setEditingAlert] = useState<any>(null);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [isSavingAlert, setIsSavingAlert] = useState(false);
  const [isLoadingWhitelist, setIsLoadingWhitelist] = useState(false);

  // 确认对话框状态
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    onConfirm: (input?: string) => void;
    type?: "danger" | "warning" | "info";
    inputField?: {
      label: string;
      placeholder: string;
      minLength?: number;
    };
  }>({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "",
    cancelText: "",
    onConfirm: () => {},
  });

  // 批量操作原因
  const [batchReason, setBatchReason] = useState("");
  const [batchActionType, setBatchActionType] = useState("");

  // 统计数据
  const [riskStats, setRiskStats] = useState<RiskStats>({
    totalUsers: 0,
    highRiskUsers: 0,
    mediumRiskUsers: 0,
    lowRiskUsers: 0,
    criticalRiskUsers: 0,
    newToday: 0,
    resolvedToday: 0,
  });

  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [toastState, setToastState] = useState<ToastState>({
    type: "info",
    message: "",
    show: false,
  });

  // ==================== 数据加载 ====================

  const fetchRiskUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        pageSize: pageSize.toString(),
        sortBy,
        sortOrder,
        year: selectedYear.toString(),
        month: selectedMonth.toString(),
      });

      if (riskLevel) params.append("level", riskLevel);
      if (userStatus) params.append("status", userStatus);
      if (searchTerm) params.append("search", searchTerm);
      if (dateRange.startDate && dateRange.endDate) {
        params.append("startDate", dateRange.startDate);
        params.append("endDate", dateRange.endDate);
      }

      const response = await fetch(`/api/admin/risk-scores?${params}`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setRiskUsers(data.users || []);
        setTotalUsers(data.total || 0);
        setTotalPages(Math.ceil((data.total || 0) / pageSize));
      } else {
        setToastState({
          type: "error",
          message: "获取风险用户数据失败",
          show: true,
        });
      }
    } catch (error) {
      console.error("获取风险用户数据失败:", error);
      setToastState({
        type: "error",
        message: "获取风险用户数据失败",
        show: true,
      });
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    pageSize,
    riskLevel,
    userStatus,
    sortBy,
    sortOrder,
    searchTerm,
    dateRange,
    selectedYear,
    selectedMonth,
  ]);

  const fetchTrendData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.append("year", selectedYear.toString());
      params.append("month", selectedMonth.toString());

      const response = await fetch(`/api/admin/risk-scores/trend?${params}`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setTrendData(data.trend || []);
        const stats = data.stats || {};
        setRiskStats({
          totalUsers: stats.totalUsers || 0,
          highRiskUsers: stats.highRiskUsers || 0,
          mediumRiskUsers: stats.mediumRiskUsers || 0,
          lowRiskUsers: stats.lowRiskUsers || 0,
          criticalRiskUsers: stats.criticalRiskUsers || 0,
          newToday: stats.newToday || 0,
          resolvedToday: stats.resolvedToday || 0,
        });
      }
    } catch (error) {
      console.error("获取风险趋势数据失败:", error);
    }
  }, [selectedYear, selectedMonth]);

  // 获取动态配置
  const fetchConfigs = useCallback(async () => {
    try {
      setIsLoadingConfigs(true);
      const [statusesRes, levelsRes] = await Promise.all([
        fetch("/api/admin/user-statuses", { credentials: "include" }),
        fetch("/api/admin/risk-levels", { credentials: "include" }),
      ]);

      // 处理状态配置
      if (statusesRes.ok) {
        const statusesData = await statusesRes.json();
        if (statusesData.success && Array.isArray(statusesData.data)) {
          const statusMapData: Record<string, string> = {};
          statusesData.data.forEach((status: any) => {
            statusMapData[status.key] = status.label;
          });
          setStatusMap(statusMapData);
        }
      }

      // 处理风险等级配置
      if (levelsRes.ok) {
        const levelsData = await levelsRes.json();
        if (levelsData.success && Array.isArray(levelsData.data)) {
          const levelMapData: Record<string, string> = {};
          const levelColorsData: Record<string, string> = {};
          levelsData.data.forEach((level: any) => {
            levelMapData[level.key] = level.label;
            levelColorsData[level.key] = level.color;
          });
          setLevelMap(levelMapData);
          setLevelColors(levelColorsData);
        }
      }
    } catch (error) {
      console.error("获取配置失败:", error);
    } finally {
      setIsLoadingConfigs(false);
    }
  }, []);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  useEffect(() => {
    fetchRiskUsers();
  }, [fetchRiskUsers]);

  useEffect(() => {
    fetchTrendData();
  }, [fetchTrendData]);

  // ==================== 操作处理 ====================

  const handleUserAction = async (
    userId: string,
    action: string,
    reason: string = "风险控制操作",
  ) => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/users/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId, action, reason }),
      });

      if (response.ok) {
        await fetch("/api/admin/risk-scores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ userId }),
        });

        setToastState({
          type: "success",
          message: `操作成功: ${actionMap[action]}用户`,
          show: true,
        });

        fetchRiskUsers();
        fetchTrendData();
      } else {
        const error = await response.json();
        setToastState({
          type: "error",
          message: `操作失败: ${error.message || "未知错误"}`,
          show: true,
        });
      }
    } catch (error) {
      console.error("操作失败:", error);
      setToastState({
        type: "error",
        message: "操作失败: 网络错误",
        show: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBatchAction = async (action: string, reason?: string) => {
    if (selectedUsers.length === 0) {
      setToastState({ type: "warning", message: "请先选择用户", show: true });
      return;
    }

    const actionLabels: Record<string, string> = {
      ban: "批量封禁",
      warn: "批量警告",
      unban: "批量解除",
      whitelist: "加入白名单",
    };

    const confirmMessage = reason
      ? `确定要对 ${selectedUsers.length} 个用户执行"${actionLabels[action]}"操作吗？\n\n操作原因：${reason}`
      : `确定要对 ${selectedUsers.length} 个用户执行"${actionLabels[action]}"操作吗？`;

    setConfirmDialog({
      isOpen: true,
      title: `确认${actionLabels[action]}`,
      message: confirmMessage,
      confirmText: "确认执行",
      cancelText: "取消",
      type: action === "ban" ? "danger" : "warning",
      onConfirm: async () => {
        try {
          setLoading(true);
          const response = await fetch("/api/admin/users/batch-action", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              userIds: selectedUsers,
              action,
              reason: reason || `管理员执行${actionLabels[action]}操作`,
            }),
          });

          if (response.ok) {
            setToastState({
              type: "success",
              message: `批量操作成功: 已${actionMap[action]}${selectedUsers.length}个用户`,
              show: true,
            });
            setSelectedUsers([]);
            setSelectAll(false);
            fetchRiskUsers();
            fetchTrendData();
          } else {
            const error = await response.json();
            setToastState({
              type: "error",
              message: `批量操作失败: ${error.message || "未知错误"}`,
              show: true,
            });
          }
        } catch (error) {
          console.error("批量操作失败:", error);
          setToastState({
            type: "error",
            message: "批量操作失败: 网络错误",
            show: true,
          });
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const recalculateRisk = async (userId: string) => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/risk-scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId }),
      });

      if (response.ok) {
        setToastState({
          type: "success",
          message: "风险评分重新计算成功",
          show: true,
        });
        fetchRiskUsers();
      } else {
        const error = await response.json();
        setToastState({
          type: "error",
          message: `重新计算失败: ${error.message || "未知错误"}`,
          show: true,
        });
      }
    } catch (error) {
      console.error("重新计算失败:", error);
      setToastState({
        type: "error",
        message: "重新计算失败: 网络错误",
        show: true,
      });
    } finally {
      setLoading(false);
    }
  };

  // 导出报表 - 使用统一导出功能
  const exportReport = async () => {
    if (riskUsers.length === 0) {
      toast.error("当前筛选条件下未查询到任何记录，无法导出");
      return;
    }

    try {
      const exportData = riskUsers.map((user, index) => ({
        index: index + 1,
        userId: user.userId || "-",
        username: user.user?.username || "-",
        email: user.user?.email || "-",
        score: user.score || 0,
        level: levelMap?.[user.level] || user.level || "-",
        status: statusMap[user.user?.status] || user.user?.status || "-",
        lastScoreUpdate:
          user.lastScoreUpdate || user.lastCalculated
            ? formatDateChinese(user.lastScoreUpdate || user.lastCalculated)
            : "未计算",
        anomalies: user.user?.riskStats?.anomalies || 0,
        violations: user.user?.riskStats?.violations || 0,
        reports: user.user?.riskStats?.reports || 0,
      }));

      await handleGlobalExport({
        module: "risk-management",
        moduleName: "风险管理",
        columns: createReportColumns([
          { key: "userId", header: "用户 ID", width: 20 },
          { key: "username", header: "用户名", width: 15 },
          { key: "email", header: "邮箱", width: 20 },
          { key: "score", header: "风险评分", width: 12, alignment: "right" },
          { key: "level", header: "风险等级", width: 12 },
          { key: "status", header: "状态", width: 10 },
          { key: "lastScoreUpdate", header: "最后计算", width: 20 },
          {
            key: "anomalies",
            header: "登录异常",
            width: 10,
            alignment: "center",
          },
          {
            key: "violations",
            header: "违规记录",
            width: 10,
            alignment: "center",
          },
          { key: "reports", header: "被举报", width: 10, alignment: "center" },
        ]),
        data: exportData,
        dateRange: {
          start: new Date().toISOString().slice(0, 10),
          end: new Date().toISOString().slice(0, 10),
        },
        dateRangeType: "custom",
      });

      toast.success("导出成功");
    } catch (error) {
      console.error("导出失败:", error);
      toast.error("导出失败，请联系管理员");
    }
  }; // 获取风险规则
  const fetchRiskRules = async (showLoading = true) => {
    try {
      // 如果已经有数据且不需要显示加载动画，则在后台静默更新
      if (showLoading || riskRules.length === 0) {
        setIsLoadingRules(true);
      }

      // 先检查是否需要初始化
      const initResponse = await fetch("/api/admin/risk-init", {
        credentials: "include",
      });
      if (initResponse.ok) {
        const initData = await initResponse.json();
        if (initData.success && !initData.data.isInitialized) {
          // 需要初始化，调用初始化接口
          await fetch("/api/admin/risk-init", {
            method: "POST",
            credentials: "include",
          });
        }
      }

      const response = await fetch("/api/admin/risk-rules", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setRiskRules(data.rules || []);
        }
      }
    } catch (error) {
      console.error("获取风险规则失败:", error);
    } finally {
      setIsLoadingRules(false);
    }
  };

  // 获取预警配置
  const fetchAlertConfigs = async (showLoading = true) => {
    try {
      // 如果已经有数据且不需要显示加载动画，则在后台静默更新
      if (showLoading || alertConfigs.length === 0) {
        setIsLoadingAlerts(true);
      }

      // 先检查是否需要初始化
      const initResponse = await fetch("/api/admin/risk-init", {
        credentials: "include",
      });
      if (initResponse.ok) {
        const initData = await initResponse.json();
        if (initData.success && !initData.data.isInitialized) {
          // 需要初始化，调用初始化接口
          await fetch("/api/admin/risk-init", {
            method: "POST",
            credentials: "include",
          });
        }
      }

      const response = await fetch("/api/admin/risk-alerts", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setAlertConfigs(data.configs || []);
        }
      }
    } catch (error) {
      console.error("获取预警配置失败:", error);
    } finally {
      setIsLoadingAlerts(false);
    }
  };

  // 获取白名单
  const fetchWhitelist = async (showLoading = true) => {
    try {
      // 如果已经有数据且不需要显示加载动画，则在后台静默更新
      if (showLoading || whitelistUsers.length === 0) {
        setIsLoadingWhitelist(true);
      }
      const response = await fetch("/api/admin/risk-whitelist?isActive=true", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setWhitelistUsers(data.whitelist || []);
        }
      }
    } catch (error) {
      console.error("获取白名单失败:", error);
    } finally {
      setIsLoadingWhitelist(false);
    }
  };

  // 保存风险规则
  const handleSaveRule = async (ruleData: any) => {
    setIsSavingRule(true);
    try {
      const url = editingRule
        ? `/api/admin/risk-rules/${editingRule.id}`
        : "/api/admin/risk-rules";
      const method = editingRule ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(ruleData),
      });

      const data = await response.json();

      if (data.success) {
        setToastState({
          type: "success",
          message: editingRule ? "规则更新成功" : "规则创建成功",
          show: true,
        });
        setIsRuleModalOpen(false);
        setEditingRule(null);
        fetchRiskRules(false);
      } else {
        setToastState({
          type: "error",
          message: data.message || "保存失败",
          show: true,
        });
      }
    } catch (error) {
      console.error("保存规则失败:", error);
      setToastState({
        type: "error",
        message: "保存失败，请重试",
        show: true,
      });
    } finally {
      setIsSavingRule(false);
    }
  };

  // 保存预警配置
  const handleSaveAlert = async (alertData: any) => {
    setIsSavingAlert(true);
    try {
      const url = editingAlert
        ? `/api/admin/risk-alerts/${editingAlert.id}`
        : "/api/admin/risk-alerts";
      const method = editingAlert ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(alertData),
      });

      const data = await response.json();

      if (data.success) {
        setToastState({
          type: "success",
          message: editingAlert ? "预警配置更新成功" : "预警配置创建成功",
          show: true,
        });
        setIsAlertModalOpen(false);
        setEditingAlert(null);
        fetchAlertConfigs(false);
      } else {
        setToastState({
          type: "error",
          message: data.message || "保存失败",
          show: true,
        });
      }
    } catch (error) {
      console.error("保存预警配置失败:", error);
      setToastState({
        type: "error",
        message: "保存失败，请重试",
        show: true,
      });
    } finally {
      setIsSavingAlert(false);
    }
  };

  // 添加用户到白名单
  const addToWhitelist = async (userId: string, reason?: string) => {
    try {
      const response = await fetch("/api/admin/risk-whitelist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId, reason }),
      });

      if (response.ok) {
        setToastState({
          type: "success",
          message: "用户已添加到白名单",
          show: true,
        });
        fetchWhitelist();
        fetchRiskUsers();
      } else {
        const error = await response.json();
        setToastState({
          type: "error",
          message: `添加失败: ${error.message || "未知错误"}`,
          show: true,
        });
      }
    } catch (error) {
      console.error("添加白名单失败:", error);
      setToastState({
        type: "error",
        message: "添加失败: 网络错误",
        show: true,
      });
    }
  };

  // 从白名单移除用户
  const removeFromWhitelist = async (whitelistId: string) => {
    try {
      const response = await fetch(`/api/admin/risk-whitelist/${whitelistId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        setToastState({
          type: "success",
          message: "用户已从白名单移除",
          show: true,
        });
        fetchWhitelist();
        fetchRiskUsers();
      } else {
        const error = await response.json();
        setToastState({
          type: "error",
          message: `移除失败: ${error.message || "未知错误"}`,
          show: true,
        });
      }
    } catch (error) {
      console.error("移除白名单失败:", error);
      setToastState({
        type: "error",
        message: "移除失败: 网络错误",
        show: true,
      });
    }
  };

  const handleViewDetails = async (user: RiskUser) => {
    try {
      setSelectedUser(user);

      const historyRes = await fetch(
        `/api/admin/users/operation-history?targetUserId=${user.userId}&pageSize=10`,
        {
          credentials: "include",
        },
      );

      if (historyRes.ok) {
        const historyData = await historyRes.json();
        const formattedHistory = (historyData.data || []).map((log: any) => ({
          id: log.id,
          operatorName:
            log.admin?.userProfile?.nickname || log.admin?.username || "未知",
          operatorId: log.admin?.id || "",
          action: log.operationType,
          reason: log.reason || log.details || "无原因",
          createdAt: log.createdAt,
          ipAddress: log.ipAddress,
        }));
        setOperationHistory(formattedHistory);
      }

      setShowDetails(true);
    } catch (error) {
      console.error("获取用户详情失败:", error);
      setToastState({ type: "error", message: "获取用户详情失败", show: true });
    }
  };

  // ==================== 选择处理 ====================

  const handleSelectUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(riskUsers.map((u) => u.userId));
    }
    setSelectAll(!selectAll);
  };

  // ==================== 计算属性 ====================

  const startIndex = (currentPage - 1) * pageSize;
  const paginatedUsers = riskUsers.slice(startIndex, startIndex + pageSize);

  const riskDistribution = useMemo(() => {
    return {
      labels: [
        levelMap?.["low"] || "低风险",
        levelMap?.["medium"] || "中风险",
        levelMap?.["high"] || "高风险",
        levelMap?.["critical"] || "极高风险",
      ],
      data: [
        riskStats.lowRiskUsers,
        riskStats.mediumRiskUsers,
        riskStats.highRiskUsers,
        riskStats.criticalRiskUsers,
      ],
      colors: [
        levelColors["low"] || "#10b981",
        levelColors["medium"] || "#f59e0b",
        levelColors["high"] || "#f97316",
        levelColors["critical"] || "#ef4444",
      ],
    };
  }, [riskStats, levelMap, levelColors]);

  // ==================== 渲染 ====================

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader
        title="风险用户管理"
        subtitle="智能风控系统 · 实时监控与自动处置"
        isLoading={loading}
        showBackButton={true}
        backButtonText="返回用户列表"
        backButtonHref="/admin/users/list"
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        setSelectedYear={setSelectedYear}
        setSelectedMonth={setSelectedMonth}
        dateRange={dateRange}
        setDateRange={setDateRange}
        isCustomDateRange={isCustomDateRange}
        setIsCustomDateRange={setIsCustomDateRange}
        triggerRefresh={fetchRiskUsers}
        triggerExport={exportReport}
      ></AdminHeader>

      <div className="container mx-auto px-4 py-5">
        {/* 统计卡片 */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          <StatCard
            title="总风险用户"
            value={riskStats.totalUsers}
            icon={Users}
            trend={12}
            trendLabel="较上周"
            color="blue"
            onClick={() => setRiskLevel("")}
          />
          <StatCard
            title={levelMap?.["critical"] || "极高风险"}
            value={riskStats.criticalRiskUsers}
            icon={ShieldAlert}
            trend={-5}
            trendLabel="较上周"
            color="red"
            onClick={() => setRiskLevel("critical")}
          />
          <StatCard
            title={levelMap?.["high"] || "高风险"}
            value={riskStats.highRiskUsers}
            icon={AlertTriangle}
            trend={3}
            trendLabel="较上周"
            color="orange"
            onClick={() => setRiskLevel("high")}
          />
          <StatCard
            title={levelMap?.["medium"] || "中风险"}
            value={riskStats.mediumRiskUsers}
            icon={AlertCircle}
            trend={-2}
            trendLabel="较上周"
            color="amber"
            onClick={() => setRiskLevel("medium")}
          />
          <StatCard
            title="今日新增"
            value={riskStats.newToday}
            icon={TrendingUp}
            trendLabel="今日新增"
            color="blue"
          />
          <StatCard
            title="今日处置"
            value={riskStats.resolvedToday}
            icon={CheckCircle2}
            trendLabel="今日已处理"
            color="emerald"
          />
        </div>

        {/* 风险趋势和分布 */}
        <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* 趋势图 */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  风险趋势分析
                </h3>
                <p className="text-xs text-slate-500">
                  最近30天风险用户变化趋势
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={fetchTrendData}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                >
                  <RefreshCw size={12} />
                  刷新
                </button>
              </div>
            </div>
            <div className="h-52">
              {trendData.length === 0 ||
              trendData.every(
                (d) => d.newCount === 0 && d.resolvedCount === 0,
              ) ? (
                <div className="flex h-full flex-col items-center justify-center text-slate-400">
                  <BarChart2 size={36} className="mb-2 text-slate-300" />
                  <p className="text-xs">暂无趋势数据</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    最近30天内没有新增或处置的风险用户
                  </p>
                </div>
              ) : (
                <div className="flex h-full flex-col">
                  <div className="flex flex-1 items-end justify-between gap-1 overflow-hidden px-2">
                    {trendData.map((item, index) => {
                      const maxCount = Math.max(
                        ...trendData.map((d) => d.newCount + d.resolvedCount),
                        1,
                      );
                      const newHeight =
                        maxCount > 0 ? (item.newCount / maxCount) * 100 : 0;
                      const resolvedHeight =
                        maxCount > 0
                          ? (item.resolvedCount / maxCount) * 100
                          : 0;
                      const hasData =
                        item.newCount > 0 || item.resolvedCount > 0;
                      // 只显示部分日期标签（每5天显示一个）
                      const shouldShowLabel =
                        index % 5 === 0 || index === trendData.length - 1;

                      return (
                        <div
                          key={index}
                          className="group relative flex min-w-0 flex-1 flex-col items-center"
                        >
                          <div className="flex w-full gap-0.5">
                            <div
                              className={`flex-1 rounded-t transition-all duration-300 ${
                                hasData
                                  ? "bg-red-400 group-hover:bg-red-500"
                                  : "bg-slate-100"
                              }`}
                              style={{
                                height: `${Math.max(newHeight, hasData ? 4 : 2)}%`,
                              }}
                            />
                            <div
                              className={`flex-1 rounded-t transition-all duration-300 ${
                                hasData
                                  ? "bg-emerald-400 group-hover:bg-emerald-500"
                                  : "bg-slate-100"
                              }`}
                              style={{
                                height: `${Math.max(resolvedHeight, hasData ? 4 : 2)}%`,
                              }}
                            />
                          </div>
                          {hasData && (
                            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                              <div>新增: {item.newCount}</div>
                              <div>处置: {item.resolvedCount}</div>
                            </div>
                          )}
                          {shouldShowLabel && (
                            <span className="mt-2 text-[10px] text-slate-400">
                              {item.date.split("-").slice(1).join("/")}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex items-center justify-center gap-6 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded bg-red-400"></span>
                      <span>新增风险用户</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded bg-emerald-400"></span>
                      <span>已处置用户</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 风险分布 */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              风险等级分布
            </h3>
            {riskStats.totalUsers === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-slate-400">
                <PieChart size={36} className="mb-2 text-slate-300" />
                <p className="text-xs">暂无风险用户数据</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  {
                    label: levelMap?.["critical"] || "极高风险",
                    value: riskStats.criticalRiskUsers,
                    color: "bg-red-500",
                    level: "critical",
                  },
                  {
                    label: levelMap?.["high"] || "高风险",
                    value: riskStats.highRiskUsers,
                    color: "bg-orange-500",
                    level: "high",
                  },
                  {
                    label: levelMap?.["medium"] || "中风险",
                    value: riskStats.mediumRiskUsers,
                    color: "bg-amber-500",
                    level: "medium",
                  },
                  {
                    label: levelMap?.["low"] || "低风险",
                    value: riskStats.lowRiskUsers,
                    color: "bg-emerald-500",
                    level: "low",
                  },
                ].map((item) => {
                  const total = riskStats.totalUsers || 1;
                  const percentage = (item.value / total) * 100;
                  const displayPercentage =
                    percentage < 0.1 && item.value > 0
                      ? "<0.1"
                      : percentage.toFixed(1);

                  return (
                    <div
                      key={item.label}
                      className="cursor-pointer rounded-lg p-2 transition-colors hover:bg-slate-50"
                      onClick={() => setRiskLevel(item.level)}
                    >
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">
                          {item.label}
                        </span>
                        <span className="text-slate-500">
                          {item.value} ({displayPercentage}%)
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${item.color} transition-all duration-500`}
                          style={{
                            width: `${Math.max(percentage, item.value > 0 ? 2 : 0)}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 功能按钮 */}
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => setShowRules(true)}
              className="flex min-w-[110px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-slate-100 px-5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-200 hover:shadow-md"
              title="风险规则配置"
            >
              <Settings size={16} />
              风险规则配置
            </button>
            <button
              onClick={() => setShowAlerts(true)}
              className="flex min-w-[110px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-slate-100 px-5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-200 hover:shadow-md"
              title="风险预警设置"
            >
              <Bell size={16} />
              风险预警设置
            </button>
            <button
              onClick={() => setShowWhitelist(true)}
              className="flex min-w-[110px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-slate-100 px-5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-200 hover:shadow-md"
              title="白名单管理"
            >
              <Shield size={16} />
              白名单管理
            </button>
          </div>
        </div>

        {/* 用户列表 */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          {/* 筛选栏 */}
          <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="搜索用户..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <select
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">所有等级</option>
                  <option value="critical">
                    {levelMap?.["critical"] || "极高风险"}
                  </option>
                  <option value="high">{levelMap?.["high"] || "高风险"}</option>
                  <option value="medium">
                    {levelMap?.["medium"] || "中风险"}
                  </option>
                  <option value="low">{levelMap?.["low"] || "低风险"}</option>
                </select>

                <select
                  value={userStatus}
                  onChange={(e) => setUserStatus(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">所有状态</option>
                  <option value="active">
                    {statusMap["active"] || "正常"}
                  </option>
                  <option value="warning">
                    {statusMap["warning"] || "警告"}
                  </option>
                  <option value="banned">
                    {statusMap["banned"] || "封禁"}
                  </option>
                </select>

                <div className="flex items-center gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="score">按风险评分</option>
                    <option value="lastCalculated">按计算时间</option>
                    <option value="createdAt">按创建时间</option>
                  </select>

                  <button
                    onClick={() =>
                      setSortOrder(sortOrder === "desc" ? "asc" : "desc")
                    }
                    className="flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600 transition-colors hover:bg-slate-50"
                    title={sortOrder === "desc" ? "降序" : "升序"}
                  >
                    {sortOrder === "desc" ? (
                      <ChevronDown size={16} />
                    ) : (
                      <ChevronUp size={16} />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setRiskLevel("");
                      setUserStatus("");
                      setDateRange({ startDate: "", endDate: "" });
                      setIsCustomDateRange(false);
                      setSortBy("score");
                      setSortOrder("desc");
                      setSearchTerm("");
                    }}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    <RotateCcw size={16} />
                    <span>重置</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 批量操作栏 */}
          {selectedUsers.length > 0 && (
            <div className="border-b border-blue-200 bg-blue-50 px-4 py-2 sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 text-xs text-blue-700">
                  <CheckCircle2 size={14} className="text-blue-600" />
                  <span className="font-medium">
                    已选中 {selectedUsers.length} 条数据
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => handleBatchAction("ban")}
                    className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-100 px-2 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-red-200"
                  >
                    <Ban size={12} />
                    <span className="hidden sm:inline">批量封禁</span>
                  </button>
                  <button
                    onClick={() => handleBatchAction("warn")}
                    className="flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-200"
                  >
                    <AlertOctagon size={12} />
                    <span className="hidden sm:inline">批量警告</span>
                  </button>
                  <button
                    onClick={() => handleBatchAction("unban")}
                    className="flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-200"
                  >
                    <CheckCircle2 size={12} />
                    <span className="hidden sm:inline">批量解除</span>
                  </button>
                  <button
                    onClick={() => handleBatchAction("whitelist")}
                    className="flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-200"
                  >
                    <Shield size={12} />
                    <span className="hidden sm:inline">加入白名单</span>
                  </button>
                  <button
                    onClick={() => setSelectedUsers([])}
                    className="ml-2 flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    <X size={12} />
                    <span className="hidden sm:inline">取消选择</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 表格 */}
          <div className="">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100">
                  <th className="w-10 whitespace-nowrap px-4 py-4 sm:px-6">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 text-blue-500 focus:ring-blue-500"
                    />
                  </th>
                  <th className="whitespace-nowrap px-3 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700 sm:px-4">
                    用户信息
                  </th>
                  <th className="whitespace-nowrap px-3 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700 sm:px-4">
                    风险评分
                  </th>
                  <th className="whitespace-nowrap px-3 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700 sm:px-4">
                    风险等级
                  </th>
                  <th className="whitespace-nowrap px-3 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700 sm:px-4">
                    状态
                  </th>
                  <th className="whitespace-nowrap px-3 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700 sm:px-4">
                    风险因素
                  </th>
                  <th className="whitespace-nowrap px-3 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700 sm:px-4">
                    最后计算
                  </th>
                  <th className="whitespace-nowrap px-3 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-700 sm:px-4">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {loading ? (
                  Array.from({ length: pageSize }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      <td className="px-6 py-5">
                        <div className="h-4 w-4 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                          <div className="space-y-2">
                            <div className="h-4 w-24 rounded bg-slate-200"></div>
                            <div className="h-4 w-16 rounded bg-slate-200"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="h-4 w-12 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="h-6 w-24 rounded-full bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="h-6 w-16 rounded-full bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="h-4 w-32 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="h-4 w-24 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <div className="h-8 w-8 rounded bg-slate-200"></div>
                          <div className="h-8 w-8 rounded bg-slate-200"></div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-16 text-center sm:px-6">
                      <div className="flex flex-col items-center text-slate-400">
                        <Users size={56} className="mb-4 text-slate-300" />
                        <p className="text-sm font-medium">暂无风险用户数据</p>
                        <p className="mt-2 text-xs text-slate-400">
                          尝试调整筛选条件
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user, index) => (
                    <tr
                      key={user.id}
                      className={`transition-all duration-200 hover:bg-slate-50 hover:shadow-sm ${
                        selectedUsers.includes(user.userId)
                          ? "border-l-4 border-blue-500 bg-blue-50"
                          : ""
                      }`}
                    >
                      <td className="px-4 py-5 sm:px-6">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.userId)}
                          onChange={() => handleSelectUser(user.userId)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-500 focus:ring-blue-500"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-5 sm:px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm">
                            <span className="text-xs font-semibold">
                              {user.user.username.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-slate-900">
                              {user.user.username}
                            </div>
                            <div className="text-xs text-slate-500">
                              ID: {user.userId}
                            </div>
                            {user.user.email && (
                              <div className="truncate text-xs text-slate-400">
                                {user.user.email}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-5 sm:px-4">
                        <div className="flex items-center gap-2">
                          <Gauge size={16} className="text-blue-500" />
                          <span className="text-lg font-bold text-slate-900">
                            {user.score}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-5 sm:px-4">
                        <RiskBadge
                          level={user.level}
                          score={user.score}
                          levelMap={levelMap}
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-5 sm:px-4">
                        <StatusBadge
                          status={user.user.status}
                          statusMap={statusMap}
                        />
                      </td>
                      <td className="px-3 py-5 sm:px-4">
                        <div className="flex flex-col gap-1">
                          {(user.user.riskStats?.anomalies || 0) > 0 && (
                            <span className="rounded-full border border-red-100 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600">
                              异常{user.user.riskStats?.anomalies || 0}
                            </span>
                          )}
                          {(user.user.riskStats?.violations || 0) > 0 && (
                            <span className="rounded-full border border-amber-100 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-600">
                              违规{user.user.riskStats?.violations || 0}
                            </span>
                          )}
                          {(user.user.riskStats?.reports || 0) > 0 && (
                            <span className="rounded-full border border-orange-100 bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-600">
                              举报{user.user.riskStats?.reports || 0}
                            </span>
                          )}
                          {(user.user.riskStats?.suspiciousActivities || 0) >
                            0 && (
                            <span className="rounded-full border border-purple-100 bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-600">
                              可疑
                              {user.user.riskStats?.suspiciousActivities || 0}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-5 sm:px-4">
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          <Clock size={14} className="text-slate-400" />
                          {user.lastScoreUpdate || user.lastCalculated ? (
                            new Date(
                              user.lastScoreUpdate || user.lastCalculated,
                            ).toLocaleString("zh-CN", {
                              month: "2-digit",
                              day: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          ) : (
                            <span className="text-slate-400">未计算</span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-5 text-right sm:px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewDetails(user)}
                            className="flex items-center justify-center rounded-lg p-2 text-slate-600 transition-all duration-200 hover:bg-blue-50 hover:text-blue-600 hover:shadow-sm"
                            title="查看详情"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => recalculateRisk(user.userId)}
                            className="flex items-center justify-center rounded-lg p-2 text-slate-600 transition-all duration-200 hover:bg-green-50 hover:text-green-600 hover:shadow-sm"
                            title="重新计算"
                          >
                            <RefreshCw size={16} />
                          </button>
                          <div className="relative">
                            <button
                              className="flex items-center justify-center rounded-lg p-2 text-slate-600 transition-all duration-200 hover:bg-slate-100 hover:text-slate-900 hover:shadow-sm"
                              onClick={() => {
                                setActionMenuOpen(
                                  actionMenuOpen === user.userId
                                    ? null
                                    : user.userId,
                                );
                              }}
                              aria-haspopup="true"
                              aria-expanded={actionMenuOpen === user.userId}
                            >
                              <MoreHorizontal size={16} />
                            </button>
                            {actionMenuOpen === user.userId && (
                              <div
                                className="action-menu absolute right-0 top-full z-50 mt-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                                style={{
                                  boxShadow:
                                    "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                                  zIndex: "1000",
                                }}
                              >
                                {user.user.status !== "banned" && (
                                  <button
                                    onClick={() =>
                                      setConfirmDialog({
                                        isOpen: true,
                                        title: "确认封禁",
                                        message: `确定要封禁用户 ${user.user.username} 吗？`,
                                        confirmText: "确认封禁",
                                        cancelText: "取消",
                                        type: "danger",
                                        inputField: {
                                          label:
                                            "请填写封禁原因（至少5个字符）：",
                                          placeholder: "请输入封禁原因...",
                                          minLength: 5,
                                        },
                                        onConfirm: (reason) => {
                                          if (
                                            reason &&
                                            reason.trim().length >= 5
                                          ) {
                                            handleUserAction(
                                              user.userId,
                                              "ban",
                                              reason.trim(),
                                            );
                                          } else if (reason !== undefined) {
                                            setToastState({
                                              type: "warning",
                                              message:
                                                "封禁原因至少需要5个字符",
                                              show: true,
                                            });
                                          }
                                        },
                                      })
                                    }
                                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition-colors duration-200 hover:bg-red-50"
                                  >
                                    <Ban size={14} />
                                    封禁用户
                                  </button>
                                )}
                                {user.user.status !== "warning" && (
                                  <button
                                    onClick={() =>
                                      setConfirmDialog({
                                        isOpen: true,
                                        title: "确认警告",
                                        message: `确定要警告用户 ${user.user.username} 吗？`,
                                        confirmText: "确认警告",
                                        cancelText: "取消",
                                        type: "warning",
                                        inputField: {
                                          label:
                                            "请填写警告原因（至少5个字符）：",
                                          placeholder: "请输入警告原因...",
                                          minLength: 5,
                                        },
                                        onConfirm: (reason) => {
                                          if (
                                            reason &&
                                            reason.trim().length >= 5
                                          ) {
                                            handleUserAction(
                                              user.userId,
                                              "warn",
                                              reason.trim(),
                                            );
                                          } else if (reason !== undefined) {
                                            setToastState({
                                              type: "warning",
                                              message:
                                                "警告原因至少需要5个字符",
                                              show: true,
                                            });
                                          }
                                        },
                                      })
                                    }
                                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-amber-600 transition-colors duration-200 hover:bg-amber-50"
                                  >
                                    <AlertOctagon size={14} />
                                    发送警告
                                  </button>
                                )}
                                {(user.user.status === "banned" ||
                                  user.user.status === "warning") && (
                                  <button
                                    onClick={() =>
                                      handleUserAction(
                                        user.userId,
                                        "unban",
                                        "解除用户限制",
                                      )
                                    }
                                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-emerald-600 transition-colors duration-200 hover:bg-emerald-50"
                                  >
                                    <CheckCircle2 size={14} />
                                    解除限制
                                  </button>
                                )}
                                <hr className="my-1 border-slate-100" />
                                {(() => {
                                  const isInWhitelist = whitelistUsers.some(
                                    (item) => item.userId === user.userId,
                                  );
                                  return (
                                    <button
                                      onClick={() => {
                                        setConfirmDialog({
                                          isOpen: true,
                                          title: "确认加入白名单",
                                          message: `确定要将用户 "${user.user.username}" 加入白名单吗？白名单用户将不参与风险评分计算。`,
                                          confirmText: "确认添加",
                                          cancelText: "取消",
                                          type: "info",
                                          onConfirm: () => {
                                            addToWhitelist(
                                              user.userId,
                                              "管理员手动添加",
                                            );
                                            setConfirmDialog((prev) => ({
                                              ...prev,
                                              isOpen: false,
                                            }));
                                          },
                                        });
                                      }}
                                      disabled={isInWhitelist}
                                      className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition-colors duration-200 ${isInWhitelist ? "cursor-not-allowed text-slate-400" : "text-blue-600 hover:bg-blue-50"}`}
                                      title={
                                        isInWhitelist
                                          ? "用户已在白名单中"
                                          : "加入白名单"
                                      }
                                    >
                                      <Shield
                                        size={14}
                                        className={
                                          isInWhitelist ? "text-slate-300" : ""
                                        }
                                      />
                                      加入白名单
                                    </button>
                                  );
                                })()}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* 分页 */}
          {!loading && totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-5 sm:gap-6">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="text-sm text-slate-600">
                  <span className="hidden sm:inline">显示 </span>
                  {startIndex + 1} -{" "}
                  {Math.min(startIndex + pageSize, totalUsers)}
                  <span className="hidden sm:inline">
                    {" "}
                    条，共 {totalUsers} 条
                  </span>
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setCurrentPage(1);
                    setPageSize(Number(e.target.value));
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value={10}>10条/页</option>
                  <option value={20}>20条/页</option>
                  <option value={50}>50条/页</option>
                  <option value={100}>100条/页</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  上一页
                </button>
                <span className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  下一页
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 规则配置抽屉 */}
      <Drawer
        isOpen={showRules}
        onClose={() => {
          setShowRules(false);
          setHasOpenedRules(true);
        }}
        title="风险规则配置"
        onOpen={fetchRiskRules}
        hasOpened={hasOpenedRules}
        levelMap={levelMap}
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-2">
                <Info size={16} className="mt-0.5 text-blue-600" />
                <div>
                  <h4 className="text-sm font-medium text-blue-900">
                    风险规则管理
                  </h4>
                  <p className="mt-0.5 text-xs text-blue-700">
                    系统根据以下规则自动计算用户风险评分。规则由管理员配置，可根据业务需求调整。
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setEditingRule(null);
                  setIsRuleModalOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-blue-500 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-blue-600"
              >
                <Plus size={14} />
                新建规则
              </button>
            </div>
          </div>

          {isLoadingRules ? (
            <div className="flex items-center justify-center py-6">
              <RefreshCw size={20} className="animate-spin text-blue-500" />
              <span className="ml-2 text-sm text-slate-600">加载中...</span>
            </div>
          ) : riskRules.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-4 text-center">
              <Shield size={36} className="mx-auto mb-2 text-slate-300" />
              <p className="text-sm text-slate-500">暂无风险规则配置</p>
              <p className="mt-1 text-xs text-slate-400">
                点击下方"新建规则"按钮创建规则
              </p>
              <button
                onClick={() => {
                  setEditingRule(null);
                  setIsRuleModalOpen(true);
                }}
                className="mx-auto mt-3 flex items-center gap-1.5 rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-600"
              >
                <Plus size={14} />
                新建规则
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {riskRules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-lg border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <h5 className="text-sm font-medium text-slate-900">
                          {rule.name}
                        </h5>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            rule.isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {rule.isActive ? "启用" : "禁用"}
                        </span>
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-600">
                          {rule.type === "login_anomaly"
                            ? "登录异常"
                            : rule.type === "violation"
                              ? "内容违规"
                              : rule.type === "report"
                                ? "被举报"
                                : "内容风险"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {rule.description || "暂无描述"}
                      </p>
                      <div className="mt-1.5 flex gap-3 text-xs text-slate-600">
                        <span className="flex items-center gap-1">
                          <Target size={12} />
                          影响分值: {rule.scoreImpact}分
                        </span>
                        <span className="flex items-center gap-1">
                          <Gauge size={12} />
                          触发等级: {levelMap?.[rule.level] || rule.level}
                        </span>
                        <span className="flex items-center gap-1">
                          <Layers size={12} />
                          优先级: {rule.priority}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setEditingRule(rule);
                        setIsRuleModalOpen(true);
                      }}
                      className="ml-3 flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50"
                    >
                      <Edit3 size={12} />
                      编辑
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <h4 className="flex items-center gap-2 text-sm font-medium text-slate-900">
              <Brain size={16} className="text-purple-500" />
              风险评分计算说明
            </h4>
            <p className="mt-1.5 text-xs text-slate-600">
              系统会根据以上规则的触发次数和影响分值，自动计算用户的综合风险评分。评分越高，风险等级越高。
            </p>
            <div className="mt-2 space-y-0.5 text-[10px] text-slate-500">
              <p>• {levelMap?.["critical"] || "极高风险"}：评分 ≥ 80分</p>
              <p>• {levelMap?.["high"] || "高风险"}：评分 60-79分</p>
              <p>• {levelMap?.["medium"] || "中风险"}：评分 40-59分</p>
              <p>• {levelMap?.["low"] || "低风险"}：评分 &lt; 40分</p>
            </div>
          </div>
        </div>
      </Drawer>

      {/* 预警设置抽屉 */}
      <Drawer
        isOpen={showAlerts}
        onClose={() => {
          setShowAlerts(false);
          setHasOpenedAlerts(true);
        }}
        title="风险预警设置"
        onOpen={fetchAlertConfigs}
        hasOpened={hasOpenedAlerts}
        levelMap={levelMap}
      >
        <div className="space-y-6">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <Info size={20} className="mt-0.5 text-blue-600" />
              <div>
                <h4 className="font-medium text-blue-900">预警配置管理</h4>
                <p className="mt-1 text-sm text-blue-700">
                  当用户风险评分达到设定阈值时，系统会自动触发预警通知。支持自动操作和多种通知方式。
                </p>
              </div>
            </div>
          </div>

          {isLoadingAlerts ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw size={24} className="animate-spin text-blue-500" />
              <span className="ml-2 text-slate-600">加载中...</span>
            </div>
          ) : alertConfigs.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-center">
              <Bell size={48} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm text-slate-500">暂无预警配置</p>
              <p className="mt-1 text-xs text-slate-400">
                系统使用默认预警规则
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {alertConfigs.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h5 className="text-sm font-medium text-slate-900">
                          {alert.name}
                        </h5>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            alert.isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {alert.isActive ? "启用" : "禁用"}
                        </span>
                        {alert.level && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-600">
                            {levelMap?.[alert.level] || alert.level}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {alert.description || "暂无描述"}
                      </p>
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <AlertTriangle size={14} />
                          <span>风险阈值: ≥ {alert.minScore}分</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <Bell size={14} />
                          <span>
                            通知方式:
                            {[
                              alert.notifyAdmin && "管理员通知",
                              alert.notifyEmail && "邮件通知",
                              alert.notifySystem && "系统通知",
                            ]
                              .filter(Boolean)
                              .join("、") || "无"}
                          </span>
                        </div>
                        {alert.autoAction && alert.autoAction !== "none" && (
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <Zap size={14} />
                            <span>
                              自动操作:{" "}
                              {actionMap[alert.autoAction] || alert.autoAction}
                              {alert.autoActionDelay > 0 &&
                                ` (${alert.autoActionDelay}分钟后执行)`}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h4 className="flex items-center gap-2 font-medium text-slate-900">
              <Bell size={18} className="text-amber-500" />
              预警通知说明
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              系统预警通知会根据配置自动发送。支持管理员通知、邮件通知和系统通知三种方式。
            </p>
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                <span>管理员通知：通过系统消息推送给管理员</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span>邮件通知：发送预警邮件到管理员邮箱</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="h-2 w-2 rounded-full bg-purple-500"></div>
                <span>系统通知：在系统内部显示预警消息</span>
              </div>
            </div>
          </div>
        </div>
      </Drawer>

      {/* 白名单抽屉 */}
      <Drawer
        isOpen={showWhitelist}
        onClose={() => {
          setShowWhitelist(false);
          setHasOpenedWhitelist(true);
        }}
        title="白名单管理"
        onOpen={fetchWhitelist}
        hasOpened={hasOpenedWhitelist}
      >
        <div className="space-y-6">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <Info size={20} className="mt-0.5 text-blue-600" />
              <div>
                <h4 className="font-medium text-blue-900">白名单功能说明</h4>
                <p className="mt-1 text-sm text-blue-700">
                  白名单用户将不会被风险评分系统标记，即使触发风险规则也不会产生预警。
                </p>
              </div>
            </div>
          </div>

          {isLoadingWhitelist ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw size={24} className="animate-spin text-blue-500" />
              <span className="ml-2 text-slate-600">加载中...</span>
            </div>
          ) : whitelistUsers.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-center">
              <Shield size={48} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm text-slate-500">暂无白名单用户</p>
              <p className="mt-1 text-xs text-slate-400">
                可在用户列表中通过"加入白名单"操作添加用户
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {whitelistUsers.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600">
                          {item.user?.username?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div>
                          <h5 className="font-medium text-slate-900">
                            {item.user?.username || "未知用户"}
                          </h5>
                          <p className="text-xs text-slate-500">
                            ID: {item.userId}
                          </p>
                        </div>
                      </div>
                      {item.reason && (
                        <p className="mt-2 text-sm text-slate-600">
                          原因: {item.reason}
                        </p>
                      )}
                      <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          添加时间:{" "}
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                        {item.expiresAt && (
                          <span className="flex items-center gap-1 text-amber-600">
                            <Clock size={12} />
                            过期时间:{" "}
                            {new Date(item.expiresAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromWhitelist(item.id)}
                      className="ml-2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
                      title="移除白名单"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h4 className="flex items-center gap-2 font-medium text-slate-900">
              <Shield size={18} className="text-blue-500" />
              白名单权限说明
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              白名单用户享有以下特权：
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-500">
              <li>• 不参与风险评分计算</li>
              <li>• 不会触发风险预警</li>
              <li>• 可正常使用所有系统功能</li>
            </ul>
          </div>
        </div>
      </Drawer>

      {/* 用户详情弹窗 */}
      {showDetails && selectedUser && (
        <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/50 p-4">
          <div className="animate-scale-in flex max-h-[85vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-2xl">
            {/* 头部 */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-blue-50">
                  <span className="text-lg font-semibold text-blue-600">
                    {selectedUser.user.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {selectedUser.user.username}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span>ID: {selectedUser.userId}</span>
                    <span>·</span>
                    <RiskBadge
                      level={selectedUser.level}
                      score={selectedUser.score}
                      levelMap={levelMap}
                    />
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* 内容区 */}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* 左侧：风险详情 */}
                <div className="space-y-6">
                  {/* 风险评分 */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h4 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                      <Gauge size={18} className="text-blue-500" />
                      风险评分详情
                    </h4>
                    <div className="flex items-center justify-center py-4">
                      <div className="relative h-32 w-32">
                        <svg
                          className="h-full w-full -rotate-90"
                          viewBox="0 0 36 36"
                        >
                          <path
                            className="text-slate-100"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                          />
                          <path
                            className={
                              selectedUser.score > 80
                                ? "text-red-500"
                                : selectedUser.score > 60
                                  ? "text-orange-500"
                                  : selectedUser.score > 40
                                    ? "text-amber-500"
                                    : "text-emerald-500"
                            }
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeDasharray={`${selectedUser.score}, 100`}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-2xl font-bold text-slate-900">
                            {selectedUser.score}
                          </span>
                          <span className="text-xs text-slate-500">
                            风险评分
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-lg bg-slate-50 p-3 text-center">
                        <div className="text-lg font-semibold text-slate-900">
                          {selectedUser.user.riskStats?.anomalies || 0}
                        </div>
                        <div className="text-xs text-slate-500">登录异常</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-3 text-center">
                        <div className="text-lg font-semibold text-slate-900">
                          {selectedUser.user.riskStats?.violations || 0}
                        </div>
                        <div className="text-xs text-slate-500">违规记录</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-3 text-center">
                        <div className="text-lg font-semibold text-slate-900">
                          {selectedUser.user.riskStats?.reports || 0}
                        </div>
                        <div className="text-xs text-slate-500">被举报</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-3 text-center">
                        <div className="text-lg font-semibold text-slate-900">
                          {selectedUser.user.riskStats?.suspiciousActivities ||
                            0}
                        </div>
                        <div className="text-xs text-slate-500">可疑行为</div>
                      </div>
                    </div>
                  </div>

                  {/* 用户行为记录 */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h4 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                      <Activity size={18} className="text-purple-500" />
                      近期行为记录
                    </h4>
                    <div className="space-y-3">
                      {userBehaviors.length === 0 ? (
                        <p className="text-center text-sm text-slate-400">
                          暂无行为记录
                        </p>
                      ) : (
                        userBehaviors.slice(0, 5).map((behavior) => (
                          <div
                            key={behavior.id}
                            className="flex items-start gap-3 rounded-lg bg-slate-50 p-3"
                          >
                            <div
                              className={`mt-0.5 h-2 w-2 rounded-full ${
                                behavior.severity === "high"
                                  ? "bg-red-500"
                                  : behavior.severity === "medium"
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                              }`}
                            />
                            <div className="flex-1">
                              <p className="text-sm text-slate-700">
                                {behavior.description}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {new Date(behavior.timestamp).toLocaleString(
                                  "zh-CN",
                                )}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* 右侧：操作历史 */}
                <div className="space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h4 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                      <History size={18} className="text-amber-500" />
                      操作历史
                    </h4>
                    <div className="custom-scrollbar max-h-96 space-y-3 overflow-y-auto">
                      {operationHistory.length === 0 ? (
                        <p className="text-center text-sm text-slate-400">
                          暂无操作记录
                        </p>
                      ) : (
                        operationHistory.map((record) => (
                          <div
                            key={record.id}
                            className="flex items-start gap-3 rounded-lg border-l-4 border-blue-500 bg-slate-50 p-3"
                          >
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-slate-900">
                                  {actionMap[record.action] || record.action}
                                </span>
                                <span className="text-xs text-slate-400">
                                  {new Date(record.createdAt).toLocaleString(
                                    "zh-CN",
                                  )}
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-slate-600">
                                {record.reason}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                操作人: {record.operatorName}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* 快捷操作 */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h4 className="mb-4 font-semibold text-slate-900">
                      快捷操作
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedUser.user.status !== "banned" && (
                        <button
                          onClick={() => {
                            setShowDetails(false);
                            setConfirmDialog({
                              isOpen: true,
                              title: "确认封禁",
                              message: `确定要封禁用户 ${selectedUser.user.username} 吗？`,
                              confirmText: "确认封禁",
                              cancelText: "取消",
                              type: "danger",
                              inputField: {
                                label: "请填写封禁原因（至少5个字符）：",
                                placeholder: "请输入封禁原因...",
                                minLength: 5,
                              },
                              onConfirm: (reason) => {
                                if (reason && reason.trim().length >= 5) {
                                  handleUserAction(
                                    selectedUser.userId,
                                    "ban",
                                    reason.trim(),
                                  );
                                } else if (reason !== undefined) {
                                  setToastState({
                                    type: "warning",
                                    message: "封禁原因至少需要5个字符",
                                    show: true,
                                  });
                                }
                              },
                            });
                          }}
                          className="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600"
                        >
                          <Ban size={16} />
                          封禁用户
                        </button>
                      )}
                      {selectedUser.user.status !== "warning" && (
                        <button
                          onClick={() => {
                            setShowDetails(false);
                            setConfirmDialog({
                              isOpen: true,
                              title: "确认警告",
                              message: `确定要警告用户 ${selectedUser.user.username} 吗？`,
                              confirmText: "确认警告",
                              cancelText: "取消",
                              type: "warning",
                              inputField: {
                                label: "请填写警告原因（至少5个字符）：",
                                placeholder: "请输入警告原因...",
                                minLength: 5,
                              },
                              onConfirm: (reason) => {
                                if (reason && reason.trim().length >= 5) {
                                  handleUserAction(
                                    selectedUser.userId,
                                    "warn",
                                    reason.trim(),
                                  );
                                } else if (reason !== undefined) {
                                  setToastState({
                                    type: "warning",
                                    message: "警告原因至少需要5个字符",
                                    show: true,
                                  });
                                }
                              },
                            });
                          }}
                          className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-amber-600"
                        >
                          <AlertOctagon size={16} />
                          发送警告
                        </button>
                      )}
                      {(selectedUser.user.status === "banned" ||
                        selectedUser.user.status === "warning") && (
                        <button
                          onClick={() => {
                            setShowDetails(false);
                            handleUserAction(selectedUser.userId, "unban");
                          }}
                          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-600"
                        >
                          <CheckCircle2 size={16} />
                          解除限制
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setShowDetails(false);
                          recalculateRisk(selectedUser.userId);
                        }}
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600"
                      >
                        <RefreshCw size={16} />
                        重新计算
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 确认对话框 */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        onConfirm={(input) => {
          confirmDialog.onConfirm(input);
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        }}
        onCancel={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        type={confirmDialog.type}
        inputField={confirmDialog.inputField}
      />

      {/* Toast提示 */}
      <Toast
        toast={toast}
        onClose={() => setToastState({ ...toast, show: false })}
      />

      {/* 规则编辑弹窗 */}
      {isRuleModalOpen && (
        <RuleEditModal
          isOpen={isRuleModalOpen}
          onClose={() => {
            setIsRuleModalOpen(false);
            setEditingRule(null);
          }}
          rule={editingRule}
          onSave={handleSaveRule}
          isSaving={isSavingRule}
          levelMap={levelMap}
        />
      )}

      {/* 预警编辑弹窗 */}
      {isAlertModalOpen && (
        <AlertEditModal
          isOpen={isAlertModalOpen}
          onClose={() => {
            setIsAlertModalOpen(false);
            setEditingAlert(null);
          }}
          alert={editingAlert}
          onSave={handleSaveAlert}
          isSaving={isSavingAlert}
          levelMap={levelMap}
        />
      )}
    </div>
  );
}

// 规则编辑弹窗组件
function RuleEditModal({
  isOpen,
  onClose,
  rule,
  onSave,
  isSaving,
  levelMap,
}: {
  isOpen: boolean;
  onClose: () => void;
  rule: any;
  onSave: (data: any) => void;
  isSaving: boolean;
  levelMap?: Record<string, string>;
}) {
  const [formData, setFormData] = useState({
    name: rule?.name || "",
    description: rule?.description || "",
    type: rule?.type || "login_anomaly",
    scoreImpact: rule?.scoreImpact || 10,
    level: rule?.level || "low",
    priority: rule?.priority || 1,
    isActive: rule?.isActive ?? true,
    condition: rule?.condition || JSON.stringify({ threshold: 5 }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="animate-scale-in flex max-h-[85vh] w-full max-w-lg flex-col rounded-xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-slate-900">
            {rule ? "编辑风险规则" : "新建风险规则"}
          </h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>
        <form
          onSubmit={handleSubmit}
          className="custom-scrollbar flex-1 overflow-y-auto p-6"
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                规则名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="请输入规则名称"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                规则描述
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={2}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="请输入规则描述"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  规则类型 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="login_anomaly">登录异常</option>
                  <option value="violation">内容违规</option>
                  <option value="report">被举报</option>
                  <option value="content_risk">内容风险</option>
                  <option value="account_anomaly">账号异常</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  触发等级 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.level}
                  onChange={(e) =>
                    setFormData({ ...formData, level: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="low">{levelMap?.["low"] || "低风险"}</option>
                  <option value="medium">
                    {levelMap?.["medium"] || "中风险"}
                  </option>
                  <option value="high">{levelMap?.["high"] || "高风险"}</option>
                  <option value="critical">
                    {levelMap?.["critical"] || "极高风险"}
                  </option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  影响分值 <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formData.scoreImpact}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      scoreImpact: parseInt(e.target.value) || 0,
                    })
                  }
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  优先级 <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: parseInt(e.target.value) || 1,
                    })
                  }
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="rounded border-slate-300 text-blue-500 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">
                  启用规则
                </span>
              </label>
            </div>
          </div>
        </form>
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving || !formData.name.trim()}
            className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving && <RefreshCw size={16} className="animate-spin" />}
            {isSaving ? "保存中..." : "保存"}
          </button>
        </div>
      </div>
    </div>
  );
}

// 预警编辑弹窗组件
function AlertEditModal({
  isOpen,
  onClose,
  alert,
  onSave,
  isSaving,
  levelMap,
}: {
  isOpen: boolean;
  onClose: () => void;
  alert: any;
  onSave: (data: any) => void;
  isSaving: boolean;
  levelMap?: Record<string, string>;
}) {
  const [formData, setFormData] = useState({
    name: alert?.name || "",
    description: alert?.description || "",
    minScore: alert?.minScore || 40,
    level: alert?.level || "medium",
    notifyAdmin: alert?.notifyAdmin ?? true,
    notifyEmail: alert?.notifyEmail ?? false,
    notifySystem: alert?.notifySystem ?? true,
    autoAction: alert?.autoAction || "none",
    autoActionDelay: alert?.autoActionDelay || 0,
    isActive: alert?.isActive ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="animate-scale-in flex max-h-[85vh] w-full max-w-lg flex-col rounded-xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-slate-900">
            {alert ? "编辑预警配置" : "新建预警配置"}
          </h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>
        <form
          onSubmit={handleSubmit}
          className="custom-scrollbar flex-1 overflow-y-auto p-6"
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                配置名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="请输入配置名称"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                配置描述
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={2}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="请输入配置描述"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  风险阈值 <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formData.minScore}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      minScore: parseInt(e.target.value) || 0,
                    })
                  }
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  风险等级 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.level}
                  onChange={(e) =>
                    setFormData({ ...formData, level: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="low">{levelMap?.["low"] || "低风险"}</option>
                  <option value="medium">
                    {levelMap?.["medium"] || "中风险"}
                  </option>
                  <option value="high">{levelMap?.["high"] || "高风险"}</option>
                  <option value="critical">
                    {levelMap?.["critical"] || "极高风险"}
                  </option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                通知方式
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.notifyAdmin}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        notifyAdmin: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-blue-500 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-600">管理员通知</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.notifyEmail}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        notifyEmail: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-blue-500 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-600">邮件通知</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.notifySystem}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        notifySystem: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-blue-500 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-600">系统通知</span>
                </label>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                自动操作
              </label>
              <select
                value={formData.autoAction}
                onChange={(e) =>
                  setFormData({ ...formData, autoAction: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="none">无</option>
                <option value="warning">发送警告</option>
                <option value="ban">封禁账号</option>
                <option value="review">标记审核</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="rounded border-slate-300 text-blue-500 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">
                  启用预警
                </span>
              </label>
            </div>
          </div>
        </form>
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving || !formData.name.trim()}
            className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving && <RefreshCw size={16} className="animate-spin" />}
            {isSaving ? "保存中..." : "保存"}
          </button>
        </div>
      </div>
    </div>
  );
}
