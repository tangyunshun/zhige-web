"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  MessageSquare,
  Send
} from "lucide-react";
import { resetPasswordAction, sendEmailResetLinkAction } from "@/actions/auth";
import { toast } from "sonner";

type AccountType = "phone" | "email" | "unknown";

interface PasswordStrength {
  level: "weak" | "medium" | "strong";
  message: string;
  color: string;
  bgColor: string;
}

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [account, setAccount] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [error, setError] = useState("");
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("unknown");
  const [accountValid, setAccountValid] = useState<boolean | null>(null);
  
  // 邮箱自动补全
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [showEmailSuggestions, setShowEmailSuggestions] = useState(false);

  // 从 URL 参数获取账号
  useEffect(() => {
    const accountFromUrl = searchParams.get("account");
    if (accountFromUrl) {
      const decodedAccount = decodeURIComponent(accountFromUrl);
      setAccount(decodedAccount);
    }
  }, [searchParams]);

  const detectAccountType = (value: string): AccountType => {
    const trimmed = value.trim();
    if (/^1[3-9]\d{9}$/.test(trimmed)) {
      return "phone";
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "email";
    }
    return "unknown";
  };

  const validateAccount = (value: string): { valid: boolean; message: string } => {
    if (!value.trim()) {
      return { valid: false, message: "" };
    }
    const trimmed = value.trim();
    if (/^1[3-9]\d{9}$/.test(trimmed)) {
      return { valid: true, message: "手机号格式正确" };
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { valid: true, message: "邮箱格式正确" };
    }
    return { valid: false, message: "请输入正确的手机号或邮箱" };
  };

  // 处理账号输入变化（包含邮箱自动补全）
  const handleAccountChange = (value: string) => {
    setAccount(value);
    setError("");
    
    // 邮箱自动补全逻辑
    if (value.includes("@")) {
      const emailPrefix = value.split("@")[0];
      const commonEmailDomains = [
        "qq.com",
        "163.com",
        "gmail.com",
        "126.com",
        "sina.com",
      ];
      const suggestions = commonEmailDomains.map(
        (domain) => `${emailPrefix}@${domain}`,
      );
      setEmailSuggestions(suggestions);
      setShowEmailSuggestions(true);
    } else {
      setShowEmailSuggestions(false);
      setEmailSuggestions([]);
    }
  };

  useEffect(() => {
    setAccountType(detectAccountType(account));
    if (account.trim()) {
      const result = validateAccount(account);
      setAccountValid(result.valid);
    } else {
      setAccountValid(null);
    }
  }, [account]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const getPasswordStrength = (pwd: string): PasswordStrength => {
    if (!pwd) {
      return { level: "weak", message: "", color: "text-slate-400", bgColor: "bg-slate-100" };
    }
    if (pwd.length < 6) {
      return { level: "weak", message: "密码太短", color: "text-red-500", bgColor: "bg-red-50" };
    }
    const hasLower = /[a-z]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    const score = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
    
    if (score <= 1) {
      return { level: "weak", message: "密码强度：弱", color: "text-red-500", bgColor: "bg-red-50" };
    }
    if (score === 2) {
      return { level: "medium", message: "密码强度：中", color: "text-yellow-500", bgColor: "bg-yellow-50" };
    }
    return { level: "strong", message: "密码强度：强", color: "text-green-500", bgColor: "bg-green-50" };
  };

  const passwordStrength = getPasswordStrength(password);

  // 发送验证码（仅手机号）
  const handleSendCode = () => {
    if (!account.trim()) {
      toast.error("请输入账号");
      return;
    }
    if (accountType !== "phone") {
      toast.error("请输入正确的手机号");
      return;
    }
    
    toast.success("验证码已发送至您的手机");
    setCountdown(60);
  };

  // 发送邮件重置链接（仅邮箱）
  const handleSendEmailLink = async () => {
    if (!account.trim()) {
      setError("请输入邮箱地址");
      return;
    }
    if (accountType !== "email") {
      setError("请输入正确的邮箱地址");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("email", account);

      const result = await sendEmailResetLinkAction(formData);

      if (result.success) {
        setIsEmailSent(true);
        toast.success(result.message);
      } else {
        setError(result.message);
        toast.error(result.message);
      }
    } catch (err) {
      setError("发送失败，请稍后再试");
      toast.error("发送失败，请稍后再试");
    } finally {
      setIsLoading(false);
    }
  };

  // 手机号重置密码提交
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!account.trim()) {
      setError("请输入手机号");
      return;
    }
    if (accountType !== "phone") {
      setError("请输入正确的手机号");
      return;
    }
    if (!code.trim()) {
      setError("请输入验证码");
      return;
    }
    if (!password || password.length < 6) {
      setError("新密码至少需要6位字符");
      return;
    }
    if (!confirmPassword) {
      setError("请确认新密码");
      return;
    }
    if (password !== confirmPassword) {
      setError("两次输入的密码不一致");
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("account", account);
      formData.append("code", code);
      formData.append("newPassword", password);

      const result = await resetPasswordAction(formData);

      if (result.success) {
        setIsSuccess(true);
        toast.success(result.message);
        setTimeout(() => {
          router.push(`/?login=true&account=${encodeURIComponent(account)}`);
        }, 3000);
      } else {
        setError(result.message);
        toast.error(result.message);
      }
    } catch (err) {
      setError("操作未能完成，请稍后再试");
      toast.error("操作未能完成，请稍后再试");
    } finally {
      setIsLoading(false);
    }
  };

  const getAccountIcon = () => {
    if (accountType === "phone") return <Phone className="w-3.5 h-3.5 text-slate-400" />;
    if (accountType === "email") return <Mail className="w-3.5 h-3.5 text-slate-400" />;
    return <User className="w-3.5 h-3.5 text-slate-400" />;
  };

  // 邮箱发送成功页面
  if (isEmailSent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-[360px] animate-zoom-in">
          <div className="relative bg-white rounded-[1.5rem] shadow-2xl overflow-hidden">
            <div className="absolute left-0 top-0 z-10 h-1.5 w-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            
            <div className="p-6 text-center pt-8">
              <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-7 h-7 text-green-500" />
              </div>
              <h1 className="text-base font-black text-slate-800 mb-1">邮件已发送</h1>
              <p className="text-sm text-slate-500 mb-2">密码重置链接已发送至</p>
              <p className="text-sm font-bold text-indigo-600 mb-4">{account}</p>
              <p className="text-[10px] text-slate-400 mb-5">请查收邮件并点击链接重置密码<br/>链接有效期为30分钟</p>
              <div className="space-y-2">
                <button
                  onClick={handleSendEmailLink}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center w-full h-10 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg hover:bg-indigo-100 transition-all disabled:opacity-70"
                >
                  {isLoading ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600/30 border-t-indigo-600"></div>
                  ) : (
                    "重新发送"
                  )}
                </button>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center w-full h-10 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold rounded-lg shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 transition-all"
                >
                  返回登录
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 手机号重置成功页面
  if (isSuccess) {
    const loginUrl = `/?login=true&account=${encodeURIComponent(account)}`;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-[360px] animate-zoom-in">
          <div className="relative bg-white rounded-[1.5rem] shadow-2xl overflow-hidden">
            <div className="absolute left-0 top-0 z-10 h-1.5 w-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            
            <div className="p-6 text-center pt-8">
              <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7 text-green-500" />
              </div>
              <h1 className="text-base font-black text-slate-800 mb-1">重置成功</h1>
              <p className="text-sm text-slate-500 mb-2">密码已更新，请使用新密码登录</p>
              <p className="text-[10px] text-slate-400 mb-5">3秒后自动跳转到登录页面...</p>
              <Link
                href={loginUrl}
                className="inline-flex items-center justify-center w-full h-10 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold rounded-lg shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 transition-all"
              >
                立即登录
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[360px] animate-zoom-in">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-slate-500 hover:text-indigo-600 transition-colors text-xs mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          返回登录
        </Link>

        <div className="relative bg-white rounded-[1.5rem] shadow-2xl overflow-hidden">
          <div className="absolute left-0 top-0 z-10 h-1.5 w-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>
          
          <div className="p-5 pt-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/30">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-base font-black text-slate-800 mb-0.5">重置密码</h1>
            <p className="text-[10px] text-slate-500 mb-4">
              {accountType === "email" ? "我们将向您的邮箱发送重置链接" : "验证身份后设置新密码"}
            </p>

            <form onSubmit={accountType === "email" ? (e) => { e.preventDefault(); handleSendEmailLink(); } : handlePhoneSubmit} className="text-left space-y-3">
              {/* 账号输入框 */}
              <div className="relative">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    {getAccountIcon()}
                  </div>
                  <input
                    type="text"
                    value={account}
                    onChange={(e) => handleAccountChange(e.target.value)}
                    placeholder="手机号 / 邮箱"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    disabled={isLoading}
                  />
                </div>
                
                {/* 邮箱自动补全下拉列表 */}
                {showEmailSuggestions && emailSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                    {emailSuggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => {
                          setAccount(suggestion);
                          handleAccountChange(suggestion);
                          setShowEmailSuggestions(false);
                          setEmailSuggestions([]);
                        }}
                        className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
                
                {account && accountValid !== null && (
                  <div className={`mt-1 flex items-center justify-center gap-1 rounded p-1 text-[10px] ${accountValid ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500"}`}>
                    {accountValid ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                    {accountValid 
                      ? (accountType === "phone" 
                          ? "手机号格式正确" 
                          : accountType === "email" 
                            ? "邮箱格式正确" 
                            : "格式正确")
                      : "请输入正确的手机号或邮箱"}
                  </div>
                )}
              </div>

              {/* 手机号：显示验证码输入框 */}
              {accountType === "phone" && (
                <div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="验证码"
                        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        disabled={isLoading}
                        maxLength={6}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendCode}
                      disabled={countdown > 0 || isLoading || accountType !== "phone"}
                      className="h-10 min-w-[80px] whitespace-nowrap rounded-lg bg-indigo-50 px-3 text-xs font-medium text-indigo-600 transition-all hover:bg-indigo-100 disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      {countdown > 0 ? `${countdown}s后重发` : "获取验证码"}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 text-center">测试验证码：123456</p>
                </div>
              )}

              {/* 手机号：显示密码输入框 */}
              {accountType === "phone" && (
                <>
                  <div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="新密码（至少6位）"
                        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {password && (
                      <div className={`mt-1 text-[10px] ${passwordStrength.color}`}>
                        {passwordStrength.message}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="确认新密码"
                        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {confirmPassword && password !== confirmPassword && (
                      <div className="mt-1 flex items-center justify-center gap-1 rounded bg-red-50 p-1 text-[10px] text-red-500">
                        <AlertCircle size={10} /> 两次密码不一致
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* 邮箱：显示提示信息 */}
              {accountType === "email" && (
                <div className="rounded-lg bg-blue-50 p-3 text-center">
                  <Mail className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                  <p className="text-[10px] text-blue-600">点击按钮后，我们将向您的邮箱发送密码重置链接</p>
                </div>
              )}

              {error && (
                <div className="flex items-center justify-center gap-1 rounded bg-red-50 p-1 text-[9px] text-red-500">
                  <AlertCircle size={9} /> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || accountType === "unknown"}
                className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 hover:shadow-indigo-500/50 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                ) : accountType === "email" ? (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    发送重置链接
                  </>
                ) : (
                  "确认重置"
                )}
              </button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="h-[1px] flex-1 bg-slate-100"></div>
              <span className="text-[10px] font-bold text-slate-500">其他</span>
              <div className="h-[1px] flex-1 bg-slate-100"></div>
            </div>

            <p className="text-center text-slate-500 text-xs">
              想起密码？{" "}
              <Link href="/?login=true" className="font-bold text-indigo-600 hover:text-indigo-700">
                直接登录
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
