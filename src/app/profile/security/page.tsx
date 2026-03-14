"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  Clock,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Loader2,
  Lock,
  Eye,
  EyeOff,
  X,
  Smartphone,
  Mail,
  History,
  Monitor,
  ShieldAlert,
  Fingerprint,
  FileText,
  Package,
  Wallet,
  Coins,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { getUserProfile } from "@/actions/profile";
import { getCurrentUser } from "@/actions/user";
import {
  deleteAccountAction,
  cancelAccountDeletionAction,
  changePasswordAction,
  logoutAction,
} from "@/actions/auth";
import {
  getLoginDevices,
  getLoginLogs,
  checkAccountDeletion,
  getSecurityScore,
  kickDevice,
  toggle2FA,
} from "@/actions/security";

// 账号状态类型
type AccountStatus = "active" | "pending_deletion" | "deleted";

// 安全评分项
type SecurityItem = {
  name: string;
  status: boolean;
  score: number;
};

// 登录设备
type Device = {
  id: string;
  deviceName: string;
  ip: string;
  location: string;
  lastActive: string;
  isActive: boolean;
  isCurrent: boolean;
};

// 登录日志
type LoginLog = {
  id: string;
  time: string;
  ip: string;
  location: string;
  device: string;
  status: "success" | "failed";
};

// 注销检查结果
type DeletionCheck = {
  hasPosts: boolean;
  postsCount: number;
  hasResources: boolean;
  resourcesCount: number;
  hasPurchases: boolean;
  purchasesCount: number;
  hasFavorites: boolean;
  favoritesCount: number;
  hasDownloadRecords: boolean;
  downloadRecordsCount: number;
  hasBalance: boolean;
  hasPoints: boolean;
  points: number;
  canDelete: boolean;
  warnings: string[];
};

export default function SecurityPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [accountStatus, setAccountStatus] = useState<AccountStatus>("active");
  const [userRole, setUserRole] = useState<string>("");

  // 安全评分
  const [securityScore, setSecurityScore] = useState(0);
  const [securityItems, setSecurityItems] = useState<SecurityItem[]>([]);
  const [securityLevel, setSecurityLevel] = useState("低");

  // 登录设备
  const [devices, setDevices] = useState<Device[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(false);

  // 登录日志
  const [loginLogs, setLoginLogs] = useState<LoginLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  // 弹窗状态
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDevicesModal, setShowDevicesModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [showScoreRulesModal, setShowScoreRulesModal] = useState(false);
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);

  // 修改密码状态
  const [passwordMode, setPasswordMode] = useState<"remember" | "forget">(
    "remember",
  );
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    phone: "",
    code: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [changingPassword, setChangingPassword] = useState(false);
  const [logoutCountdown, setLogoutCountdown] = useState(0);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // 注销检查
  const [deletionCheck, setDeletionCheck] = useState<DeletionCheck | null>(
    null,
  );
  const [checkingDeletion, setCheckingDeletion] = useState(false);
  const [deletionStep, setDeletionStep] = useState(0); // 0: 未开始, 1: 检查中, 2: 检查完成
  const [checkingItem, setCheckingItem] = useState("");

  // 加载用户数据
  useEffect(() => {
    loadUserData();
  }, []);

  // 倒计时
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(
      () => setCountdown((prev) => (prev <= 1 ? 0 : prev - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    if (logoutCountdown <= 0) return;
    const timer = setInterval(
      () => setLogoutCountdown((prev) => (prev <= 1 ? 0 : prev - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, [logoutCountdown]);

  useEffect(() => {
    if (logoutCountdown === 0 && showLogoutModal) {
      setTimeout(() => handleLogoutAndRedirect(), 0);
    }
  }, [logoutCountdown, showLogoutModal]);

  const loadUserData = async () => {
    try {
      const res = await getUserProfile();
      if (res.success && res.data) {
        setUserRole((res.data as any).role || "");

        // 检查注销状态
        if (res.data.deletionRequestedAt) {
          setAccountStatus("pending_deletion");
        }

        // 获取双重验证状态
        setTwoFAEnabled(res.data.twoFAEnabled || false);

        // 获取安全评分
        const scoreRes = await getSecurityScore();
        if (scoreRes.success && scoreRes.data) {
          setSecurityScore(scoreRes.data.score);
          setSecurityItems(scoreRes.data.items);
          setSecurityLevel(scoreRes.data.level);
        }
      }
    } catch (error) {
      console.error("加载用户数据失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadDevices = async () => {
    setDevicesLoading(true);
    try {
      const res = await getLoginDevices();
      if (res.success && res.data) {
        setDevices(res.data);
      }
    } catch (error) {
      console.error("加载设备失败:", error);
    } finally {
      setDevicesLoading(false);
    }
  };

  const loadLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await getLoginLogs();
      if (res.success && res.data) {
        setLoginLogs(res.data);
      }
    } catch (error) {
      console.error("加载日志失败:", error);
    } finally {
      setLogsLoading(false);
    }
  };

  const handleLogoutAndRedirect = async () => {
    try {
      localStorage.removeItem("zhige_user");
      localStorage.removeItem("zhige_token");
      await logoutAction();
      router.push("/?login=true");
    } catch (error) {
      router.push("/?login=true");
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("两次输入的密码不一致");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error("新密码至少需要6位");
      return;
    }

    setChangingPassword(true);
    try {
      const formData = new FormData();
      formData.set("mode", passwordMode);
      if (passwordMode === "remember") {
        formData.set("currentPassword", passwordForm.currentPassword);
      } else {
        formData.set("phone", passwordForm.phone);
        formData.set("code", passwordForm.code);
      }
      formData.set("newPassword", passwordForm.newPassword);

      const result = await changePasswordAction(formData);
      if (result.success) {
        toast.success("密码修改成功！");
        setShowPasswordModal(false);
        setLogoutCountdown(3);
        setShowLogoutModal(true);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("修改密码失败");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleSendCode = () => {
    if (!passwordForm.phone || !/^1[3-9]\d{9}$/.test(passwordForm.phone)) {
      toast.error("请输入正确的手机号");
      return;
    }
    setCountdown(60);
    toast.success("验证码已发送");
  };

  const handleKickDevice = async (deviceId: string) => {
    const res = await kickDevice(deviceId);
    if (res.success) {
      setDevices(devices.filter((d) => d.id !== deviceId));
      toast.success("设备已踢出");
    } else {
      toast.error(res.message);
    }
  };

  const handleToggle2FA = async () => {
    const res = await toggle2FA(!twoFAEnabled);
    if (res.success) {
      setTwoFAEnabled(!twoFAEnabled);
      toast.success(res.message);
      setShow2FAModal(false);
    } else {
      toast.error(res.message);
    }
  };

  // 注销检查流程
  const startDeletionCheck = async () => {
    setDeletionStep(1);
    setCheckingDeletion(true);
    setDeletionCheck(null);

    // 模拟逐项检查
    const checkItems = [
      "用户信息",
      "发布内容",
      "资源文件",
      "交易记录",
      "账户余额",
    ];
    for (let i = 0; i < checkItems.length; i++) {
      setCheckingItem(checkItems[i]);
      await new Promise((r) => setTimeout(r, 500));
    }

    try {
      const res = await checkAccountDeletion();
      if (res.success && res.data) {
        setDeletionCheck({
          ...res.data,
          warnings: res.data.warnings.filter(
            (w: string | null) => w !== null,
          ) as string[],
        });
        setDeletionStep(2);
      } else {
        toast.error(res.message);
        setDeletionStep(0);
      }
    } catch (error) {
      toast.error("检查失败");
      setDeletionStep(0);
    } finally {
      setCheckingDeletion(false);
    }
  };

  const handleConfirmDeletion = async () => {
    const formData = new FormData();
    // 从后端获取正确的用户 ID
    const currentUserRes = await getCurrentUser();
    if (!currentUserRes.success || !currentUserRes.user) {
      toast.error("获取用户信息失败，请重新登录");
      return;
    }
    const currentUserId = currentUserRes.user.id;
    
    formData.set("userId", currentUserId);
    const result = await deleteAccountAction(formData);
    if (result.success) {
      toast.success("注销申请已提交，7天后生效");
      setAccountStatus("pending_deletion");
      setShowDeleteModal(false);
      setDeletionStep(0);
    } else {
      toast.error(result.message);
    }
  };

  const handleCancelDeletion = async () => {
    const res = await cancelAccountDeletionAction(new FormData());
    if (res.success) {
      toast.success("已撤销注销申请");
      setAccountStatus("active");
    } else {
      toast.error(res.message);
    }
  };

  const getScoreColor = () => {
    if (securityScore >= 80)
      return { text: "text-emerald-500", bg: "bg-emerald-500" };
    if (securityScore >= 50)
      return { text: "text-amber-500", bg: "bg-amber-500" };
    return { text: "text-rose-500", bg: "bg-rose-500" };
  };

  const scoreColor = getScoreColor();

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-5 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/profile/settings')}
              className="rounded-full p-1.5 hover:bg-white/10 transition"
              aria-label="返回设置"
            >
              <ChevronRight className="h-5 w-5 rotate-180 text-white" />
            </button>
            <div>
              <h1 className="text-xl font-black">账号安全</h1>
              <p className="mt-0.5 text-xs text-indigo-100">保护您的账号安全</p>
            </div>
          </div>
          <Shield className="h-12 w-12 text-white/20" />
        </div>
      </div>

      {/* 安全评分卡片 */}
      {accountStatus === "active" && (
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="fill-none stroke-slate-100"
                  strokeWidth="3"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={`fill-none ${scoreColor.bg}`}
                  strokeWidth="3"
                  strokeDasharray={`${securityScore}, 100`}
                  strokeLinecap="round"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span
                className={`absolute text-sm font-black ${scoreColor.text}`}
              >
                {securityScore}
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-800">安全评分</h3>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${scoreColor.bg} text-white`}
                >
                  {securityLevel}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {securityScore < 100
                  ? "完善安全设置，提升账号保护等级"
                  : "您的账号安全等级很高！"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {securityItems.map((item) => (
                  <span
                    key={item.name}
                    className={`rounded px-1.5 py-0.5 text-[10px] ${item.status ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-400"}`}
                  >
                    {item.status ? "✓" : "○"} {item.name}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => setShowScoreRulesModal(true)}
              className="shrink-0 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-100"
            >
              查看规则
            </button>
          </div>
        </div>
      )}

      {/* 注销申请中提示 */}
      {accountStatus === "pending_deletion" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div className="flex-1">
              <h3 className="text-sm font-bold text-amber-900">注销申请中</h3>
              <p className="mt-0.5 text-xs text-amber-700">
                账号将于 <span className="font-bold">7天后</span>{" "}
                被删除，期间可撤销
              </p>
              <button
                onClick={handleCancelDeletion}
                className="mt-2 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-amber-600 shadow-sm hover:bg-amber-100"
              >
                撤销申请
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 安全功能列表 */}
      {accountStatus === "active" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* 修改密码 */}
          <div
            onClick={() => setShowPasswordModal(true)}
            className="group cursor-pointer rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
                <Lock size={18} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-800">修改密码</h3>
                <p className="text-[10px] text-slate-500">定期更换更安全</p>
              </div>
              <ChevronRight
                size={16}
                className="text-slate-300 group-hover:text-indigo-400"
              />
            </div>
          </div>

          {/* 登录设备 */}
          <div
            onClick={() => {
              loadDevices();
              setShowDevicesModal(true);
            }}
            className="group cursor-pointer rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500">
                <Monitor size={18} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-800">登录设备</h3>
                <p className="text-[10px] text-slate-500">管理在线设备</p>
              </div>
              <ChevronRight
                size={16}
                className="text-slate-300 group-hover:text-indigo-400"
              />
            </div>
          </div>

          {/* 登录日志 */}
          <div
            onClick={() => {
              loadLogs();
              setShowLogsModal(true);
            }}
            className="group cursor-pointer rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-500">
                <History size={18} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-800">登录日志</h3>
                <p className="text-[10px] text-slate-500">查看登录记录</p>
              </div>
              <ChevronRight
                size={16}
                className="text-slate-300 group-hover:text-indigo-400"
              />
            </div>
          </div>

          {/* 双重验证 */}
          <div
            onClick={() => setShow2FAModal(true)}
            className="group cursor-pointer rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-500">
                <Fingerprint size={18} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-800">双重验证</h3>
                <p className="text-[10px] text-slate-500">
                  {twoFAEnabled ? "已开启" : "未开启"}
                </p>
              </div>
              <div
                className={`h-2 w-2 rounded-full ${twoFAEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
              />
            </div>
          </div>

          {/* 手机绑定 */}
          <div className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
                <Smartphone size={18} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-blue-700">手机绑定</h3>
                <p className="text-[10px] text-blue-500">在个人设置中修改</p>
              </div>
            </div>
          </div>

          {/* 邮箱绑定 */}
          <div className="rounded-xl border border-green-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-500">
                <Mail size={18} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-green-700">邮箱绑定</h3>
                <p className="text-[10px] text-green-500">在个人设置中修改</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 危险区域 */}
      {accountStatus === "active" && (
        <div className="rounded-xl border border-rose-100 bg-rose-50/30 p-4">
          <h3 className="mb-3 text-xs font-bold uppercase text-rose-400">
            危险区域
          </h3>
          <div
            onClick={() => {
              if (userRole === "admin" || userRole === "super_admin") {
                toast.error("管理员和超级管理员账号不可注销");
              } else {
                setDeletionStep(0);
                setShowDeleteModal(true);
              }
            }}
            className={`group cursor-pointer rounded-xl border bg-white p-4 shadow-sm transition-all ${userRole === "admin" || userRole === "super_admin" ? "cursor-not-allowed border-slate-200 opacity-50" : "border-rose-200 hover:border-rose-300 hover:shadow-md"}`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                <XCircle size={18} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-rose-700">注销账号</h3>
                <p className="text-[10px] text-rose-500">
                  {userRole === "admin" || userRole === "super_admin"
                    ? "管理员账号不可注销"
                    : "永久删除账号及所有数据"}
                </p>
              </div>
              <ChevronRight size={16} className="text-rose-300" />
            </div>
          </div>
        </div>
      )}

      {/* 修改密码弹窗 */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setShowPasswordModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowPasswordModal(false)}
              className="absolute right-3 top-3 rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
            <div className="p-5">
              <div className="mb-4 text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                  <Lock className="text-indigo-600" size={18} />
                </div>
                <h3 className="text-base font-bold">修改密码</h3>
              </div>
              <div className="mb-3 flex rounded-lg bg-slate-100 p-1">
                <button
                  onClick={() => setPasswordMode("remember")}
                  className={`flex-1 rounded-md py-1 text-xs font-medium transition-all ${passwordMode === "remember" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"}`}
                >
                  记得密码
                </button>
                <button
                  onClick={() => setPasswordMode("forget")}
                  className={`flex-1 rounded-md py-1 text-xs font-medium transition-all ${passwordMode === "forget" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"}`}
                >
                  忘记密码
                </button>
              </div>
              <div className="space-y-3">
                {passwordMode === "remember" ? (
                  <div>
                    <label className="mb-1 block text-xs text-slate-600">
                      当前密码
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            currentPassword: e.target.value,
                          })
                        }
                        className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="输入当前密码"
                      />
                      <button
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showCurrentPassword ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="mb-1 block text-xs text-slate-600">
                        手机号
                      </label>
                      <input
                        type="tel"
                        value={passwordForm.phone}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            phone: e.target.value,
                          })
                        }
                        className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="输入绑定手机号"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-600">
                        验证码
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={passwordForm.code}
                          onChange={(e) =>
                            setPasswordForm({
                              ...passwordForm,
                              code: e.target.value,
                            })
                          }
                          className="h-9 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          placeholder="输入验证码"
                        />
                        <button
                          onClick={handleSendCode}
                          disabled={countdown > 0}
                          className="h-9 rounded-lg bg-indigo-50 px-3 text-xs font-bold text-indigo-600 disabled:opacity-50"
                        >
                          {countdown > 0 ? `${countdown}s` : "获取"}
                        </button>
                      </div>
                    </div>
                  </>
                )}
                <div>
                  <label className="mb-1 block text-xs text-slate-600">
                    新密码
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-500"
                      placeholder="至少6位"
                    />
                    <button
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showNewPassword ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-600">
                    确认密码
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-500"
                    placeholder="再次输入新密码"
                  />
                </div>
                <button
                  onClick={handleChangePassword}
                  disabled={changingPassword}
                  className="mt-2 h-9 w-full rounded-lg bg-indigo-600 text-sm font-bold text-white transition-all hover:bg-indigo-700 disabled:opacity-50"
                >
                  {changingPassword ? (
                    <Loader2 size={16} className="mx-auto animate-spin" />
                  ) : (
                    "确认修改"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 登录设备弹窗 */}
      {showDevicesModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setShowDevicesModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowDevicesModal(false)}
              className="absolute right-3 top-3 rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
            <div className="p-5">
              <div className="mb-4 text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                  <Monitor className="text-emerald-600" size={18} />
                </div>
                <h3 className="text-base font-bold">登录设备</h3>
                <p className="text-xs text-slate-500">管理您的在线设备</p>
              </div>
              {devicesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
                </div>
              ) : devices.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  暂无登录设备记录
                </div>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {devices.map((device) => (
                    <div
                      key={device.id}
                      className="flex items-center gap-3 rounded-lg border border-slate-100 p-3"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50">
                        <Monitor size={14} className="text-slate-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-slate-700">
                          {device.deviceName}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {device.location} · {device.lastActive}
                        </p>
                      </div>
                      {device.isCurrent ? (
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">
                          当前
                        </span>
                      ) : (
                        <button
                          onClick={() => handleKickDevice(device.id)}
                          className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 hover:bg-rose-100"
                        >
                          踢出
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 登录日志弹窗 */}
      {showLogsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setShowLogsModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowLogsModal(false)}
              className="absolute right-3 top-3 rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
            <div className="p-5">
              <div className="mb-4 text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                  <History className="text-amber-600" size={18} />
                </div>
                <h3 className="text-base font-bold">登录日志</h3>
                <p className="text-xs text-slate-500">最近登录记录</p>
              </div>
              {logsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
                </div>
              ) : loginLogs.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  暂无登录记录
                </div>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {loginLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-lg border border-slate-100 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          {log.device}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${log.status === "success" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}
                        >
                          {log.status === "success" ? "成功" : "失败"}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {log.time}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {log.location} · IP: {log.ip}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 双重验证弹窗 */}
      {show2FAModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setShow2FAModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShow2FAModal(false)}
              className="absolute right-3 top-3 rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
            <div className="p-5 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                <Fingerprint className="text-purple-600" size={22} />
              </div>
              <h3 className="text-base font-bold">双重验证</h3>
              <p className="mt-1 text-xs text-slate-500">
                {twoFAEnabled
                  ? "关闭后，登录时不再需要额外验证"
                  : "开启双重验证，提升账号安全性"}
              </p>
              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-left">
                <p className="text-xs text-slate-600">开启后：</p>
                <ul className="mt-1 space-y-1 text-[10px] text-slate-500">
                  <li>• 登录时需要手机验证码</li>
                  <li>• 新设备登录需要验证</li>
                  <li>• 修改密码需要验证</li>
                </ul>
              </div>
              <button
                onClick={handleToggle2FA}
                className={`mt-4 h-9 w-full rounded-lg text-sm font-bold text-white transition-all ${twoFAEnabled ? "bg-slate-400 hover:bg-slate-500" : "bg-purple-600 hover:bg-purple-700"}`}
              >
                {twoFAEnabled ? "关闭双重验证" : "开启双重验证"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 注销账号弹窗 - 可视化检测流程 */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (deletionStep === 0) setShowDeleteModal(false);
          }}
        >
          <div
            className="relative w-full max-w-md rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                if (deletionStep === 0) setShowDeleteModal(false);
              }}
              className={`absolute right-3 top-3 rounded-full p-1 text-slate-400 hover:bg-slate-100 ${deletionStep !== 0 ? "hidden" : ""}`}
            >
              <X size={16} />
            </button>
            <div className="p-5">
              {/* 步骤0: 初始状态 */}
              {deletionStep === 0 && (
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100">
                    <ShieldAlert className="text-rose-600" size={22} />
                  </div>
                  <h3 className="text-base font-bold text-rose-700">
                    注销账号
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    此操作将永久删除您的账号和所有数据
                  </p>
                  <button
                    onClick={startDeletionCheck}
                    className="mt-4 h-9 w-full rounded-lg bg-rose-600 text-sm font-bold text-white hover:bg-rose-700"
                  >
                    开始检测账号状态
                  </button>
                </div>
              )}

              {/* 步骤1: 检测中 */}
              {deletionStep === 1 && (
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
                    <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800">
                    正在检测账号状态
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    请稍候，正在检查您的账号数据...
                  </p>

                  <div className="mt-4 space-y-2">
                    {[
                      "用户信息",
                      "发布内容",
                      "资源文件",
                      "交易记录",
                      "账户余额",
                    ].map((item, index) => {
                      const checkItems = [
                        "用户信息",
                        "发布内容",
                        "资源文件",
                        "交易记录",
                        "账户余额",
                      ];
                      const currentIndex = checkItems.indexOf(checkingItem);
                      const isCompleted = index < currentIndex;
                      const isChecking = checkingItem === item;

                      return (
                        <div
                          key={item}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 ${isCompleted ? "bg-emerald-50" : isChecking ? "bg-indigo-50" : "bg-slate-50"}`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          ) : isChecking ? (
                            <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                          ) : (
                            <div className="h-4 w-4 rounded-full bg-slate-200" />
                          )}
                          <span
                            className={`text-xs ${isCompleted ? "font-medium text-emerald-700" : isChecking ? "font-medium text-indigo-700" : "text-slate-500"}`}
                          >
                            {item}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 步骤2: 检测完成 */}
              {deletionStep === 2 && deletionCheck && (
                <div>
                  <div className="text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                      <ShieldAlert className="text-slate-600" size={22} />
                    </div>
                    <h3 className="text-base font-bold text-slate-800">
                      账号检测结果
                    </h3>
                  </div>

                  <div className="mt-4 space-y-2">
                    {/* 帖子 */}
                    <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="text-slate-400" />
                        <span className="text-xs text-slate-600">
                          发布的帖子
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold ${deletionCheck.hasPosts ? "text-amber-500" : "text-slate-400"}`}
                      >
                        {deletionCheck.postsCount} 篇{" "}
                        {deletionCheck.hasPosts && "将被删除"}
                      </span>
                    </div>

                    {/* 资源 */}
                    <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                      <div className="flex items-center gap-2">
                        <Package size={14} className="text-slate-400" />
                        <span className="text-xs text-slate-600">
                          上传的资源
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold ${deletionCheck.hasResources ? "text-amber-500" : "text-slate-400"}`}
                      >
                        {deletionCheck.resourcesCount} 个{" "}
                        {deletionCheck.hasResources && "将被删除"}
                      </span>
                    </div>

                    {/* 收藏 */}
                    <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                      <div className="flex items-center gap-2">
                        <Package size={14} className="text-slate-400" />
                        <span className="text-xs text-slate-600">
                          收藏的资源
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold ${deletionCheck.hasFavorites ? "text-amber-500" : "text-slate-400"}`}
                      >
                        {deletionCheck.favoritesCount} 个{" "}
                        {deletionCheck.hasFavorites && "将被清空"}
                      </span>
                    </div>

                    {/* 经验值 */}
                    <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                      <div className="flex items-center gap-2">
                        <Coins size={14} className="text-slate-400" />
                        <span className="text-xs text-slate-600">经验值</span>
                      </div>
                      <span
                        className={`text-xs font-bold ${deletionCheck.hasPoints ? "text-amber-500" : "text-slate-400"}`}
                      >
                        {deletionCheck.points} XP{" "}
                        {deletionCheck.hasPoints && "将被清零"}
                      </span>
                    </div>

                    {/* 余额 */}
                    <div className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                      <div className="flex items-center gap-2">
                        <Wallet size={14} className="text-slate-400" />
                        <span className="text-xs text-slate-600">账户余额</span>
                      </div>
                      <span
                        className={`text-xs font-bold ${deletionCheck.hasBalance ? "text-rose-500" : "text-emerald-500"}`}
                      >
                        {deletionCheck.hasBalance ? "有余额未提现" : "无余额"}
                      </span>
                    </div>
                  </div>

                  {/* 警告信息 */}
                  {deletionCheck.warnings.length > 0 && (
                    <div className="mt-3 rounded-lg bg-amber-50 p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          size={14}
                          className="mt-0.5 shrink-0 text-amber-500"
                        />
                        <div className="text-xs text-amber-700">
                          {deletionCheck.warnings.map((w, i) => (
                            <p key={i}>• {w}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 操作按钮 */}
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => {
                        setShowDeleteModal(false);
                        setDeletionStep(0);
                      }}
                      className="h-9 flex-1 rounded-lg border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleConfirmDeletion}
                      disabled={!deletionCheck.canDelete}
                      className="h-9 flex-1 rounded-lg bg-rose-600 text-sm font-bold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletionCheck.canDelete ? "确认注销" : "无法注销"}
                    </button>
                  </div>

                  <p className="mt-2 text-center text-[10px] text-slate-400">
                    注销申请提交后，7天内可撤销
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 退出倒计时弹窗 */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xs rounded-xl bg-white p-5 text-center shadow-xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="text-emerald-600" size={24} />
            </div>
            <h3 className="text-base font-bold">密码修改成功</h3>
            <p className="mt-1 text-xs text-slate-500">
              {logoutCountdown}秒后退出登录，请使用新密码重新登录
            </p>
            <button
              onClick={handleLogoutAndRedirect}
              className="mt-4 h-9 w-full rounded-lg bg-indigo-600 text-sm font-bold text-white hover:bg-indigo-700"
            >
              立即退出
            </button>
          </div>
        </div>
      )}

      {/* 安全评分规则弹窗 */}
      {showScoreRulesModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setShowScoreRulesModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-indigo-500" />
                <h3 className="text-base font-bold text-slate-800">
                  安全评分规则
                </h3>
              </div>
              <button
                onClick={() => setShowScoreRulesModal(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-4">
              <div className="mb-4 rounded-lg bg-indigo-50 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-600">当前评分</div>
                    <div className="text-2xl font-black text-indigo-600">
                      {securityScore}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-600">满分</div>
                    <div className="text-2xl font-black text-slate-400">
                      100
                    </div>
                  </div>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full bg-indigo-500 transition-all"
                    style={{ width: `${securityScore}%` }}
                  />
                </div>
              </div>

              <h4 className="mb-3 text-sm font-bold text-slate-700">
                评分项目说明
              </h4>
              <div className="space-y-3">
                {securityItems.map((item) => (
                  <div
                    key={item.name}
                    className={`rounded-lg border p-3 ${item.status ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-slate-50"}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {item.status ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-slate-300" />
                        )}
                        <span
                          className={`text-sm font-bold ${item.status ? "text-emerald-700" : "text-slate-500"}`}
                        >
                          {item.name}
                        </span>
                      </div>
                      <span
                        className={`text-sm font-black ${item.status ? "text-emerald-600" : "text-slate-400"}`}
                      >
                        +{item.score}分
                      </span>
                    </div>
                    {item.name && (
                      <p className="mt-1.5 text-xs text-slate-500">
                        {item.name}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-lg bg-amber-50 p-3">
                <h4 className="mb-2 text-xs font-bold text-amber-700">
                  安全等级说明
                </h4>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-slate-600">
                      <strong>80-100分：</strong>安全等级高，账号保护完善
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-amber-500" />
                    <span className="text-slate-600">
                      <strong>50-79分：</strong>安全等级中，建议完善安全设置
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-rose-500" />
                    <span className="text-slate-600">
                      <strong>0-49分：</strong>安全等级低，请尽快完善安全设置
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-slate-50 p-3">
                <h4 className="mb-2 text-xs font-bold text-slate-700">
                  提升安全评分建议
                </h4>
                <ul className="space-y-1 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    <span>绑定手机号和邮箱，方便找回密码</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    <span>开启双重验证，增加登录安全性</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    <span>定期检查登录设备，及时踢出异常设备</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    <span>绑定社交账号，提升账号安全性</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
