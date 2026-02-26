"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  User,
  Briefcase,
  Camera,
  Sparkles,
  Phone,
  Smartphone,
  Zap,
  ArrowLeft,
  Check,
  Upload,
  Hash,
  LayoutGrid,
  ChevronDown,
  Award,
  Crown,
  Palette,
  CheckCircle2,
  Save,
  Loader2,
  Mail,
  Wallet,
  Info,
  X,
  ChevronRight,
  Trophy,
  Star,
  Search,
} from "lucide-react";
import { getUserProfile, updateProfile } from "@/actions/profile";
import { getConfigData } from "@/actions/config";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>({
    nickname: "",
    gender: 0,
    position: "",
    industry: "",
    bio: "",
    phone: "",
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const [avatarUrl, setAvatarUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [socials, setSocials] = useState({
    wechat: false,
    alipay: false,
    weibo: false,
    qq: false,
  });

  // 游戏化状态
  const [completeness, setCompleteness] = useState(0);
  const [currentXP, setCurrentXP] = useState(0);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  // 配置数据
  const [industries, setIndustries] = useState<string[]>([]);
  const [positions, setPositions] = useState<string[]>([]);
  const [systemAvatars, setSystemAvatars] = useState<string[]>([]);
  const [levelRules, setLevelRules] = useState<any[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  // 🔥 核心逻辑：实时计算完整度
  useEffect(() => {
    let score = 0;
    const totalWeight = 8;
    if (profile.nickname) score++;
    if (profile.industry) score++;
    if (profile.position) score++;
    if (profile.phone) score++;
    if (profile.bio) score++;
    if (tags.length > 0) score++;
    if (profile.gender !== 0) score++;
    if (Object.values(socials).some(Boolean)) score++;

    const comp = Math.floor((score / totalWeight) * 100);
    setCompleteness(comp);
  }, [profile, tags, socials]);

  async function loadData(forceUpdate = false) {
    setLoading(true);
    try {
      // 并行获取用户资料和配置数据
      const [userRes, configRes] = await Promise.all([
        getUserProfile(),
        getConfigData(),
      ]);

      // 处理用户资料
      if (userRes.success && userRes.data) {
        console.log("✅ [Server] 已加载服务器最新数据:", userRes.data);
        const userData = userRes.data;

        // 处理 null 值和 "null" 字符串，转换为空字符串
        const processedUserData = {
          ...userData,
          nickname:
            userData.nickname === null || userData.nickname === "null"
              ? ""
              : userData.nickname,
          bio:
            userData.bio === null || userData.bio === "null"
              ? ""
              : userData.bio,
          industry:
            userData.industry === null || userData.industry === "null"
              ? ""
              : userData.industry,
          position:
            userData.position === null || userData.position === "null"
              ? ""
              : userData.position,
          phone:
            userData.phone === null || userData.phone === "null"
              ? ""
              : userData.phone,
          tags:
            userData.tags === null || userData.tags === "null"
              ? ""
              : userData.tags,
        };

        // 打印处理后的数据
        console.log("处理后的数据:", processedUserData);

        // 更新状态
        if (userData.avatar) setAvatarUrl(userData.avatar);

        // 只有当用户资料真正改变时才更新状态，避免无限循环
        if (
          JSON.stringify(profile) !==
          JSON.stringify({ ...profile, ...processedUserData })
        ) {
          setProfile((prev) => ({ ...prev, ...processedUserData }));
        }

        // 只有当标签真正改变时才更新状态
        const newTags =
          typeof processedUserData.tags === "string"
            ? processedUserData.tags.split(",")
            : processedUserData.tags || [];
        if (JSON.stringify(tags) !== JSON.stringify(newTags)) {
          setTags(newTags);
        }

        // 从数据库读取社交账号绑定状态
        const newSocials = {
          wechat: !!processedUserData.wechatId,
          alipay: !!processedUserData.alipayId,
          weibo: !!processedUserData.weiboId,
          qq: !!processedUserData.qqId,
        };
        if (JSON.stringify(socials) !== JSON.stringify(newSocials)) {
          setSocials(newSocials);
        }

        // 设置经验值
        if (currentXP !== (processedUserData.experience || 0)) {
          setCurrentXP(processedUserData.experience || 0);
        }

        // 更新本地缓存
        const storedUser = localStorage.getItem("zhige_user");
        if (storedUser) {
          const localUser = JSON.parse(storedUser);
          const updatedUser = { ...localUser, ...processedUserData };
          if (JSON.stringify(localUser) !== JSON.stringify(updatedUser)) {
            localStorage.setItem("zhige_user", JSON.stringify(updatedUser));
            // 更新用户角色
            setUserRole(updatedUser.role || "USER");
          }
        }
      } else {
        // 用户未登录或资料不存在，跳转到登录页
        toast.error(userRes.message || "加载用户资料失败，请先登录");
        router.push("/auth/login");
        return;
      }

      // 处理配置数据
      if (configRes.success && configRes.data) {
        console.log("✅ [Server] 已加载配置数据");
        const configData = configRes.data;
        setIndustries(configData.industries || []);
        setPositions(configData.positions || []);
        setSystemAvatars(configData.systemAvatars || []);
        setLevelRules(configData.levelRules || []);

        // 如果用户没有头像，使用默认头像
        if (
          userRes.success &&
          userRes.data &&
          !userRes.data.avatar &&
          configData.systemAvatars &&
          configData.systemAvatars.length > 0
        ) {
          setAvatarUrl(configData.systemAvatars[0]);
        }
      }
    } catch (error) {
      console.error("❌ 加载数据失败:", error);
      toast.error("网络请求失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) return toast.error("图片需小于 5MB");
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
        toast.success("图片读取成功");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSocial = (key: keyof typeof socials) => {
    setSocials((prev) => ({ ...prev, [key]: !prev[key] }));
    toast.info(socials[key] ? "已解除绑定" : "模拟授权成功");
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  async function handleSubmit(formData: FormData) {
    setSaving(true);

    // 直接从当前状态获取数据，确保数据完整
    const submitData = {
      avatar: avatarUrl,
      tags: tags.join(","),
      nickname: profile.nickname,
      gender: profile.gender,
      position: profile.position,
      industry: profile.industry,
      bio: profile.bio,
      phone: profile.phone,
      wechatId: socials.wechat ? "bound" : "",
      alipayId: socials.alipay ? "bound" : "",
      weiboId: socials.weibo ? "bound" : "",
      qqId: socials.qq ? "bound" : "",
    };

    console.log("=== 前端调试信息 ===");
    console.log("FormData初始状态:", [...formData.entries()]);

    // 构建 FormData 用于提交
    formData.set("avatar", submitData.avatar);
    formData.set("tags", submitData.tags);
    formData.set("nickname", submitData.nickname);
    formData.set("gender", Number(submitData.gender).toString());
    formData.set("position", submitData.position);
    formData.set("industry", submitData.industry);
    formData.set("bio", submitData.bio);
    formData.set("phone", submitData.phone);
    formData.set("wechatId", submitData.wechatId);
    formData.set("alipayId", submitData.alipayId);
    formData.set("weiboId", submitData.weiboId);
    formData.set("qqId", submitData.qqId);

    // 确保 UserId 存在
    const storedUser = localStorage.getItem("zhige_user");
    if (!storedUser) {
      toast.error("用户未登录，请重新登录");
      router.push("/auth/login");
      setSaving(false);
      return;
    }
    const user = JSON.parse(storedUser);
    if (!user.id) {
      toast.error("用户信息不完整，请重新登录");
      router.push("/auth/login");
      setSaving(false);
      return;
    }
    const userId = user.id;
    formData.set("userId", userId);

    console.log("FormData最终状态:", [...formData.entries()]);
    console.log("传递的userId:", userId);

    // 立即更新 React 状态
    setProfile((prev) => ({
      ...prev,
      nickname: submitData.nickname,
      gender: submitData.gender,
      position: submitData.position,
      industry: submitData.industry,
      bio: submitData.bio,
      phone: submitData.phone,
    }));

    // 尝试请求服务器
    let isSuccess = false;
    try {
      const res = await updateProfile(formData);
      if (res.success) {
        isSuccess = true;
        toast.success(res.message);
        
        // 更新经验值状态
        if (res.data && res.data.experience !== undefined) {
          setCurrentXP(res.data.experience);
        }
      } else {
        console.error("Server update failed:", res.message);
        toast.error(res.message || "保存失败，请稍后重试");
      }
    } catch (error) {
      console.error("Request failed", error);
      toast.error("网络请求失败，请检查网络连接");
    }

    setSaving(false);

    // 只有服务器更新成功后，才更新本地缓存
    if (isSuccess) {
      const stored = localStorage.getItem("zhige_user");
      let baseUser = stored ? JSON.parse(stored) : { id: userId };

      const updatedUser = {
        ...baseUser,
        ...submitData,
        id: userId,
      };

      console.log("💾 持久化到本地:", updatedUser);
      localStorage.setItem("zhige_user", JSON.stringify(updatedUser));

      // 强制更新状态，使用新对象触发 React 重新渲染
      const newProfile = { ...updatedUser };
      setProfile(newProfile);

      // 强制表单重新渲染
      setRefreshKey((prev) => prev + 1);

      // 触发全局事件，通知 Header 等组件更新头像
      window.dispatchEvent(new Event("storage"));

      // 不需要重新加载服务器数据，因为我们已经有了最新的数据
    }
  }

  const calcLevelInfo = (xp: number, role: string = "USER") => {
    // 所有用户都按照普通用户的等级规则升级
    const cur = [...levelRules].reverse().find((r) => xp >= r.xp) ||
      levelRules[0] || {
        lv: 1,
        xp: 0,
        title: "知阁萌新",
        color: "text-slate-500",
        bg: "bg-slate-500",
        border: "border-slate-200",
        privileges: [],
      };
    const next = levelRules.find((r) => r.lv === cur.lv + 1);
    return { cur, next };
  };

  // 使用 useState 和 useEffect 来安全获取用户角色
  const [userRole, setUserRole] = useState("USER");
  const [levelInfo, setLevelInfo] = useState({
    cur: {
      lv: 1,
      xp: 0,
      title: "知阁萌新",
      color: "text-slate-500",
      bg: "bg-slate-500",
      border: "border-slate-200",
      privileges: [],
    },
    next: {
      lv: 2,
      xp: 500,
      title: "进阶学徒",
      color: "text-emerald-500",
      bg: "bg-emerald-500",
      border: "border-emerald-200",
      privileges: [],
    },
  });

  useEffect(() => {
    // 只在浏览器环境中访问 localStorage
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("zhige_user");
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          setUserRole(user.role || "USER");
        } catch (error) {
          console.error("解析用户信息失败:", error);
        }
      }
    }
  }, []);

  useEffect(() => {
    const info = calcLevelInfo(currentXP, userRole);
    setLevelInfo(info);
  }, [currentXP, userRole]);

  const curLvl = levelInfo.cur;
  const nextLvl = levelInfo.next;
  const progressPercent = nextLvl
    ? Math.min(
        100,
        Math.max(0, ((currentXP - curLvl.xp) / (nextLvl.xp - curLvl.xp)) * 100),
      )
    : 100;

  // 🌟 修复后的等级规则弹窗 (防截断 & 隐藏滚动条)
  const LevelRulesModal = () => (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={() => setShowLevelModal(false)}
    >
      <div
        className="relative flex max-h-[85vh] w-full max-w-lg animate-zoom-in flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - 固定在顶部 */}
        <div className="relative shrink-0 px-6 pb-2 pt-6 text-center">
          <button
            onClick={() => setShowLevelModal(false)}
            className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100"
          >
            <X size={20} />
          </button>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-200">
            <Crown size={32} />
          </div>
          <h3 className="text-xl font-black text-slate-800">
            知阁等级权益体系
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            通过发布资源、消费积分、完善资料获取 XP 经验值（XP 是经验值的缩写）
          </p>
        </div>

        {/* Content - 内部独立滚动区域 */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-4 [-ms-overflow-style:'none'] [scrollbar-width:'none'] [&::-webkit-scrollbar]:hidden">
          {/* 等级规则 */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700">等级规则</h4>
            {levelRules.map((rule, index) => {
              const nextLevel = levelRules[index + 1];
              const xpRange = nextLevel
                ? `${rule.xp} - ${nextLevel.xp - 1} XP`
                : `${rule.xp}+ XP`;
              return (
                <div
                  key={rule.lv}
                  className={`flex items-center rounded-xl border p-4 transition-all ${currentXP >= rule.xp ? "border-indigo-200 bg-slate-50 ring-1 ring-indigo-100" : "border-slate-100 bg-white opacity-60"}`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-black text-white shadow-md ${rule.bg}`}
                  >
                    Lv.{rule.lv}
                  </div>
                  <div className="ml-4 flex-1">
                    <div className="mb-1 flex items-center justify-between">
                      <h4 className={`font-bold ${rule.color}`}>
                        {rule.title}
                      </h4>
                      <span className="rounded border bg-white px-2 py-0.5 font-mono text-[10px] text-slate-500">
                        {xpRange}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rule.privileges.map((p, i) => (
                        <span
                          key={i}
                          className="rounded-md border bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  {currentXP >= rule.xp && (
                    <div className="ml-2 text-emerald-500">
                      <CheckCircle2 size={16} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 经验值获取途径 */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-700">经验值获取途径</h4>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">完善个人资料</span>
                  <span className="font-bold text-indigo-600">50-200 XP</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">发布资源</span>
                  <span className="font-bold text-indigo-600">
                    100-500 XP/篇
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">资源被下载</span>
                  <span className="font-bold text-indigo-600">10-50 XP/次</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">每日签到</span>
                  <span className="font-bold text-indigo-600">5-10 XP</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">社交账号绑定</span>
                  <span className="font-bold text-indigo-600">
                    100-150 XP/个
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 等级调整规则 */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-700">等级调整规则</h4>
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <p className="mb-1">
                <strong>升级：</strong>经验值达到对应等级要求自动升级
              </p>
              <p>
                <strong>降级：</strong>30天不活跃或违规行为将导致等级下降
              </p>
            </div>
          </div>
        </div>

        {/* Footer - 吸底固定 */}
        <div className="sticky bottom-0 shrink-0 border-t border-slate-100 bg-white p-6 pt-4 text-center">
          <p className="text-xs text-slate-400">
            您当前经验值：
            <span className="mx-1 text-lg font-bold text-indigo-600">
              {currentXP} XP
            </span>
            （XP 是经验值的缩写）
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-indigo-500 transition-all duration-1000"
              style={{ width: `${Math.min(100, (currentXP / 20000) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );

  // 🌟 修复后的头像预览弹窗 (防超大尺寸截断)
  const AvatarModal = () => (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm"
      onClick={() => setShowAvatarModal(false)}
    >
      <div
        className="relative flex max-h-[85vh] w-full max-w-2xl animate-zoom-in flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4">
          <h3 className="font-bold text-slate-800">查看头像</h3>
          <button
            onClick={() => setShowAvatarModal(false)}
            className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex flex-1 items-center justify-center overflow-y-auto bg-slate-50 p-6 [-ms-overflow-style:'none'] [scrollbar-width:'none'] [&::-webkit-scrollbar]:hidden">
          {avatarUrl && (
            <img
              src={avatarUrl}
              alt="放大头像"
              className="max-h-full max-w-full rounded-xl object-contain shadow-sm"
            />
          )}
        </div>
      </div>
    </div>
  );

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center text-indigo-500">
        <Loader2 className="animate-spin" size={40} />
      </div>
    );

  return (
    <div className="animate-fade-in-up space-y-6 pb-20">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900">个人设置</h1>
          <p className="mt-1 text-sm text-slate-500">
            完善资料以提升账号安全与等级
          </p>
        </div>
        <div
          onClick={() => setShowLevelModal(true)}
          className="group flex cursor-pointer items-center gap-3 rounded-full border border-slate-200 bg-white py-2 pl-2 pr-4 shadow-sm transition-all hover:shadow-md"
        >
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-black text-white ${curLvl.bg}`}
          >
            v{curLvl.lv}
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold ${curLvl.color}`}>
                {curLvl.title}
              </span>
              <ChevronRight
                size={12}
                className="text-slate-300 transition-transform group-hover:translate-x-1"
              />
            </div>
            {nextLvl ? (
              <div className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full ${curLvl.bg}`}
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            ) : (
              <span className="text-[10px] font-bold text-amber-500">
                MAX LEVEL
              </span>
            )}
          </div>
        </div>
      </div>

      <form
        key={refreshKey}
        action={handleSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-4">
          <div className="relative flex flex-col items-center overflow-hidden rounded-[2rem] border border-slate-100 bg-white p-8 shadow-sm">
            <div className="absolute left-0 top-0 h-24 w-full bg-gradient-to-b from-slate-50 to-transparent"></div>
            <div
              className="group relative mb-4 h-32 w-32 cursor-pointer"
              onClick={() => setShowAvatarModal(true)}
            >
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt="avatar"
                  className={`h-full w-full rounded-full border-4 border-white object-cover shadow-xl transition-transform group-hover:scale-105 ${curLvl.lv >= 5 ? "ring-2 ring-amber-400 ring-offset-2" : ""}`}
                />
              )}
              {curLvl.lv >= 5 && (
                <div className="absolute -right-2 -top-2 z-10 animate-bounce rounded-full border-2 border-white bg-amber-500 p-1.5 text-white shadow-lg">
                  <Crown size={14} />
                </div>
              )}
              <div
                className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-slate-900 p-2 text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAvatarModal(true);
                }}
              >
                <Search size={14} />
              </div>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
            <h3 className="text-xl font-black text-slate-800">
              {profile?.nickname || "新用户"}
            </h3>
            <div className="mt-6 flex w-full gap-2">
              <button
                type="button"
                onClick={() =>
                  setAvatarUrl(
                    systemAvatars[
                      Math.floor(Math.random() * systemAvatars.length)
                    ],
                  )
                }
                className="flex-1 rounded-xl bg-slate-50 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100"
              >
                <Palette size={14} className="mr-1 inline" /> 随机
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white transition-colors hover:bg-black"
              >
                <Upload size={14} className="mr-1 inline" /> 上传图像
              </button>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white bg-white/60 p-6 shadow-sm backdrop-blur-xl">
            <div className="mb-4 flex items-center gap-2 px-1">
              <LayoutGrid size={16} className="text-indigo-500" />
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                热门头像
              </span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {systemAvatars.map((url, idx) => (
                <div
                  key={idx}
                  onClick={() => setAvatarUrl(url)}
                  className={`aspect-square cursor-pointer overflow-hidden rounded-xl border-2 shadow-sm transition-transform hover:scale-110 hover:border-indigo-400 ${avatarUrl === url ? "border-indigo-500 ring-2 ring-indigo-100" : "border-transparent"}`}
                >
                  <img
                    src={url}
                    alt={`avatar-${idx}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          <div
            className={`relative overflow-hidden rounded-[2rem] p-6 text-white shadow-xl transition-all ${completeness >= 100 ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-200" : "bg-gradient-to-br from-indigo-600 to-purple-600 shadow-indigo-200"}`}
          >
            <div className="absolute right-0 top-0 -mr-10 -mt-10 h-32 w-32 rounded-full bg-white opacity-10 blur-2xl"></div>
            <div className="relative z-10 mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-white/20 p-2">
                  <Trophy size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold">
                    {nextLvl ? "升级挑战" : "已达巅峰"}
                  </h4>
                  <p className="text-[10px] opacity-80">
                    {nextLvl
                      ? `目标：Lv.${nextLvl.lv} ${nextLvl.title}`
                      : "您是知阁传奇！"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black">{currentXP}</span>
                <span className="block text-[10px] opacity-60">
                  / {nextLvl ? nextLvl.xp : "MAX"} XP
                </span>
              </div>
            </div>
            <div className="relative mb-4 h-2 overflow-hidden rounded-full bg-black/20">
              <div
                className="absolute left-0 top-0 h-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)] transition-all duration-1000"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            {completeness < 100 && levelInfo.cur.lv < 2 ? (
              <div className="rounded-xl bg-black/20 p-3 backdrop-blur-sm">
                <div className="mb-1 flex justify-between text-[10px] font-bold">
                  <span>资料完整度 ({completeness}%)</span>
                  <span className="text-yellow-300">+100 XP 奖励</span>
                </div>
                <p className="text-[10px] opacity-70">
                  完善资料可快速升级，解锁 Lv2 身份标识！
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-100">
                <CheckCircle2 size={14} /> 资料奖励已领取
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowLevelModal(true)}
              className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg bg-white/10 py-2 text-xs font-bold transition-colors hover:bg-white/20"
            >
              <Info size={12} /> 查看等级权益表
            </button>
          </div>
        </div>

        <div className="relative rounded-[2rem] border border-slate-100 bg-white p-8 shadow-sm lg:col-span-8">
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold text-slate-500">
                昵称
              </label>
              <input
                name="nickname"
                value={profile?.nickname || ""}
                onChange={handleInputChange}
                className="h-12 w-full rounded-xl border-none bg-slate-50 px-4 text-sm font-bold text-slate-700 transition-all placeholder:font-normal focus:ring-2 focus:ring-indigo-100"
                placeholder="请输入昵称"
              />
            </div>
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold text-slate-500">
                性别
              </label>
              <div className="relative">
                <select
                  name="gender"
                  value={profile?.gender || "0"}
                  onChange={handleSelectChange}
                  className="h-12 w-full cursor-pointer appearance-none rounded-xl border-none bg-slate-50 px-4 text-sm font-bold text-slate-700 transition-all hover:bg-slate-100 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="0">保密</option>
                  <option value="1">男</option>
                  <option value="2">女</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold text-slate-500">
                职位
              </label>
              <div className="relative">
                <select
                  name="position"
                  value={profile?.position || ""}
                  onChange={handleSelectChange}
                  className="h-12 w-full cursor-pointer appearance-none rounded-xl border-none bg-slate-50 px-4 text-sm font-bold text-slate-700 transition-all hover:bg-slate-100 focus:ring-2 focus:ring-indigo-100"
                >
                  {positions.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold text-slate-500">
                行业
              </label>
              <div className="relative">
                <select
                  name="industry"
                  value={profile?.industry || ""}
                  onChange={handleSelectChange}
                  className="h-12 w-full cursor-pointer appearance-none rounded-xl border-none bg-slate-50 px-4 text-sm font-bold text-slate-700 transition-all hover:bg-slate-100 focus:ring-2 focus:ring-indigo-100"
                >
                  {industries.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
              </div>
            </div>
          </div>
          <div className="mb-8 space-y-1.5">
            <label className="ml-1 text-xs font-bold text-slate-500">
              个人简介
            </label>
            <textarea
              name="bio"
              value={profile?.bio || ""}
              onChange={handleInputChange}
              className="h-24 w-full resize-none rounded-xl border-none bg-slate-50 p-4 text-sm font-medium text-slate-700 transition-all placeholder:font-normal focus:ring-2 focus:ring-indigo-100"
              placeholder="简单介绍一下自己..."
            />
          </div>
          <div className="mb-8 space-y-1.5">
            <label className="ml-1 text-xs font-bold text-slate-500">
              标签 (回车添加)
            </label>
            <div className="flex min-h-[50px] flex-wrap gap-2 rounded-xl bg-slate-50 p-3">
              {tags.map((t, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-indigo-600 shadow-sm"
                >
                  {t}{" "}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((x) => x !== t))}
                    className="hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="min-w-[80px] flex-1 bg-transparent text-sm font-bold text-slate-700 outline-none"
                placeholder="输入标签..."
              />
            </div>
          </div>
          <div className="border-t border-slate-100 pt-6">
            <label className="mb-4 block text-xs font-bold uppercase text-slate-400">
              社交账号绑定 (提升账号安全分)
            </label>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                {
                  k: "wechat",
                  n: "微信",
                  icon: "/icons/wechat.png",
                  c: "text-green-600",
                  b: "bg-green-50",
                },
                {
                  k: "alipay",
                  n: "支付宝",
                  icon: "/icons/alipay.png",
                  c: "text-blue-600",
                  b: "bg-blue-50",
                },
                {
                  k: "weibo",
                  n: "微博",
                  icon: "/icons/xinlang.png",
                  c: "text-red-600",
                  b: "bg-red-50",
                },
                {
                  k: "qq",
                  n: "QQ",
                  icon: "/icons/qq.png",
                  c: "text-sky-600",
                  b: "bg-sky-50",
                },
              ].map((item) => {
                const isBound = socials[item.k as keyof typeof socials];
                return (
                  <div
                    key={item.k}
                    onClick={() => toggleSocial(item.k as keyof typeof socials)}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-all ${isBound ? "border-indigo-200 bg-indigo-50/50" : "border-slate-100 hover:border-slate-300"}`}
                  >
                    <img
                      src={item.icon}
                      alt={item.n}
                      className="h-8 w-8 rounded-lg"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-700">
                        {item.n}
                      </span>
                      <span
                        className={`text-[10px] ${isBound ? "text-indigo-500" : "text-slate-400"}`}
                      >
                        {isBound ? "已绑定" : "去绑定"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-10 flex justify-end">
            <button
              disabled={saving}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-8 py-3.5 font-bold text-white shadow-lg shadow-emerald-200 transition-all hover:from-emerald-600 hover:to-teal-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Save size={18} />
              )}
              {saving ? "正在保存..." : "保存所有更改"}
            </button>
          </div>
        </div>
      </form>
      {showLevelModal && <LevelRulesModal />}
      {showAvatarModal && <AvatarModal />}
    </div>
  );
}
