"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  X,
  Check,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  QrCode,
  Briefcase,
  Wallet,
  ArrowUpRight,
  ArrowLeft,
} from "lucide-react";

// 引入后端逻辑
import { registerAction, loginAction, socialLoginAction } from "@/actions/auth";
import { completeOnboarding } from "@/actions/profile";
import { useAuth } from "@/components/auth/AuthProvider";

// 定义用户类型
type UserType = {
  username: string;
  role: string;
  token?: string;
  id: string;
  avatarColor?: string;
  job?: string;
  bio?: string;
  avatar?: string | null;
  nickname?: string;
  level?: number;
  email?: string;
};

// 安全存储用户信息到 localStorage（避免配额超限）
const safeSetUserToStorage = (user: any) => {
  const minimalUser = {
    id: user.id,
    username: user.username,
    role: user.role,
    avatar: user.avatar,
    nickname: user.nickname,
    level: user.level,
    token: user.token,
  };
  try {
    localStorage.setItem("zhige_user", JSON.stringify(minimalUser));
  } catch (e) {
    console.warn("localStorage 存储失败，清理旧数据:", e);
    localStorage.removeItem("zhige_user");
    localStorage.removeItem("zhige_token");
    try {
      localStorage.setItem("zhige_user", JSON.stringify(minimalUser));
    } catch (e2) {
      console.warn("localStorage 仍然存储失败:", e2);
    }
  }
};

export function SharedLoginModal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user } = useAuth();

  console.log("SharedLoginModal - user 状态:", user);

  // --- 弹窗状态管理 ---
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const isLoginOpenRef = useRef(isLoginOpen);
  const [authType, setAuthType] = useState<"login" | "register" | "forgot">(
    "login",
  );
  const [authStep, setAuthStep] = useState<"form" | "onboarding">("form");
  const [forgotStep, setForgotStep] = useState<1 | 2 | 3>(1);
  const [loginMethod, setLoginMethod] = useState<"form" | "wechat" | "qq">(
    "form",
  );
  const [loginMode, setLoginMode] = useState<"password" | "sms">("password");
  const [registerLoginMode, setRegisterLoginMode] = useState<
    "password" | "sms"
  >("password");
  const [isLoading, setIsLoading] = useState(false);

  // 同步 ref 和 state
  useEffect(() => {
    isLoginOpenRef.current = isLoginOpen;
  }, [isLoginOpen]);

  // --- 表单状态 ---
  const [formData, setFormData] = useState({
    username: "",
    account: "",
    password: "",
    confirmPassword: "",
    phone: "",
    code: "",
    rememberMe: false,
    agreement: false,
  });
  const [forgotCountdown, setForgotCountdown] = useState(0);
  const [forgotCodeSent, setForgotCodeSent] = useState(false); // 是否已发送验证码
  const [loginVerificationCode, setLoginVerificationCode] =
    useState<string>(""); // 登录页的验证码
  const [registerVerificationCode, setRegisterVerificationCode] =
    useState<string>(""); // 注册页的验证码
  const [resetSuccessCountdown, setResetSuccessCountdown] = useState(0); // 重置密码成功后的倒计时
  const [validation, setValidation] = useState({
    username: { valid: false, message: "" },
    account: { valid: false, message: "" },
    password: { valid: false, message: "" },
    confirmPassword: { valid: false, message: "" },
  });
  const [passwordStrength, setPasswordStrength] = useState({
    strength: "weak",
    message: "",
  });
  const [smsCode, setSmsCode] = useState("");
  const [registerSmsCode, setRegisterSmsCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [registerCountdown, setRegisterCountdown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showEmailSuggestions, setShowEmailSuggestions] = useState(false);
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [accountLocked, setAccountLocked] = useState(false);
  const [lockEndTime, setLockEndTime] = useState(0);
  const [showPasswordResetTip, setShowPasswordResetTip] = useState(false);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [loginAccount, setLoginAccount] = useState<string>(""); // 记录登录页输入的账号
  const [forgotAccountType, setForgotAccountType] = useState<
    "username" | "phone" | "email" | ""
  >(""); // 记录重置密码时的账号类型
  const [forgotValidation, setForgotValidation] = useState<{
    username: { valid: boolean; message: string };
    phone: { valid: boolean; message: string };
  }>({
    username: { valid: false, message: "" },
    phone: { valid: false, message: "" },
  }); // 重置密码页面验证状态
  const [usernameChecked, setUsernameChecked] = useState(false); // 用户名是否已检查
  const [usernameExists, setUsernameExists] = useState(false); // 用户名是否存在
  const [phoneInputType, setPhoneInputType] = useState<"phone" | "email" | "">(
    "",
  ); // 记录当前输入的是手机号还是邮箱
  const [showForgotEmailSuggestions, setShowForgotEmailSuggestions] =
    useState(false); // 重置密码页面是否显示邮箱建议
  const [forgotEmailSuggestions, setForgotEmailSuggestions] = useState<
    string[]
  >([]); // 重置密码页面邮箱建议列表
  const [phoneEmailVerified, setPhoneEmailVerified] = useState(false); // 手机号/邮箱是否已验证
  const [phoneEmailBound, setPhoneEmailBound] = useState(false); // 手机号/邮箱是否已绑定
  const [phoneEmailVerificationMessage, setPhoneEmailVerificationMessage] =
    useState(""); // 验证提示信息
  const [forgotVerificationCode, setForgotVerificationCode] =
    useState<string>(""); // 重置密码页面的验证码

  // --- 完善信息状态 ---
  const [onboardingData, setOnboardingData] = useState({
    job: "",
    bio: "",
  });

  // 计算奖励积分
  const calculateReward = () => {
    let reward = 0;
    if (onboardingData.job) reward += 20;
    if (onboardingData.bio && onboardingData.bio.length >= 10) reward += 30;
    return reward;
  };

  // 监听全局登录弹窗事件
  useEffect(() => {
    console.log("SharedLoginModal - useEffect 执行，开始监听事件");

    // 直接监听事件，不依赖 user 状态
    const handleOpenLoginModal = (e: CustomEvent) => {
      console.log("SharedLoginModal - 收到 openGlobalLoginModal 事件");
      // 检查用户是否已登录，已登录则不打开弹窗
      if (user) {
        console.log("SharedLoginModal - 用户已登录，不打开弹窗");
        return;
      }
      setIsLoginOpen(true);
      setAuthType("login");
      setAuthStep("form");
      setError("");
    };

    // 监听用户退出登录事件
    const handleUserLogout = (e: Event) => {
      // 用户退出登录时，关闭弹窗
      setIsLoginOpen(false);
    };

    window.addEventListener(
      "openGlobalLoginModal",
      handleOpenLoginModal as EventListener,
    );
    window.addEventListener("userLogout", handleUserLogout as EventListener);
    return () => {
      window.removeEventListener(
        "openGlobalLoginModal",
        handleOpenLoginModal as EventListener,
      );
      window.removeEventListener(
        "userLogout",
        handleUserLogout as EventListener,
      );
    };
  }, [user]);

  // 从URL参数读取登录状态和账号
  useEffect(() => {
    const shouldLogin = searchParams.get("login");
    const accountFromUrl = searchParams.get("account");

    if (shouldLogin === "true" && !user) {
      setIsLoginOpen(true);
      setAuthType("login");

      if (accountFromUrl) {
        const decodedAccount = decodeURIComponent(accountFromUrl);
        setFormData((prev) => ({ ...prev, account: decodedAccount }));
      }
    }
  }, [searchParams]);

  // 验证码倒计时
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (registerCountdown > 0) {
      timer = setTimeout(
        () => setRegisterCountdown(registerCountdown - 1),
        1000,
      );
    }
    return () => clearTimeout(timer);
  }, [registerCountdown]);

  // 账号锁定倒计时
  const [remainingTime, setRemainingTime] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (accountLocked && lockEndTime > 0) {
      const updateCountdown = () => {
        const now = Date.now();
        const timeLeft = Math.max(0, Math.ceil((lockEndTime - now) / 1000));
        setRemainingTime(timeLeft);

        if (now >= lockEndTime) {
          setAccountLocked(false);
          setLockEndTime(0);
          setLoginAttempts(0);
          setError("");
          setRemainingTime(0);
        } else {
          timer = setTimeout(updateCountdown, 1000);
        }
      };
      updateCountdown();
    }
    return () => clearTimeout(timer);
  }, [accountLocked, lockEndTime]);

  // 用户登录后关闭弹窗
  useEffect(() => {
    console.log("SharedLoginModal - 检查用户状态和弹窗状态:", {
      user,
      isLoginOpen,
    });
    if (user && isLoginOpen) {
      console.log("SharedLoginModal - 用户已登录，关闭弹窗");
      setIsLoginOpen(false);
    }
  }, [user, isLoginOpen]);

  // 表单输入处理
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "username") {
      if (!value) {
        setValidation((prev) => ({
          ...prev,
          username: { valid: false, message: "" },
        }));
      } else if (value.length < 3) {
        setValidation((prev) => ({
          ...prev,
          username: { valid: false, message: "用户名至少3个字符" },
        }));
      } else if (value.length > 20) {
        setValidation((prev) => ({
          ...prev,
          username: { valid: false, message: "用户名最多20个字符" },
        }));
      } else if (!/^[a-zA-Z0-9_\-@]+$/.test(value)) {
        setValidation((prev) => ({
          ...prev,
          username: {
            valid: false,
            message: "用户名只能包含字母、数字、下划线、连字符和@符号",
          },
        }));
      } else {
        setValidation((prev) => ({
          ...prev,
          username: { valid: true, message: "" },
        }));
      }
    }

    if (field === "account") {
      if (!value) {
        setValidation((prev) => ({
          ...prev,
          account: { valid: false, message: "" },
        }));
      } else if (/^1[3-9]\d{9}$/.test(value)) {
        // 手机号验证：1 开头，第二位 3-9，共 11 位数字
        setValidation((prev) => ({
          ...prev,
          account: { valid: true, message: "" },
        }));
      } else if (value.includes("@")) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(value)) {
          setValidation((prev) => ({
            ...prev,
            account: { valid: true, message: "" },
          }));
        } else {
          const suggestions = [
            "@qq.com",
            "@163.com",
            "@126.com",
            "@gmail.com",
            "@outlook.com",
          ]
            .filter((domain) => value.includes(domain.split("@")[0]))
            .map((domain) => value.split("@")[0] + domain);
          setEmailSuggestions(suggestions);
          setShowEmailSuggestions(true);
          setValidation((prev) => ({
            ...prev,
            account: { valid: false, message: "请输入完整的邮箱地址" },
          }));
        }
      } else if (authType === "login") {
        if (!/^[a-zA-Z0-9_\-@]+$/.test(value)) {
          setValidation((prev) => ({
            ...prev,
            account: {
              valid: false,
              message: "用户名只能包含字母、数字、下划线、连字符和@符号",
            },
          }));
        } else if (value.length < 3) {
          setValidation((prev) => ({
            ...prev,
            account: { valid: false, message: "用户名至少 3 个字符" },
          }));
        } else if (value.length > 20) {
          setValidation((prev) => ({
            ...prev,
            account: { valid: false, message: "用户名最多 20 个字符" },
          }));
        } else {
          setValidation((prev) => ({
            ...prev,
            account: { valid: true, message: "" },
          }));
        }
      } else {
        setValidation((prev) => ({
          ...prev,
          account: { valid: false, message: "请输入有效的手机号或邮箱" },
        }));
      }
    }

    if (field === "password") {
      if (value.length < 6) {
        setValidation((prev) => ({
          ...prev,
          password: { valid: false, message: "密码至少6位" },
        }));
        setPasswordStrength({ strength: "weak", message: "密码强度：弱" });
      } else if (value.length < 8) {
        setValidation((prev) => ({
          ...prev,
          password: { valid: true, message: "" },
        }));
        setPasswordStrength({ strength: "medium", message: "密码强度：中" });
      } else if (
        /[A-Z]/.test(value) &&
        /[0-9]/.test(value) &&
        /[^A-Za-z0-9]/.test(value)
      ) {
        setValidation((prev) => ({
          ...prev,
          password: { valid: true, message: "" },
        }));
        setPasswordStrength({ strength: "strong", message: "密码强度：强" });
      } else {
        setValidation((prev) => ({
          ...prev,
          password: { valid: true, message: "" },
        }));
        setPasswordStrength({ strength: "medium", message: "密码强度：中" });
      }
    }

    if (field === "confirmPassword") {
      if (!value) {
        setValidation((prev) => ({
          ...prev,
          confirmPassword: { valid: false, message: "请确认密码" },
        }));
      } else if (value !== formData.password) {
        setValidation((prev) => ({
          ...prev,
          confirmPassword: { valid: false, message: "两次密码不一致" },
        }));
      } else {
        setValidation((prev) => ({
          ...prev,
          confirmPassword: { valid: true, message: "" },
        }));
      }
    }

    // 重置密码页面验证手机号/邮箱
    if (authType === "forgot" && field === "phone") {
      // 判断输入的是手机号还是邮箱
      const isPhone = /^1[3-9]\d{9}$/.test(value);
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

      if (isPhone) {
        setPhoneInputType("phone");
        setShowForgotEmailSuggestions(false);
        setForgotEmailSuggestions([]);
      } else if (isEmail) {
        setPhoneInputType("email");
        setShowForgotEmailSuggestions(false);
        setForgotEmailSuggestions([]);
      } else if (value.includes("@") && !value.includes(".")) {
        // 正在输入邮箱，但还没输入完整，显示邮箱建议
        setPhoneInputType("email");
        const suggestions = [
          "@qq.com",
          "@163.com",
          "@126.com",
          "@gmail.com",
          "@outlook.com",
        ]
          .filter((domain) => value.includes(domain.split("@")[0]))
          .map((domain) => value.split("@")[0] + domain);
        setForgotEmailSuggestions(suggestions);
        setShowForgotEmailSuggestions(suggestions.length > 0);
      } else if (value && !value.includes("@")) {
        // 可能是手机号
        setPhoneInputType("phone");
        setShowForgotEmailSuggestions(false);
        setForgotEmailSuggestions([]);
      } else {
        setPhoneInputType("");
        setShowForgotEmailSuggestions(false);
        setForgotEmailSuggestions([]);
      }

      validateForgotPhone(value);
    }

    // 重置密码页面验证用户名
    if (authType === "forgot" && field === "username") {
      validateForgotUsername(value);
    }
  };

  // 重置密码页面验证函数
  const validateForgotPhone = (value: string) => {
    if (!value) {
      setForgotValidation((prev) => ({
        ...prev,
        phone: { valid: false, message: "请输入手机号或邮箱" },
      }));
      return false;
    }

    const isPhone = /^1[3-9]\d{9}$/.test(value);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    if (isPhone) {
      setForgotValidation((prev) => ({
        ...prev,
        phone: { valid: true, message: "" },
      }));
      return true;
    } else if (isEmail) {
      setForgotValidation((prev) => ({
        ...prev,
        phone: { valid: true, message: "" },
      }));
      return true;
    } else {
      // 检查是否是正在输入的邮箱（包含@但没有.）
      if (value.includes("@") && !value.includes(".")) {
        setForgotValidation((prev) => ({
          ...prev,
          phone: { valid: true, message: "" },
        }));
        return true;
      }

      setForgotValidation((prev) => ({
        ...prev,
        phone: { valid: false, message: "请输入有效的手机号或邮箱" },
      }));
      return false;
    }
  };

  // 验证手机号/邮箱是否绑定到用户名
  const verifyPhoneEmail = async (username: string, phoneOrEmail: string) => {
    try {
      const response = await fetch("/api/auth/verify-phone-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, phoneOrEmail }),
      });
      const data = await response.json();

      if (data.success) {
        setPhoneEmailVerified(true);
        setPhoneEmailBound(data.bound || false);
        setPhoneEmailVerificationMessage(data.message);
        return {
          valid: true,
          message: data.message,
          bound: data.bound,
          needsBinding: data.needsBinding,
        };
      } else {
        setPhoneEmailVerified(false);
        setPhoneEmailBound(false);
        setPhoneEmailVerificationMessage(data.message || "验证失败");
        return {
          valid: false,
          message: data.message || "验证失败",
          bound: false,
          needsBinding: false,
        };
      }
    } catch (error) {
      console.error("验证手机号/邮箱失败:", error);
      setPhoneEmailVerified(false);
      setPhoneEmailBound(false);
      setPhoneEmailVerificationMessage("网络错误，请重试");
      return {
        valid: false,
        message: "网络错误，请重试",
        bound: false,
        needsBinding: false,
      };
    }
  };

  // 绑定手机号/邮箱到用户名
  const bindPhoneEmail = async (username: string, phoneOrEmail: string) => {
    try {
      const response = await fetch("/api/auth/bind-phone-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, phoneOrEmail }),
      });
      const data = await response.json();

      if (data.success) {
        setPhoneEmailBound(true);
        setPhoneEmailVerificationMessage(data.message);
        return true;
      } else {
        setPhoneEmailBound(false);
        setPhoneEmailVerificationMessage(data.message || "绑定失败");
        return false;
      }
    } catch (error) {
      console.error("绑定手机号/邮箱失败:", error);
      setPhoneEmailBound(false);
      setPhoneEmailVerificationMessage("网络错误，请重试");
      return false;
    }
  };

  // 重置密码页面验证用户名
  const validateForgotUsername = async (value: string, checkExists = false) => {
    if (!value) {
      setForgotValidation((prev) => ({
        ...prev,
        username: { valid: false, message: "请输入用户名" },
      }));
      setUsernameChecked(false);
      setUsernameExists(false);
      return false;
    }

    if (value.length < 3) {
      setForgotValidation((prev) => ({
        ...prev,
        username: { valid: false, message: "用户名至少 3 个字符" },
      }));
      setUsernameChecked(false);
      setUsernameExists(false);
      return false;
    }

    if (value.length > 20) {
      setForgotValidation((prev) => ({
        ...prev,
        username: { valid: false, message: "用户名最多 20 个字符" },
      }));
      setUsernameChecked(false);
      setUsernameExists(false);
      return false;
    }

    // 用户名只能包含字母、数字、下划线、连字符和@符号
    const usernameRegex = /^[a-zA-Z0-9_@-]+$/;
    if (!usernameRegex.test(value)) {
      setForgotValidation((prev) => ({
        ...prev,
        username: {
          valid: false,
          message: "用户名只能包含字母、数字、下划线、连字符和@符号",
        },
      }));
      setUsernameChecked(false);
      setUsernameExists(false);
      return false;
    }

    // 只有在 checkExists 为 true 时才调用 API 检查用户名是否存在
    if (checkExists) {
      try {
        const response = await fetch("/api/auth/check-username", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username: value }),
        });
        const data = await response.json();

        if (data.success) {
          setUsernameChecked(true);
          setUsernameExists(data.exists);

          if (!data.exists) {
            // 用户名不存在，提示用户
            setForgotValidation((prev) => ({
              ...prev,
              username: {
                valid: false,
                message: "该用户名未注册，即将跳转到注册页面",
              },
            }));
            // 延迟跳转，让用户看到提示
            setTimeout(() => {
              setAuthType("register");
              setForgotAccountType("");
              setForgotStep(1);
              setFormData({
                ...formData,
                username: value, // 保留用户名到注册页
                phone: "",
              });
            }, 1500);
            return false;
          }

          // 用户名存在，验证通过
          setForgotValidation((prev) => ({
            ...prev,
            username: { valid: true, message: "" },
          }));
          return true;
        } else {
          setForgotValidation((prev) => ({
            ...prev,
            username: {
              valid: false,
              message: "检查用户名失败，请重试",
            },
          }));
          return false;
        }
      } catch (error) {
        console.error("检查用户名失败:", error);
        setForgotValidation((prev) => ({
          ...prev,
          username: {
            valid: false,
            message: "网络错误，请重试",
          },
        }));
        return false;
      }
    }

    // 不检查存在性，只验证格式
    setForgotValidation((prev) => ({
      ...prev,
      username: { valid: true, message: "" },
    }));
    return true;
  };

  // 发送验证码
  const handleSendSms = async () => {
    const accountInput = document.querySelector(
      'input[name="account"]',
    ) as HTMLInputElement;
    const actualAccount = accountInput?.value || formData.account;

    if (!actualAccount) {
      return setError("请输入手机号");
    }

    if (!/^1[3-9]\d{9}$/.test(actualAccount)) {
      return setError("请输入有效的手机号");
    }

    // 生成 6 位随机验证码
    const code = Math.random().toString().slice(2, 8).padEnd(6, "0");

    if (authType === "login") {
      setLoginVerificationCode(code);
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setRegisterVerificationCode(code);
      setRegisterCountdown(60);
      const timer = setInterval(() => {
        setRegisterCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    // 模拟发送验证码到手机
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(actualAccount);
    toast.success(
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          whiteSpace: "nowrap",
          overflow: "visible",
        }}
      >
        <span>
          [知阁] 验证码已发送至 {actualAccount}
          {isEmail ? "邮箱" : ""}，请注意查收！验证码：
        </span>
        <span style={{ color: "#ef4444", fontWeight: "bold" }}>{code}</span>
      </div>,
      {
        style: {
          minWidth: "auto",
          maxWidth: "none",
          width: "fit-content",
        },
      },
    );
  };

  // 提交登录/注册
  const handleAuthSubmit = async () => {
    setError("");

    const accountInput = document.querySelector(
      'input[name="account"]',
    ) as HTMLInputElement;
    const passwordInput = document.querySelector(
      'input[name="password"]',
    ) as HTMLInputElement;

    const actualAccount = accountInput?.value || formData.account;
    const actualPassword = passwordInput?.value || formData.password;

    if (actualAccount && actualAccount !== formData.account) {
      setFormData((prev) => ({ ...prev, account: actualAccount }));
    }
    if (actualPassword && actualPassword !== formData.password) {
      setFormData((prev) => ({ ...prev, password: actualPassword }));
    }

    if (authType === "login" && !actualAccount) return setError("请输入账号");

    // 检查账号是否被锁定
    if (authType === "login" && accountLocked) {
      // 账号被锁定时，不允许提交登录
      return;
    }

    // 检查是否是同一个账号的登录尝试
    if (authType === "login" && lockEndTime > 0) {
      // 如果账号处于冻结状态，显示冻结界面
      setAccountLocked(true);
      return;
    }

    if (authType === "login") {
      const isPhoneNumber = /^\d{11}$/.test(actualAccount);

      if (isPhoneNumber) {
        if (!smsCode) return setError("请输入验证码");
        if (smsCode.length !== 6) return setError("验证码格式错误");
        // 验证验证码是否正确
        if (smsCode !== loginVerificationCode) {
          return setError("验证码错误，请重试");
        }
      } else {
        if (!actualPassword) return setError("请输入密码");
      }
    } else {
      if (!formData.username) return setError("请输入用户名");
      if (!formData.account) return setError("请输入手机号或邮箱");

      if (registerLoginMode === "sms" && /^\d{11}$/.test(formData.account)) {
        if (!registerSmsCode) return setError("请输入验证码");
        if (registerSmsCode.length !== 6) return setError("验证码格式错误");
        // 验证验证码是否正确
        if (registerSmsCode !== registerVerificationCode) {
          return setError("验证码错误，请重试");
        }
      } else {
        if (!formData.password) return setError("请输入密码");
        if (formData.password.length < 6)
          return setError("密码长度不能少于6位");
        if (!formData.confirmPassword) return setError("请确认密码");
        if (formData.password !== formData.confirmPassword)
          return setError("两次密码不一致");
      }

      if (!formData.agreement) return setError("请阅读并同意用户协议");
    }

    setIsLoading(true);

    try {
      const authFormData = new FormData();
      if (authType === "register") {
        authFormData.append("username", formData.username);
        authFormData.append("account", formData.account);
      } else {
        authFormData.append("username", actualAccount);
      }

      if (authType === "login") {
        const isPhoneNumber = /^\d{11}$/.test(actualAccount);

        if (isPhoneNumber) {
          authFormData.append("smsCode", smsCode);
          authFormData.append("loginMode", "sms");
        } else {
          authFormData.append("password", actualPassword);
          authFormData.append("loginMode", "password");
        }
        authFormData.append("rememberMe", formData.rememberMe.toString());
      } else {
        if (registerLoginMode === "sms" && /^\d{11}$/.test(formData.account)) {
          authFormData.append("smsCode", registerSmsCode);
          authFormData.append("loginMode", "sms");
        } else {
          authFormData.append("password", formData.password);
          authFormData.append("loginMode", "password");
        }
      }

      let result;
      // 调用 Server Actions
      if (authType === "login") {
        result = await loginAction(authFormData);
      } else {
        result = await registerAction(authFormData);
      }

      setIsLoading(false);

      if (result.success) {
        if (authType === "register") {
          toast.success("注册成功！");
          setAuthStep("onboarding");
        } else {
          if (result.user) {
            // 使用正确的 token 格式：userId:role:sessionToken
            const tokenValue = `${result.user.id}:${result.user.role}:${result.user.sessionToken}`;
            const userData: UserType = {
              username: result.user.username,
              role: result.user.role as any,
              token: tokenValue, // 使用真实的 token，不是 mock-token
              id: result.user.id,
              avatarColor: "bg-blue-600",
              avatar: result.user.avatar,
              nickname: result.user.nickname,
              level: result.user.level,
              email: result.user.email || "",
            };
            safeSetUserToStorage(userData);
            // 调用 AuthProvider 的 login 方法，更新全局用户状态
            login(userData);
            setIsLoginOpen(false);

            // 检查是否是密码重置用户
            if (result.user.passwordReset) {
              toast.success("登录成功！", {
                description:
                  "您的账号密码已经被管理员重置，为了账号安全，建议立即修改密码！",
                action: {
                  label: "去修改",
                  onClick: () => {
                    router.push("/profile/security");
                  },
                },
                duration: 10000,
              });
            } else {
              toast.success(result.message);
            }

            // 触发用户登录事件，通知其他组件更新状态
            window.dispatchEvent(new Event("userLogin"));
          }
        }
      } else {
        if (authType === "login") {
          // 根据后端返回的具体错误信息进行处理
          if (result.message === "账号未注册或输入错误") {
            // 明确是账号未注册，直接跳转到注册页面
            setError("系统检测到账号未注册，即将为您跳转到注册页面");
            setTimeout(() => {
              setAuthType("register");
              setError(""); // 清空错误信息
              setFormData((prev) => ({
                ...prev,
                username: prev.account,
                account: "", // 清空账号字段，让用户重新输入
                password: prev.password,
              }));
            }, 1500);
            setLoginAttempts(0); // 重置尝试次数
          } else if (result.message === "密码错误，请重试") {
            // 明确是密码错误，累计尝试次数
            setLoginAttempts((prev) => {
              const newAttempts = prev + 1;
              const remainingAttempts = 5 - newAttempts;

              if (newAttempts >= 5) {
                // 达到5次错误，锁定账号5分钟
                setAccountLocked(true);
                setLockEndTime(Date.now() + 5 * 60 * 1000); // 5分钟
                setError("密码错误次数已用完，账号已被临时冻结5分钟");
                return 0;
              } else {
                // 显示剩余尝试次数
                setError(
                  `密码错误，您还有${remainingAttempts}次尝试机会，5次后账号将被临时冻结5分钟`,
                );
                return newAttempts;
              }
            });
          } else {
            // 其他登录失败
            setError(result.message);
          }
        } else {
          setError(result.message);
        }
      }
    } catch (error) {
      setIsLoading(false);
      console.error("认证失败:", error);
      setError("系统繁忙，请稍后再试");
    }
  };

  // 完善信息逻辑
  const handleCompleteProfile = async () => {
    setIsLoading(true);
    try {
      const result = await completeOnboarding(onboardingData);

      if (result.success) {
        const loginFormData = new FormData();
        loginFormData.append("account", formData.account);
        loginFormData.append("password", formData.password);
        loginFormData.append("loginMode", "password");
        loginFormData.append("rememberMe", "true");

        const loginResult = await loginAction(loginFormData);

        if (loginResult.success && loginResult.user) {
          // 使用正确的 token 格式：userId:role:sessionToken
          const tokenValue = `${loginResult.user.id}:${loginResult.user.role}:${loginResult.user.sessionToken}`;
          const userData: UserType = {
            username: loginResult.user.username,
            role: loginResult.user.role as any,
            token: tokenValue, // 使用真实的 token
            id: loginResult.user.id,
            avatarColor: "bg-blue-600",
            avatar: loginResult.user.avatar,
            nickname: loginResult.user.nickname,
            level: loginResult.user.level,
            email: loginResult.user.email || "",
          };
          safeSetUserToStorage(userData);
          login(userData);
          setIsLoginOpen(false);
          toast.success(loginResult.message);
          window.dispatchEvent(new Event("userLogin"));
        } else {
          toast.error(loginResult.message || "自动登录失败，请手动登录");
          setAuthStep("form");
          setAuthType("login");
          setFormData((prev) => ({
            ...prev,
            account: prev.username,
          }));
        }
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error("完善信息失败:", error);
      toast.error("完善信息失败，请稍后再试");
      setAuthStep("form");
      setAuthType("login");
      setFormData((prev) => ({
        ...prev,
        account: prev.username,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // 跳过完善信息逻辑
  const handleSkipOnboarding = async () => {
    setIsLoading(true);
    try {
      const loginFormData = new FormData();
      loginFormData.append("account", formData.account);
      loginFormData.append("password", formData.password);
      loginFormData.append("loginMode", "password");
      loginFormData.append("rememberMe", "true");

      const loginResult = await loginAction(loginFormData);

      if (loginResult.success && loginResult.user) {
        // 使用正确的 token 格式：userId:role:sessionToken
        const tokenValue = `${loginResult.user.id}:${loginResult.user.role}:${loginResult.user.sessionToken}`;
        const userData: UserType = {
          username: loginResult.user.username,
          role: loginResult.user.role as any,
          token: tokenValue, // 使用真实的 token
          id: loginResult.user.id,
          avatarColor: "bg-blue-600",
          avatar: loginResult.user.avatar,
          nickname: loginResult.user.nickname,
          level: loginResult.user.level,
          email: loginResult.user.email || "",
        };
        safeSetUserToStorage(userData);
        login(userData);
        setIsLoginOpen(false);
        toast.success(loginResult.message);
        window.dispatchEvent(new Event("userLogin"));
      } else {
        toast.error(loginResult.message || "自动登录失败，请手动登录");
        setAuthStep("form");
        setAuthType("login");
        setFormData((prev) => ({
          ...prev,
          account: prev.username,
        }));
      }
    } catch (error) {
      console.error("跳过完善信息失败:", error);
      toast.error("登录失败，请稍后再试");
      setAuthStep("form");
      setAuthType("login");
      setFormData((prev) => ({
        ...prev,
        account: prev.username,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // 忘记密码 - 发送验证码
  const handleSendForgotCode = () => {
    if (!formData.phone) {
      setError("请输入手机号或邮箱");
      return;
    }

    // 验证手机号或邮箱格式
    if (/^1[3-9]\d{9}$/.test(formData.phone)) {
      // 手机号格式正确
    } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.phone)) {
      // 邮箱格式正确
    } else {
      setError("请输入有效的手机号或邮箱");
      return;
    }

    // 生成 6 位随机验证码
    const code = Math.random().toString().slice(2, 8).padEnd(6, "0");
    setForgotVerificationCode(code);

    // 模拟发送验证码到手机/邮箱
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.phone);
    toast.success(
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          whiteSpace: "nowrap",
          overflow: "visible",
        }}
      >
        <span>
          [知阁] 验证码已发送至 {formData.phone}
          {isEmail ? "邮箱" : ""}，请注意查收！验证码：
        </span>
        <span style={{ color: "#ef4444", fontWeight: "bold" }}>{code}</span>
      </div>,
      {
        style: {
          minWidth: "auto",
          maxWidth: "none",
          width: "fit-content",
        },
      },
    );

    setForgotCodeSent(true); // 标记已发送验证码
    setForgotCountdown(60);
    const timer = setInterval(() => {
      setForgotCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 忘记密码 - 提交
  const handleForgotSubmit = async () => {
    if (forgotStep === 1) {
      // 验证用户名
      if (!formData.username) {
        setForgotValidation((prev) => ({
          ...prev,
          username: { valid: false, message: "请输入用户名" },
        }));
        return;
      }

      // 检查用户名是否存在
      if (!usernameChecked) {
        const isUsernameValid = await validateForgotUsername(formData.username);
        if (!isUsernameValid) {
          return; // 如果用户名不存在，会跳转到注册页
        }
      } else if (!usernameExists) {
        // 用户名已检查但不存在
        setForgotValidation((prev) => ({
          ...prev,
          username: {
            valid: false,
            message: "该用户名未注册，即将跳转到注册页面",
          },
        }));
        setTimeout(() => {
          setAuthType("register");
          setForgotAccountType("");
          setForgotStep(1);
          setFormData({
            ...formData,
            username: formData.username,
            phone: "",
          });
        }, 1500);
        return;
      }

      // 验证手机号/邮箱
      if (!formData.phone) {
        setForgotValidation((prev) => ({
          ...prev,
          phone: { valid: false, message: "请输入手机号或邮箱" },
        }));
        return;
      }

      const isPhone = /^1[3-9]\d{9}$/.test(formData.phone);
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.phone);

      if (!isPhone && !isEmail) {
        setForgotValidation((prev) => ({
          ...prev,
          phone: { valid: false, message: "请输入有效的手机号或邮箱" },
        }));
        return;
      }

      // 验证手机号/邮箱是否已绑定
      if (!phoneEmailVerified) {
        const result = await verifyPhoneEmail(
          formData.username,
          formData.phone,
        );
        if (!result.valid) {
          // 验证失败，显示错误提示
          setForgotValidation((prev) => ({
            ...prev,
            phone: { valid: false, message: result.message },
          }));
          return;
        } else if (result.needsBinding) {
          // 需要绑定，先显示提示信息，延迟后再绑定
          const isPhone = /^1[3-9]\d{9}$/.test(formData.phone);
          setPhoneEmailVerificationMessage(
            isPhone
              ? "系统检测到您输入的手机号未与当前账号绑定，将自动为您绑定"
              : "系统检测到您输入的邮箱未与当前账号绑定，将自动为您绑定",
          );
          await new Promise((resolve) => setTimeout(resolve, 3000)); // 延迟 3 秒
          const bindSuccess = await bindPhoneEmail(
            formData.username,
            formData.phone,
          );
          if (!bindSuccess) {
            setForgotValidation((prev) => ({
              ...prev,
              phone: { valid: false, message: "绑定失败，请重试" },
            }));
            return;
          }
        }
      }

      setForgotStep(2);
      setError("");
    } else if (forgotStep === 2) {
      if (!formData.code) {
        setError("请输入验证码");
        return;
      }

      // 验证验证码是否正确
      if (formData.code !== forgotVerificationCode) {
        setError("验证码错误，请重试");
        return;
      }

      setForgotStep(3);
      setError("");
    } else {
      if (!formData.password || !formData.confirmPassword) {
        setError("请填写密码");
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError("两次密码不一致");
        return;
      }

      // 检查新密码是否与旧密码相同
      try {
        const checkResponse = await fetch("/api/auth/check-username", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username: formData.username }),
        });
        const checkData = await checkResponse.json();

        if (checkData.exists && checkData.user) {
          // 动态导入 bcrypt 进行密码比对
          const bcrypt = await import("bcryptjs");
          const isSamePassword = await bcrypt.compare(
            formData.password,
            checkData.user.password,
          );

          if (isSamePassword) {
            setError("新密码不能与旧密码相同，请重新设置");
            return;
          }
        }

        // 密码比对通过后，调用后端 API 重置密码
        const bcrypt = await import("bcryptjs");
        const passwordHash = await bcrypt.hash(formData.password, 10);

        const resetResponse = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: formData.username,
            newPassword: passwordHash,
          }),
        });

        const resetData = await resetResponse.json();

        if (!resetResponse.ok) {
          setError(resetData.message || "密码重置失败");
          return;
        }
      } catch (error) {
        console.error("密码重置失败:", error);
        setError("密码重置失败，请稍后重试");
        return;
      }

      toast.success("密码重置成功");
      // 清除错误信息
      setError("");
      // 开始倒计时，5 秒后跳转到登录页
      setResetSuccessCountdown(5);
      const timer = setInterval(() => {
        setResetSuccessCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setResetSuccessCountdown(0); // 重置倒计时状态
            setAuthType("login");
            setForgotStep(1);
            setForgotCodeSent(false); // 重置验证码发送状态
            setFormData({
              username: "",
              account: "",
              password: "",
              confirmPassword: "",
              phone: "",
              code: "",
              rememberMe: false,
              agreement: false,
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  // 社交账号登录/注册
  const handleSocialLogin = async (platform: "wechat" | "qq") => {
    setIsLoading(true);
    try {
      const socialId = `${platform}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // 调用第三方登录 Server Action
      const result = await socialLoginAction({
        platform,
        socialId,
        type: authType === "forgot" ? "login" : authType,
      });

      if (result.success) {
        toast.success(
          `${platform === "wechat" ? "微信" : "QQ"}${authType === "register" ? "注册" : "登录"}成功！`,
        );

        if (result.data) {
          const userWithToken = {
            ...result.data,
            token: result.data.id || "",
            job: result.data.job || undefined,
            bio: result.data.bio || undefined,
            avatar: result.data.avatar || undefined,
            nickname: result.data.nickname || undefined,
            email: result.data.email || "",
          };
          safeSetUserToStorage(userWithToken);
          login(userWithToken);
          window.dispatchEvent(new Event("userLogin"));
        }

        router.push("/dashboard");
      } else {
        toast.error(
          result.message || `${authType === "register" ? "注册" : "登录"}失败`,
        );
      }
    } catch (error) {
      console.error("社交账号登录失败:", error);
      toast.error("操作失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  console.log("SharedLoginModal - isLoginOpen:", isLoginOpen, "user:", user);

  return (
    <>
      {isLoginOpen && !user && (
        <div
          className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setIsLoginOpen(false)}
        >
          <div
            className="relative flex max-h-[85vh] w-full max-w-[360px] animate-zoom-in flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute left-0 top-0 z-10 h-1.5 w-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>

            {/* 左上角返回按钮 - 只在忘记密码时显示 */}
            {authType === "forgot" && (
              <button
                onClick={() => {
                  setAuthType("login");
                  setForgotStep(1);
                  setError("");
                }}
                className="absolute left-4 top-4 z-20 flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-100"
                style={{
                  display:
                    authType === "forgot" && resetSuccessCountdown > 0
                      ? "none"
                      : "flex",
                }}
              >
                <ArrowLeft size={14} />
                返回登录
              </button>
            )}

            <button
              onClick={() => setIsLoginOpen(false)}
              className="absolute right-4 top-4 z-20 rounded-full bg-slate-50 p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <X size={16} />
            </button>

            <div className="custom-scrollbar flex-1 overflow-y-auto px-5 pb-5 pt-6 text-center [-ms-overflow-style:'none'] [scrollbar-width:'none'] [&::-webkit-scrollbar]:hidden">
              {authStep === "form" ? (
                <>
                  <h2 className="mb-0.5 mt-1 text-base font-black text-slate-800">
                    {loginMethod === "form"
                      ? authType === "login"
                        ? "欢迎回来"
                        : authType === "register"
                          ? "加入知阁"
                          : resetSuccessCountdown > 0
                            ? "重置成功"
                            : "重置密码"
                      : `${loginMethod === "wechat" ? "微信" : "QQ"}扫码${authType === "register" ? "注册" : "登录"}`}
                  </h2>
                  <p className="mb-3 text-[10px] text-slate-500">
                    {loginMethod === "form"
                      ? authType === "login"
                        ? "继续您的知识学习之旅"
                        : authType === "register"
                          ? "开启知识学习之旅"
                          : ""
                      : "请使用手机扫一扫"}
                  </p>

                  {loginMethod === "form" && (
                    <div className="animate-fade-in">
                      {/* 账号被冻结时显示冻结提示 */}
                      {authType === "login" && accountLocked ? (
                        <div className="py-6 text-center">
                          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-indigo-500">
                            <Lock size={32} />
                          </div>
                          <h3 className="mb-2 text-lg font-bold text-indigo-800">
                            账号已被临时冻结
                          </h3>
                          <p className="mb-4 text-sm text-slate-600">
                            错误次数超过系统限制，账号已被临时冻结
                          </p>
                          <div className="mb-6">
                            <div className="mb-2 h-2.5 w-full rounded-full bg-slate-200">
                              <div
                                className="h-2.5 rounded-full bg-indigo-500"
                                style={{
                                  width: `${Math.max(0, 100 - (remainingTime / 300) * 100)}%`,
                                }}
                              ></div>
                            </div>
                            <p className="text-xs text-slate-600">
                              剩余{" "}
                              {
                                <span className="font-bold text-indigo-600">
                                  {remainingTime}
                                </span>
                              }{" "}
                              秒
                            </p>
                          </div>
                          <button
                            onClick={() => setIsLoginOpen(false)}
                            className="h-10 w-full rounded-xl bg-indigo-100 text-sm font-bold text-indigo-700 transition-all hover:bg-indigo-200"
                          >
                            关闭
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3 text-left">
                          {/* 用户名输入 */}
                          {authType === "register" && (
                            <div>
                              <label className="mb-1 block text-xs font-bold text-slate-700">
                                用户名
                              </label>
                              <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                <User
                                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                  size={14}
                                />
                                <input
                                  type="text"
                                  placeholder="请输入用户名"
                                  value={formData.username}
                                  onChange={(e) =>
                                    handleInputChange(
                                      "username",
                                      e.target.value,
                                    )
                                  }
                                  className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                />
                              </div>
                              {formData.username &&
                                validation.username.message && (
                                  <div className="mt-1 flex items-center justify-center gap-1 rounded bg-red-50 p-1 text-[10px] text-red-500">
                                    <AlertCircle size={10} />{" "}
                                    {validation.username.message}
                                  </div>
                                )}
                            </div>
                          )}

                          {/* 账号输入（手机号/邮箱）- 只在登录和注册时显示 */}
                          {authType !== "forgot" && (
                            <div>
                              <label className="mb-1 block text-xs font-bold text-slate-700">
                                {authType === "register"
                                  ? "手机号 / 邮箱"
                                  : "账号"}
                              </label>
                              <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                {authType === "register" ? (
                                  <Phone
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    size={14}
                                  />
                                ) : (
                                  <User
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    size={14}
                                  />
                                )}
                                <input
                                  type="text"
                                  name="account"
                                  placeholder={
                                    authType === "login"
                                      ? "用户名 / 手机号 / 邮箱"
                                      : "手机号 / 邮箱"
                                  }
                                  value={formData.account}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    handleInputChange("account", value);
                                    // 记录登录页输入的账号
                                    if (authType === "login") {
                                      setLoginAccount(value);
                                    }
                                  }}
                                  onBlur={async (e) => {
                                    console.log(
                                      "SharedLoginModal - onBlur 触发，authType:",
                                      authType,
                                    );
                                    if (authType === "login") {
                                      const account = e.target.value;
                                      console.log(
                                        "SharedLoginModal - 检查账号:",
                                        account,
                                      );
                                      if (!account || account.trim() === "") {
                                        console.log(
                                          "SharedLoginModal - 账号为空，隐藏提示",
                                        );
                                        setShowPasswordResetTip(false);
                                        setTempPassword(null);
                                        return;
                                      }

                                      try {
                                        console.log(
                                          "SharedLoginModal - 调用 API 检查密码重置状态",
                                        );
                                        const response = await fetch(
                                          "/api/auth/check-password-reset",
                                          {
                                            method: "POST",
                                            headers: {
                                              "Content-Type":
                                                "application/json",
                                            },
                                            body: JSON.stringify({ account }),
                                          },
                                        );
                                        const data = await response.json();
                                        console.log(
                                          "SharedLoginModal - API 返回:",
                                          data,
                                        );
                                        const shouldShow =
                                          data.success && data.passwordReset;
                                        console.log(
                                          "SharedLoginModal - 是否显示提示:",
                                          shouldShow,
                                        );
                                        setShowPasswordResetTip(shouldShow);
                                        setTempPassword(
                                          shouldShow ? data.tempPassword : null,
                                        );
                                      } catch (error) {
                                        console.error(
                                          "检查密码重置状态失败:",
                                          error,
                                        );
                                        setShowPasswordResetTip(false);
                                        setTempPassword(null);
                                      }
                                    }
                                  }}
                                  autoComplete="username"
                                  className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                />
                              </div>

                              {showEmailSuggestions &&
                                emailSuggestions.length > 0 && (
                                  <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                                    {emailSuggestions.map(
                                      (suggestion, index) => (
                                        <div
                                          key={index}
                                          className="cursor-pointer px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                          onClick={() => {
                                            setFormData((prev) => ({
                                              ...prev,
                                              account: suggestion,
                                            }));
                                            handleInputChange(
                                              "account",
                                              suggestion,
                                            );
                                            setTimeout(() => {
                                              setShowEmailSuggestions(false);
                                              setEmailSuggestions([]);
                                            }, 0);
                                          }}
                                        >
                                          {suggestion}
                                        </div>
                                      ),
                                    )}
                                  </div>
                                )}
                            </div>
                          )}

                          {/* 密码重置提示 - 只在登录页面显示 */}
                          {authType === "login" && showPasswordResetTip && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 shadow-sm">
                              <AlertCircle
                                size={20}
                                className="mt-0.5 shrink-0 text-amber-600"
                              />
                              <div className="flex-1 text-left">
                                <p className="mb-1 text-sm font-bold text-amber-800">
                                  ⚠️ 您的密码已被管理员重置
                                </p>
                                <p className="mb-2 text-xs text-amber-700">
                                  请使用以下临时密码登录：
                                </p>
                                <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-2">
                                  <span className="flex-1 font-mono text-sm font-bold text-amber-900">
                                    {tempPassword || "zhige123456"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(
                                        tempPassword || "zhige123456",
                                      );
                                      toast.success("密码已复制到剪贴板");
                                    }}
                                    className="text-xs font-medium text-amber-600 hover:text-amber-800"
                                  >
                                    复制
                                  </button>
                                </div>
                                <p className="mt-2 text-[11px] text-amber-600">
                                  登录成功后请立即修改密码
                                </p>
                              </div>
                            </div>
                          )}

                          {authType === "register" &&
                            formData.account &&
                            validation.account.message && (
                              <div
                                className={`mt-1 flex items-center justify-center gap-1 rounded p-1 text-[10px] ${
                                  validation.account.valid
                                    ? "bg-green-50 text-green-500"
                                    : "bg-red-50 text-red-500"
                                }`}
                              >
                                {validation.account.valid ? (
                                  <CheckCircle2 size={10} />
                                ) : (
                                  <AlertCircle size={10} />
                                )}{" "}
                                {validation.account.message}
                              </div>
                            )}

                          {/* 密码/验证码切换 - 只在登录页面显示 */}
                          {authType === "login" &&
                            /^\d{11}$/.test(formData.account) && (
                              <div className="mb-2 flex justify-end">
                                <button
                                  onClick={() =>
                                    setLoginMode(
                                      loginMode === "password"
                                        ? "sms"
                                        : "password",
                                    )
                                  }
                                  className="text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-700"
                                >
                                  {loginMode === "password"
                                    ? "使用验证码登录"
                                    : "使用密码登录"}
                                </button>
                              </div>
                            )}

                          {/* 登录页面的验证码输入 - 只在输入手机号且选择验证码模式时显示 */}
                          {((authType === "login" &&
                            /^\d{11}$/.test(formData.account) &&
                            loginMode === "sms") ||
                            (authType === "register" &&
                              /^\d{11}$/.test(formData.account))) && (
                            <div className="relative">
                              <MessageSquare
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                size={14}
                              />
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="验证码"
                                  value={
                                    authType === "login"
                                      ? smsCode
                                      : registerSmsCode
                                  }
                                  onChange={(e) =>
                                    authType === "login"
                                      ? setSmsCode(e.target.value)
                                      : setRegisterSmsCode(e.target.value)
                                  }
                                  className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 pl-8 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                                <button
                                  onClick={() => handleSendSms()}
                                  disabled={
                                    (authType === "login"
                                      ? countdown
                                      : registerCountdown) > 0
                                  }
                                  className="h-10 min-w-[80px] whitespace-nowrap rounded-lg bg-indigo-50 px-3 text-xs font-medium text-indigo-600 transition-all hover:bg-indigo-100 disabled:bg-slate-100 disabled:text-slate-400"
                                >
                                  {(authType === "login"
                                    ? countdown
                                    : registerCountdown) > 0
                                    ? `${authType === "login" ? countdown : registerCountdown}s后重发`
                                    : "获取验证码"}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* 密码输入 (非免密时显示) */}
                          {(authType === "register" ||
                            (authType === "login" &&
                              (!/^\d{11}$/.test(formData.account) ||
                                loginMode === "password"))) && (
                            <div>
                              <label className="mb-1 block text-xs font-bold text-slate-700">
                                密码
                              </label>
                              <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                <Lock
                                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                  size={14}
                                />
                                <input
                                  type={showPassword ? "text" : "password"}
                                  name="password"
                                  placeholder="请输入密码"
                                  value={formData.password}
                                  onChange={(e) =>
                                    handleInputChange(
                                      "password",
                                      e.target.value,
                                    )
                                  }
                                  autoComplete="current-password"
                                  className="h-10 w-full rounded-lg bg-transparent pl-10 pr-12 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                  {showPassword ? (
                                    <EyeOff size={18} />
                                  ) : (
                                    <Eye size={18} />
                                  )}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* 记住我 & 忘记密码 (仅在登录模式+密码模式下显示) */}
                          {authType === "login" && loginMode === "password" && (
                            <div className="flex items-center justify-between px-1">
                              <div className="flex items-center gap-2">
                                <div
                                  className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border transition-all ${
                                    formData.rememberMe
                                      ? "border-indigo-600 bg-indigo-600"
                                      : "border-slate-300 bg-white hover:border-indigo-400"
                                  }`}
                                  onClick={() =>
                                    handleInputChange(
                                      "rememberMe",
                                      !formData.rememberMe,
                                    )
                                  }
                                >
                                  {formData.rememberMe && (
                                    <Check
                                      size={12}
                                      className="text-white"
                                      strokeWidth={3}
                                    />
                                  )}
                                </div>
                                <label
                                  className="cursor-pointer text-xs font-medium text-slate-600"
                                  onClick={() =>
                                    handleInputChange(
                                      "rememberMe",
                                      !formData.rememberMe,
                                    )
                                  }
                                >
                                  记住我
                                </label>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setAuthType("forgot");
                                  setForgotStep(1);
                                  setForgotCodeSent(false); // 重置验证码发送状态
                                  setError("");
                                  // 如果已有账号，自动填充
                                  if (formData.account) {
                                    // 判断账号类型
                                    const account = formData.account;
                                    const isPhone = /^1[3-9]\d{9}$/.test(
                                      account,
                                    );
                                    const isEmail =
                                      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                                        account,
                                      );

                                    if (isPhone || isEmail) {
                                      // 如果是手机号或邮箱，填充到 phone 字段
                                      setFormData((prev) => ({
                                        ...prev,
                                        phone: account,
                                        username: "", // 清空用户名
                                      }));
                                      setForgotAccountType(
                                        isPhone ? "phone" : "email",
                                      );
                                    } else {
                                      // 如果是用户名，填充到 username 字段
                                      setFormData((prev) => ({
                                        ...prev,
                                        username: account,
                                        phone: "", // 清空手机号
                                      }));
                                      setForgotAccountType("username");
                                    }
                                  } else {
                                    setForgotAccountType("");
                                  }
                                }}
                                className="text-xs font-bold text-indigo-600 transition-colors hover:text-indigo-800"
                              >
                                忘记密码？
                              </button>
                            </div>
                          )}

                          {/* 密码强度提示 */}
                          {authType === "register" && formData.password && (
                            <div
                              className={`ml-2 text-left text-xs ${
                                passwordStrength.strength === "weak"
                                  ? "text-red-500"
                                  : passwordStrength.strength === "medium"
                                    ? "text-yellow-500"
                                    : "text-green-500"
                              }`}
                            >
                              {passwordStrength.message}
                            </div>
                          )}

                          {/* 确认密码 */}
                          {authType === "register" &&
                            registerLoginMode === "password" && (
                              <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">
                                  确认密码
                                </label>
                                <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                  <Lock
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    size={14}
                                  />
                                  <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="请再次输入密码"
                                    value={formData.confirmPassword}
                                    onChange={(e) =>
                                      handleInputChange(
                                        "confirmPassword",
                                        e.target.value,
                                      )
                                    }
                                    className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                  />
                                </div>
                              </div>
                            )}

                          {authType === "register" &&
                            formData.confirmPassword &&
                            validation.confirmPassword.message && (
                              <div className="ml-2 text-left text-xs text-red-500">
                                {validation.confirmPassword.message}
                              </div>
                            )}

                          {/* 用户协议勾选框 */}
                          {authType === "register" && (
                            <div className="group flex items-start gap-2 px-1 py-1.5 text-left text-[10px] text-slate-600">
                              <div
                                className={`mt-0.5 flex h-4 w-4 flex-shrink-0 cursor-pointer items-center justify-center rounded border transition-all ${formData.agreement ? "border-indigo-600 bg-indigo-600" : "border-slate-300 bg-white group-hover:border-indigo-400"}`}
                                onClick={() =>
                                  handleInputChange(
                                    "agreement",
                                    !formData.agreement,
                                  )
                                }
                              >
                                {formData.agreement && (
                                  <Check size={12} className="text-white" />
                                )}
                              </div>
                              <label className="cursor-pointer leading-none">
                                我已阅读并同意
                                <a
                                  href="/agreement?type=terms"
                                  className="mx-0.5 font-bold text-indigo-600 hover:underline"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  用户协议
                                </a>
                                和
                                <a
                                  href="/agreement?type=privacy"
                                  className="mx-0.5 font-bold text-indigo-600 hover:underline"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  隐私政策
                                </a>
                              </label>
                            </div>
                          )}

                          {/* 错误提示 */}
                          {error && (
                            <div className="flex items-center justify-center gap-1 rounded bg-red-50 p-2 text-[10px] text-red-500">
                              <AlertCircle size={12} />
                              {error}
                            </div>
                          )}

                          {/* 忘记密码表单 */}
                          {authType === "forgot" && forgotStep === 1 && (
                            <div className="space-y-3">
                              {/* 根据登录页输入的账号类型显示不同的输入框 */}
                              {forgotAccountType === "username" && (
                                <>
                                  <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                      用户名
                                    </label>
                                    <div className="relative rounded-lg border border-slate-200 bg-slate-100 transition-all">
                                      <User
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        size={14}
                                      />
                                      <input
                                        type="text"
                                        placeholder="请输入用户名"
                                        value={formData.username}
                                        readOnly
                                        className="h-10 w-full cursor-not-allowed rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-600 outline-none"
                                      />
                                    </div>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                      手机号 / 邮箱
                                      <span className="ml-0.5 text-red-500">
                                        *
                                      </span>
                                    </label>
                                    <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                      {phoneInputType === "email" ? (
                                        <Mail
                                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                          size={14}
                                        />
                                      ) : (
                                        <Phone
                                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                          size={14}
                                        />
                                      )}
                                      <input
                                        type="text"
                                        placeholder="请输入手机号或邮箱"
                                        value={formData.phone}
                                        onChange={(e) =>
                                          handleInputChange(
                                            "phone",
                                            e.target.value,
                                          )
                                        }
                                        onFocus={async () => {
                                          // 在手机号/邮箱输入框获得焦点时，检查用户名存在性和手机号/邮箱绑定关系
                                          if (
                                            formData.username &&
                                            !usernameChecked
                                          ) {
                                            const isUsernameValid =
                                              await validateForgotUsername(
                                                formData.username,
                                                true,
                                              );
                                            if (!isUsernameValid) {
                                              return;
                                            }
                                          }

                                          // 验证手机号/邮箱是否已绑定
                                          if (
                                            formData.username &&
                                            formData.phone &&
                                            phoneInputType &&
                                            !phoneEmailVerified
                                          ) {
                                            const result =
                                              await verifyPhoneEmail(
                                                formData.username,
                                                formData.phone,
                                              );
                                            if (!result.valid) {
                                              // 验证失败，显示错误提示
                                              setForgotValidation((prev) => ({
                                                ...prev,
                                                phone: {
                                                  valid: false,
                                                  message: result.message,
                                                },
                                              }));
                                            } else if (result.needsBinding) {
                                              // 需要绑定，先显示提示信息，延迟后再绑定
                                              const isPhone =
                                                /^1[3-9]\d{9}$/.test(
                                                  formData.phone,
                                                );
                                              setPhoneEmailVerificationMessage(
                                                isPhone
                                                  ? "系统检测到您输入的手机号未与当前账号绑定，将自动为您绑定"
                                                  : "系统检测到您输入的邮箱未与当前账号绑定，将自动为您绑定",
                                              );
                                              await new Promise((resolve) =>
                                                setTimeout(resolve, 3000),
                                              ); // 延迟 3 秒
                                              await bindPhoneEmail(
                                                formData.username,
                                                formData.phone,
                                              );
                                            }
                                          }
                                        }}
                                        className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                      />
                                    </div>
                                    {/* 验证提示信息 */}
                                    {phoneEmailVerificationMessage && (
                                      <div
                                        className={`mt-1 flex items-center justify-start gap-1 rounded p-1 text-[10px] ${
                                          phoneEmailBound
                                            ? "bg-green-50 text-green-500"
                                            : "bg-red-50 text-red-500"
                                        }`}
                                      >
                                        {phoneEmailBound ? (
                                          <CheckCircle2 size={10} />
                                        ) : (
                                          <AlertCircle size={10} />
                                        )}
                                        {phoneEmailVerificationMessage}
                                      </div>
                                    )}
                                    {/* 邮箱建议 */}
                                    {showForgotEmailSuggestions &&
                                      forgotEmailSuggestions.length > 0 && (
                                        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                                          {forgotEmailSuggestions.map(
                                            (suggestion, index) => (
                                              <div
                                                key={index}
                                                className="cursor-pointer px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                                onClick={() => {
                                                  setFormData((prev) => ({
                                                    ...prev,
                                                    phone: suggestion,
                                                  }));
                                                  handleInputChange(
                                                    "phone",
                                                    suggestion,
                                                  );
                                                  setTimeout(() => {
                                                    setShowForgotEmailSuggestions(
                                                      false,
                                                    );
                                                    setForgotEmailSuggestions(
                                                      [],
                                                    );
                                                  }, 0);
                                                }}
                                              >
                                                {suggestion}
                                              </div>
                                            ),
                                          )}
                                        </div>
                                      )}
                                    {forgotValidation.phone.message && (
                                      <div className="mt-1 flex items-center justify-start gap-1 rounded bg-red-50 p-1 text-[10px] text-red-500">
                                        <AlertCircle size={10} />{" "}
                                        {forgotValidation.phone.message}
                                      </div>
                                    )}
                                  </div>
                                </>
                              )}

                              {/* 如果登录页输入的是手机号或邮箱，只显示一个回显的输入框 */}
                              {(forgotAccountType === "phone" ||
                                forgotAccountType === "email") && (
                                <div>
                                  <label className="mb-1 block text-xs font-bold text-slate-700">
                                    手机号 / 邮箱
                                    <span className="ml-0.5 text-red-500">
                                      *
                                    </span>
                                  </label>
                                  <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                    <Phone
                                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                      size={14}
                                    />
                                    <input
                                      type="text"
                                      placeholder="请输入手机号或邮箱"
                                      value={formData.phone}
                                      onChange={(e) =>
                                        handleInputChange(
                                          "phone",
                                          e.target.value,
                                        )
                                      }
                                      className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                    />
                                  </div>
                                  {forgotValidation.phone.message && (
                                    <div className="mt-1 flex items-center justify-start gap-1 rounded bg-red-50 p-1 text-[10px] text-red-500">
                                      <AlertCircle size={10} />{" "}
                                      {forgotValidation.phone.message}
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* 如果没有账号类型，显示两个空输入框 */}
                              {forgotAccountType === "" && (
                                <>
                                  <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                      用户名
                                      <span className="ml-0.5 text-red-500">
                                        *
                                      </span>
                                    </label>
                                    <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                      <User
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        size={14}
                                      />
                                      <input
                                        type="text"
                                        placeholder="请输入用户名"
                                        value={formData.username}
                                        onChange={(e) =>
                                          handleInputChange(
                                            "username",
                                            e.target.value,
                                          )
                                        }
                                        onBlur={(e) => {
                                          const value = e.target.value;
                                          // 只有在输入框失去焦点且有值时才验证
                                          if (value) {
                                            validateForgotUsername(value);
                                          }
                                        }}
                                        className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                      />
                                    </div>
                                    {forgotValidation.username.message && (
                                      <div className="mt-1 flex items-center justify-start gap-1 rounded bg-red-50 p-1 text-[10px] text-red-500">
                                        <AlertCircle size={10} />{" "}
                                        {forgotValidation.username.message}
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                      手机号 / 邮箱
                                      <span className="ml-0.5 text-red-500">
                                        *
                                      </span>
                                    </label>
                                    <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                      {phoneInputType === "email" ? (
                                        <Mail
                                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                          size={14}
                                        />
                                      ) : (
                                        <Phone
                                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                          size={14}
                                        />
                                      )}
                                      <input
                                        type="text"
                                        placeholder="请输入手机号或邮箱"
                                        value={formData.phone}
                                        onChange={(e) =>
                                          handleInputChange(
                                            "phone",
                                            e.target.value,
                                          )
                                        }
                                        onFocus={async () => {
                                          // 在手机号/邮箱输入框获得焦点时，检查用户名存在性和手机号/邮箱绑定关系
                                          if (
                                            formData.username &&
                                            !usernameChecked
                                          ) {
                                            const isUsernameValid =
                                              await validateForgotUsername(
                                                formData.username,
                                                true,
                                              );
                                            if (!isUsernameValid) {
                                              return;
                                            }
                                          }

                                          // 验证手机号/邮箱是否已绑定
                                          if (
                                            formData.username &&
                                            formData.phone &&
                                            phoneInputType &&
                                            !phoneEmailVerified
                                          ) {
                                            const result =
                                              await verifyPhoneEmail(
                                                formData.username,
                                                formData.phone,
                                              );
                                            if (!result.valid) {
                                              // 验证失败，显示错误提示
                                              setForgotValidation((prev) => ({
                                                ...prev,
                                                phone: {
                                                  valid: false,
                                                  message: result.message,
                                                },
                                              }));
                                            } else if (result.needsBinding) {
                                              // 需要绑定，先显示提示信息，延迟后再绑定
                                              const isPhone =
                                                /^1[3-9]\d{9}$/.test(
                                                  formData.phone,
                                                );
                                              setPhoneEmailVerificationMessage(
                                                isPhone
                                                  ? "系统检测到您输入的手机号未与当前账号绑定，将自动为您绑定"
                                                  : "系统检测到您输入的邮箱未与当前账号绑定，将自动为您绑定",
                                              );
                                              await new Promise((resolve) =>
                                                setTimeout(resolve, 3000),
                                              ); // 延迟 3 秒
                                              await bindPhoneEmail(
                                                formData.username,
                                                formData.phone,
                                              );
                                            }
                                          }
                                        }}
                                        className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                      />
                                    </div>
                                    {/* 验证提示信息 */}
                                    {phoneEmailVerificationMessage && (
                                      <div
                                        className={`mt-1 flex items-center justify-start gap-1 rounded p-1 text-[10px] ${
                                          phoneEmailBound
                                            ? "bg-green-50 text-green-500"
                                            : "bg-red-50 text-red-500"
                                        }`}
                                      >
                                        {phoneEmailBound ? (
                                          <CheckCircle2 size={10} />
                                        ) : (
                                          <AlertCircle size={10} />
                                        )}
                                        {phoneEmailVerificationMessage}
                                      </div>
                                    )}
                                    {/* 邮箱建议 */}
                                    {showForgotEmailSuggestions &&
                                      forgotEmailSuggestions.length > 0 && (
                                        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                                          {forgotEmailSuggestions.map(
                                            (suggestion, index) => (
                                              <div
                                                key={index}
                                                className="cursor-pointer px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                                onClick={() => {
                                                  setFormData((prev) => ({
                                                    ...prev,
                                                    phone: suggestion,
                                                  }));
                                                  handleInputChange(
                                                    "phone",
                                                    suggestion,
                                                  );
                                                  setTimeout(() => {
                                                    setShowForgotEmailSuggestions(
                                                      false,
                                                    );
                                                    setForgotEmailSuggestions(
                                                      [],
                                                    );
                                                  }, 0);
                                                }}
                                              >
                                                {suggestion}
                                              </div>
                                            ),
                                          )}
                                        </div>
                                      )}
                                    {forgotValidation.phone.message && (
                                      <div className="mt-1 flex items-center justify-start gap-1 rounded bg-red-50 p-1 text-[10px] text-red-500">
                                        <AlertCircle size={10} />{" "}
                                        {forgotValidation.phone.message}
                                      </div>
                                    )}
                                  </div>
                                </>
                              )}
                            </div>
                          )}

                          {authType === "forgot" && forgotStep === 2 && (
                            <div className="space-y-3">
                              {forgotCodeSent && (
                                <div
                                  className="rounded-lg bg-indigo-50 p-3 text-xs text-indigo-700"
                                  style={{
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                  }}
                                >
                                  {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                                    formData.phone,
                                  )
                                    ? `验证码已发送至：${formData.phone} 邮箱，请注意查收！`
                                    : `验证码已发送至：${formData.phone}，请注意查收！`}
                                </div>
                              )}
                              <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">
                                  验证码
                                </label>
                                <div className="flex gap-2">
                                  <div className="relative flex-1 rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                    <Mail
                                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                      size={14}
                                    />
                                    <input
                                      type="text"
                                      placeholder="请输入验证码"
                                      value={formData.code}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          code: e.target.value,
                                        })
                                      }
                                      className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                    />
                                  </div>
                                  <button
                                    onClick={handleSendForgotCode}
                                    disabled={forgotCountdown > 0}
                                    className="h-10 flex-shrink-0 rounded-lg bg-indigo-50 px-3 text-[11px] font-medium text-indigo-600 transition-all hover:bg-indigo-100 disabled:bg-slate-100 disabled:text-slate-400"
                                    style={{
                                      minWidth: "88px",
                                      maxWidth: "120px",
                                    }}
                                  >
                                    {forgotCountdown > 0
                                      ? `${forgotCountdown}s 后重发`
                                      : "获取验证码"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {authType === "forgot" && forgotStep === 3 && (
                            <div className="space-y-3">
                              {resetSuccessCountdown > 0 ? (
                                <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
                                  密码重置成功！{resetSuccessCountdown}
                                  秒后即将进入登录页面，请重新登录
                                </div>
                              ) : (
                                <div className="rounded-lg bg-green-50 p-3 text-xs text-green-700">
                                  身份验证通过，请输入重置密码
                                </div>
                              )}
                              {resetSuccessCountdown === 0 && (
                                <div>
                                  <label className="mb-1 block text-xs font-bold text-slate-700">
                                    新密码
                                  </label>
                                  <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                    <Lock
                                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                      size={14}
                                    />
                                    <input
                                      type={showPassword ? "text" : "password"}
                                      placeholder="请输入新密码"
                                      value={formData.password}
                                      onChange={(e) => {
                                        setFormData({
                                          ...formData,
                                          password: e.target.value,
                                        });
                                        // 密码强度检测
                                        const password = e.target.value;
                                        if (password.length > 0) {
                                          if (
                                            password.length < 8 ||
                                            /^[0-9a-zA-Z]+$/.test(password)
                                          ) {
                                            setPasswordStrength({
                                              strength: "weak",
                                              message: "密码强度：弱",
                                            });
                                          } else if (
                                            /^(?=.*[a-zA-Z])(?=.*\d).+$/.test(
                                              password,
                                            ) ||
                                            /^(?=.*[a-zA-Z])(?=.*[^\w\d\s]).+$/.test(
                                              password,
                                            )
                                          ) {
                                            setPasswordStrength({
                                              strength: "medium",
                                              message: "密码强度：中",
                                            });
                                          } else if (
                                            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\d\s]).+$/.test(
                                              password,
                                            )
                                          ) {
                                            setPasswordStrength({
                                              strength: "strong",
                                              message: "密码强度：强",
                                            });
                                          } else {
                                            setPasswordStrength({
                                              strength: "medium",
                                              message: "密码强度：中",
                                            });
                                          }
                                        }
                                      }}
                                      className="h-10 w-full rounded-lg bg-transparent pl-10 pr-12 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setShowPassword(!showPassword)
                                      }
                                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                      {showPassword ? (
                                        <EyeOff size={18} />
                                      ) : (
                                        <Eye size={18} />
                                      )}
                                    </button>
                                  </div>
                                  {/* 密码强度提示 */}
                                  {formData.password && (
                                    <div
                                      className={`mt-1 text-left text-xs ${
                                        passwordStrength.strength === "weak"
                                          ? "text-red-500"
                                          : passwordStrength.strength ===
                                              "medium"
                                            ? "text-yellow-500"
                                            : "text-green-500"
                                      }`}
                                    >
                                      {passwordStrength.message}
                                    </div>
                                  )}
                                </div>
                              )}
                              {resetSuccessCountdown === 0 && (
                                <div>
                                  <label className="mb-1 block text-xs font-bold text-slate-700">
                                    确认新密码
                                  </label>
                                  <div className="relative rounded-lg border border-slate-200 bg-slate-50 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                                    <Lock
                                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                      size={14}
                                    />
                                    <input
                                      type={showPassword ? "text" : "password"}
                                      placeholder="请再次输入新密码"
                                      value={formData.confirmPassword}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          confirmPassword: e.target.value,
                                        })
                                      }
                                      className="h-10 w-full rounded-lg bg-transparent pl-10 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-medium"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* 提交按钮 */}
                          <button
                            onClick={
                              authType === "forgot"
                                ? handleForgotSubmit
                                : handleAuthSubmit
                            }
                            disabled={isLoading}
                            className="mt-2 flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl hover:shadow-indigo-500/30 active:scale-[0.98] disabled:opacity-70"
                          >
                            {isLoading ? (
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            ) : authType === "login" ? (
                              "立即登录"
                            ) : authType === "register" ? (
                              "立即注册"
                            ) : forgotStep === 1 || forgotStep === 2 ? (
                              "下一步"
                            ) : resetSuccessCountdown > 0 ? (
                              "立即登录"
                            ) : (
                              "重置密码"
                            )}
                          </button>

                          {/* 社交登录按钮 - 只在登录/注册时显示 */}
                          {authType !== "forgot" && (
                            <>
                              <div className="flex justify-center gap-5">
                                <button
                                  onClick={() => setLoginMethod("wechat")}
                                  className="group flex flex-col items-center gap-1"
                                >
                                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white p-[5px] transition-all group-hover:scale-110">
                                    <img
                                      src="/icons/wechat.png"
                                      alt="WeChat"
                                      className="h-full w-full rounded-md object-cover"
                                    />
                                  </div>
                                  <span className="text-[10px] text-slate-500">
                                    微信
                                  </span>
                                </button>
                                <button
                                  onClick={() => setLoginMethod("qq")}
                                  className="group flex flex-col items-center gap-1"
                                >
                                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white p-[3px] transition-all group-hover:scale-110">
                                    <img
                                      src="/icons/qq.png"
                                      alt="QQ"
                                      className="h-full w-full object-contain"
                                    />
                                  </div>
                                  <span className="text-[10px] text-slate-500">
                                    QQ
                                  </span>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 社交登录二维码 */}
                  {(loginMethod === "wechat" || loginMethod === "qq") && (
                    <div className="animate-zoom-in py-2">
                      <div
                        onClick={() => handleSocialLogin(loginMethod)}
                        className="group relative mx-auto mb-4 flex h-36 w-36 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                      >
                        <QrCode
                          size={80}
                          className="text-slate-800 transition-opacity group-hover:opacity-10"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 text-xs font-bold text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                          点击模拟扫码成功
                        </div>
                      </div>
                      <button
                        onClick={() => setLoginMethod("form")}
                        className="text-xs font-bold text-indigo-600 hover:underline"
                      >
                        &larr; 返回账号密码
                        {authType === "login" ? "登录" : "注册"}
                      </button>
                    </div>
                  )}

                  {/* 登录/注册切换 - 重置密码成功时不显示 */}
                  {loginMethod === "form" &&
                    !(authType === "forgot" && resetSuccessCountdown > 0) && (
                      <div className="mt-4 flex justify-center gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
                        {authType === "login" ? (
                          <>
                            还没有账号？{" "}
                            <span
                              onClick={() => {
                                setAuthType("register");
                                setError("");
                                setFormData((prev) => ({
                                  ...prev,
                                  username: prev.account,
                                  account: "",
                                }));
                              }}
                              className="cursor-pointer font-bold text-indigo-600 hover:underline"
                            >
                              去注册
                            </span>
                          </>
                        ) : (
                          <>
                            想起密码？{" "}
                            <span
                              onClick={() => {
                                setAuthType("login");
                                setError("");
                              }}
                              className="cursor-pointer font-bold text-indigo-600 hover:underline"
                            >
                              去登录
                            </span>
                          </>
                        )}
                      </div>
                    )}
                </>
              ) : (
                /* ================= 完善信息引导页 ================= */
                <div className="animate-fade-in py-1 text-left">
                  <div className="mb-5 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 animate-bounce items-center justify-center rounded-full bg-green-100 text-green-500 shadow-lg">
                      <CheckCircle2 size={28} />
                    </div>
                    <h3 className="text-xl font-black text-slate-900">
                      注册成功！
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      完善个人资料，最高可获{" "}
                      <span className="font-bold text-orange-500">
                        100 积分
                      </span>
                    </p>
                  </div>

                  <div className="space-y-3 px-2">
                    <div>
                      <label className="mb-1 block text-[10px] font-bold text-slate-500">
                        您的职业 (奖励20积分)
                      </label>
                      <div className="relative">
                        <Briefcase
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                          size={14}
                        />
                        <select
                          value={onboardingData.job}
                          onChange={(e) =>
                            setOnboardingData({
                              ...onboardingData,
                              job: e.target.value,
                            })
                          }
                          className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-9 text-xs font-bold text-slate-800 outline-none transition-all focus:border-indigo-500"
                        >
                          <option value="">请选择职业...</option>
                          <option value="developer">程序员 / 开发者</option>
                          <option value="designer">设计师 / 美工</option>
                          <option value="product">产品经理 / 运营</option>
                          <option value="student">学生 / 研究生</option>
                          <option value="other">其他</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] font-bold text-slate-500">
                        一句话介绍 (奖励30积分)
                      </label>
                      <textarea
                        value={onboardingData.bio}
                        onChange={(e) =>
                          setOnboardingData({
                            ...onboardingData,
                            bio: e.target.value,
                          })
                        }
                        placeholder="例如：专注Java后端的全栈开发者..."
                        className="h-16 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 outline-none transition-all focus:border-indigo-500"
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-lg bg-orange-50 p-2">
                      <span className="text-[10px] font-bold text-orange-600">
                        当前预计奖励
                      </span>
                      <span className="flex items-center gap-1 text-sm font-black text-orange-600">
                        <Wallet size={14} /> +{calculateReward()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={handleSkipOnboarding}
                      className="h-9 flex-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-500 transition-all hover:bg-slate-50"
                    >
                      跳过
                    </button>
                    <button
                      onClick={handleCompleteProfile}
                      className="flex h-9 flex-[2] items-center justify-center gap-2 rounded-lg bg-indigo-600 text-xs font-bold text-white shadow-lg transition-all hover:bg-indigo-700"
                    >
                      领取奖励并登录 <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
