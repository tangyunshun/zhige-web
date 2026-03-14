"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Wallet,
  Coins,
  Scissors,
  ArrowRight,
  Lightbulb,
  HeartHandshake,
  Crown,
  Activity,
  FileText,
  Gavel,
  ArrowUpRight,
  Download,
  BellRing,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function DashboardOverview() {
  const router = useRouter();
  const [greeting, setGreeting] = useState("你好");
  const [user, setUser] = useState<any>({
    nickname: "创作者",
    experience: 3500,
    level: 3,
  });

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 9) setGreeting("早安");
    else if (hour < 12) setGreeting("上午好");
    else if (hour < 18) setGreeting("下午好");
    else setGreeting("晚上好");

    const checkAuth = async () => {
      try {
        // 从 API 获取用户信息
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // 用户已登录，设置用户信息
            setUser({
              nickname: data.data.nickname || data.data.username,
              experience: data.data.experience || 3500,
              level: data.data.level || 3,
            });
            return;
          }
        }
        // 用户未登录，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/analytics");
        window.location.href = homeUrl.toString();
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/profile/analytics");
        window.location.href = homeUrl.toString();
      }
    };

    checkAuth();
  }, []);

  return (
    <div className="animate-fade-in-up space-y-6 pb-10">
      {/* ================= 模块一：情绪价值拉满的“成就勋章区” ================= */}
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        {/* 极简暖色背景光晕 */}
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-50 to-purple-50 blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-emerald-50/50 blur-2xl"></div>

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-500">
                <Sparkles size={12} />
              </span>
              <h1 className="text-xl font-black text-slate-800">
                {greeting}，{user.nickname}
              </h1>
            </div>
            <p className="text-sm font-medium text-slate-500">
              您的知识已累计帮助了{" "}
              <span className="font-bold text-indigo-600">12,504</span>{" "}
              位知阁居民，共为全网节省{" "}
              <span className="font-bold text-emerald-500">8,600</span> 小时。
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 md:w-64">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1 text-slate-700">
                <Crown size={14} className="text-amber-500" /> Lv.{user.level}{" "}
                认证大牛
              </span>
              <span className="text-indigo-600">{user.experience} XP</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-indigo-400 to-purple-500"></div>
            </div>
            <p className="text-[10px] text-slate-400">
              距离下一等级还差{" "}
              <span className="font-bold text-slate-600">500 XP</span>
              ，升级可解锁【高级创作者】徽章及更多发布额度
            </p>
          </div>
        </div>
      </div>

      {/* ================= 模块二：知阁特色的“四维资产罗盘” (80%免费 + 20%付费) ================= */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. 基础沉淀：内容库 */}
        <div className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-blue-100 hover:shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-500 transition-transform group-hover:scale-110">
              <FileText size={18} />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              总贡献干货
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <h3 className="text-2xl font-black text-slate-800">
                42{" "}
                <span className="text-sm font-medium text-slate-500">篇</span>
              </h3>
              <span className="text-[10px] font-medium text-slate-400">
                文档与帖子总数
              </span>
            </div>
          </div>
        </div>

        {/* 2. 知识共鸣：剪藏与下载 */}
        <div className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-emerald-100 hover:shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500 transition-transform group-hover:scale-110">
              <Download size={18} />
            </div>
            <span className="animate-pulse rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
              超高干货密度
            </span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              被剪藏与下载
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <h3 className="text-2xl font-black text-slate-800">
                1,205{" "}
                <span className="text-sm font-medium text-slate-500">次</span>
              </h3>
              <span className="text-[10px] font-medium text-slate-400">
                知识被保存及乐高剪藏
              </span>
            </div>
          </div>
        </div>

        {/* 3. 社区通货：积分 */}
        <div className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-amber-100 hover:shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500 transition-transform group-hover:scale-110">
              <Coins size={18} />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              可用知阁积分
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <h3 className="text-2xl font-black text-slate-800">12,850</h3>
              <span className="text-[10px] font-medium text-slate-400">
                社区通用，可用于求助/下载
              </span>
            </div>
          </div>
        </div>

        {/* 4. 商业变现：法币收益 */}
        <div className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-purple-100 hover:shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-md transition-transform group-hover:scale-110">
              <Wallet size={18} />
            </div>
            <button className="flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-purple-600">
              去提现 <ArrowRight size={10} />
            </button>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              高端法币收益
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <h3 className="text-2xl font-black text-slate-800">¥4,299.50</h3>
              <span className="text-[10px] font-medium text-slate-400">
                源自悬赏揭榜与专栏订阅
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ================= 模块三：知识流通概况 (替代原漏斗) ================= */}
        <div className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-base font-black text-slate-800">
              知识流通概况
            </h3>
            <span className="rounded-lg bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-500">
              近 30 天
            </span>
          </div>

          <div className="relative py-2 pl-4 md:pl-8">
            {/* 左侧垂直连接线 */}
            <div className="absolute bottom-6 left-[21px] top-6 w-0.5 bg-slate-100 md:left-[37px]"></div>

            {[
              {
                label: "累计阅读量",
                count: "158.4w",
                percent: "100%",
                color: "bg-slate-200",
                text: "text-slate-600",
                desc: "首页与搜索带来的纯粹流量",
              },
              {
                label: "AI 伴读触发",
                count: "45.2w",
                percent: "28.5%",
                color: "bg-blue-200",
                text: "text-blue-700",
                desc: "用户使用侧边栏解析文章次数",
              },
              {
                label: "乐高剪藏入库",
                count: "12.8w",
                percent: "8.0%",
                color: "bg-emerald-300",
                text: "text-emerald-800",
                desc: "精华段落被高亮并单独收藏",
              },
              {
                label: "获赞与互动",
                count: "8.4w",
                percent: "5.3%",
                color: "bg-amber-300",
                text: "text-amber-800",
                desc: "包含点赞、评论和百科式纠错",
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="relative mb-6 flex items-center gap-4 last:mb-0"
              >
                {/* 节点原点 */}
                <div
                  className={`relative z-10 flex h-3 w-3 shrink-0 items-center justify-center rounded-full ${step.color} ring-4 ring-white`}
                ></div>

                <div className="flex flex-1 flex-col justify-between gap-2 md:flex-row md:items-center">
                  <div className="w-36">
                    <p className="text-xs font-bold text-slate-700">
                      {step.label}
                    </p>
                    <p className="text-[10px] text-slate-400">{step.desc}</p>
                  </div>

                  {/* 水平进度条 */}
                  <div className="flex-1">
                    <div className="h-6 w-full overflow-hidden rounded-md bg-slate-50">
                      <div
                        className={`flex h-full items-center px-2 text-[10px] font-bold transition-all duration-1000 ${step.color} ${step.text}`}
                        style={{ width: step.percent }}
                      >
                        {step.count}
                      </div>
                    </div>
                  </div>

                  <div className="w-12 text-right text-[10px] font-bold text-slate-400">
                    {step.percent}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================= 模块五：社区动态与建议 ================= */}
        <div className="flex flex-col justify-between rounded-[2rem] border border-indigo-50 bg-gradient-to-b from-indigo-50/50 to-white p-6 shadow-sm">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md">
                <BellRing size={16} />
              </div>
              <h3 className="text-sm font-black text-slate-800">
                社区动态与建议
              </h3>
            </div>

            <div className="space-y-3">
              {/* 动态1：百科式纠错 */}
              <div className="rounded-xl border border-blue-100/50 bg-white p-3 shadow-sm transition-all hover:border-blue-200">
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-bold text-blue-600">【知识纠错】</span>
                  您的《前端面经》收到 3
                  条由读者提交的勘误，审核通过可奖励对方积分。
                </p>
                <button className="mt-2 text-[10px] font-bold text-blue-600 hover:underline">
                  去审核勘误 &rarr;
                </button>
              </div>

              {/* 动态2：悬赏大盘引流 */}
              <div className="rounded-xl border border-amber-100/50 bg-white p-3 shadow-sm transition-all hover:border-amber-200">
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-bold text-amber-600">【悬赏匹配】</span>
                  悬赏大厅有 2 个关于您擅长领域的求助贴，目前赏金池已达 500
                  积分，快去解答吧！
                </p>
                <button className="mt-2 text-[10px] font-bold text-amber-600 hover:underline">
                  立即前往悬赏大厅 &rarr;
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-slate-900 p-4 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HeartHandshake size={16} className="text-emerald-400" />
                <span className="text-xs font-bold">知识布道者名片</span>
              </div>
              <button className="rounded bg-white/20 px-2 py-1 text-[10px] font-bold hover:bg-white/30">
                获取海报
              </button>
            </div>
            <p className="mt-2 text-[10px] text-slate-300 opacity-80">
              邀请同行入驻知阁，Ta 每赚取 100 积分，平台将额外奖励您 50 积分。
            </p>
          </div>
        </div>
      </div>

      {/* ================= 模块四：高人气干货 Top 3 ================= */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                <Activity size={14} />
              </div>
              <h3 className="text-sm font-black text-slate-800">
                高人气干货 Top 3
              </h3>
            </div>
            <button className="text-[10px] font-bold text-slate-400 hover:text-slate-600">
              查看完整榜单
            </button>
          </div>

          <div className="space-y-3">
            {[
              {
                title: "全网最全：竞业限制协议模板(2026版)",
                metric: "12.5w 阅读",
                icon: BookOpen,
                color: "text-red-500",
                bg: "bg-red-50",
              },
              {
                title: "中小企业劳动合同标准范本",
                metric: "8,450 积分",
                icon: Coins,
                color: "text-blue-500",
                bg: "bg-blue-50",
              },
              {
                title: "大牛坐诊：劳动仲裁案件1V1咨询",
                metric: "1,205 次剪藏",
                icon: Scissors,
                color: "text-amber-500",
                bg: "bg-amber-50",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-xl border border-slate-50 p-3 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <span className="text-sm font-black text-slate-300">
                    {idx + 1}
                  </span>
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.bg} ${item.color}`}
                  >
                    <item.icon size={14} />
                  </div>
                  <p className="truncate text-xs font-bold text-slate-700">
                    {item.title}
                  </p>
                </div>
                <span className={`shrink-0 text-xs font-black ${item.color}`}>
                  {item.metric}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 高频剪藏 Top 3 (完全保留) */}
        <div className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500">
                <Scissors size={14} />
              </div>
              <h3 className="text-sm font-black text-slate-800">
                最受喜爱干货片段
              </h3>
            </div>
            <span className="text-[10px] text-slate-400">基于乐高剪藏数据</span>
          </div>

          <div className="space-y-3">
            {[
              {
                doc: "竞业限制协议模板",
                text: "第七条：关于违约金的最高赔偿上限计算公式",
                clips: 1205,
              },
              {
                doc: "公司股权代持协议标准版",
                text: "隐名股东面临的 3 大核心风险与规避条款",
                clips: 892,
              },
              {
                doc: "中小企业劳动合同标准范本",
                text: "试用期内无条件解除合同的合法前置条件",
                clips: 645,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="group rounded-xl border border-slate-50 bg-slate-50/50 p-3 transition-colors hover:border-emerald-100 hover:bg-emerald-50/30"
              >
                <div className="mb-1 flex justify-between gap-4">
                  <p className="line-clamp-1 text-xs font-medium leading-relaxed text-slate-600">
                    "{item.text}"
                  </p>
                  <span className="shrink-0 text-[11px] font-bold text-emerald-600">
                    {item.clips} 次剪藏
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <span>来自：{item.doc}</span>
                  <ArrowUpRight
                    size={10}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
