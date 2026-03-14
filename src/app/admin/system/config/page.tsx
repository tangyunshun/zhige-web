"use client";

import { useState } from "react";
import {
  Settings,
  Globe,
  Shield,
  Bell,
  Database,
  Server,
  Mail,
  CreditCard,
  Image,
  Clock,
  Save,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Info,
  ChevronRight,
  Zap,
} from "lucide-react";

interface ConfigItem {
  key: string;
  label: string;
  value: string | number | boolean;
  type: "text" | "number" | "boolean" | "select" | "textarea";
  options?: { value: string; label: string }[];
  description?: string;
}

interface ConfigGroup {
  id: string;
  name: string;
  icon: any;
  description: string;
  items: ConfigItem[];
}

const configGroups: ConfigGroup[] = [
  {
    id: "basic",
    name: "基础配置",
    icon: Globe,
    description: "网站基础信息与全局设置",
    items: [
      {
        key: "site_name",
        label: "网站名称",
        value: "知阁",
        type: "text",
        description: "显示在浏览器标签页和页面标题",
      },
      {
        key: "site_description",
        label: "网站描述",
        value: "知识分享与创作平台",
        type: "text",
        description: "用于SEO和分享时的描述文字",
      },
      {
        key: "site_keywords",
        label: "SEO关键词",
        value: "知识,创作,分享,社区",
        type: "text",
        description: "多个关键词用逗号分隔",
      },
      {
        key: "icp_number",
        label: "ICP备案号",
        value: "京ICP备XXXXXXXX号",
        type: "text",
      },
      {
        key: "contact_email",
        label: "联系邮箱",
        value: "contact@zhige.com",
        type: "text",
      },
      {
        key: "customer_service",
        label: "客服电话",
        value: "400-XXX-XXXX",
        type: "text",
      },
    ],
  },
  {
    id: "upload",
    name: "上传配置",
    icon: Image,
    description: "文件上传限制与存储设置",
    items: [
      {
        key: "max_file_size",
        label: "单文件最大限制(MB)",
        value: 100,
        type: "number",
        description: "单个文件上传大小限制",
      },
      {
        key: "max_daily_upload",
        label: "每日上传上限",
        value: 50,
        type: "number",
        description: "用户每日可上传文件数量",
      },
      {
        key: "allowed_types",
        label: "允许的文件类型",
        value: "jpg,png,pdf,doc,mp4",
        type: "text",
        description: "多个类型用逗号分隔",
      },
      {
        key: "storage_provider",
        label: "存储服务商",
        value: "aliyun",
        type: "select",
        options: [
          { value: "aliyun", label: "阿里云OSS" },
          { value: "tencent", label: "腾讯云COS" },
          { value: "qiniu", label: "七牛云" },
          { value: "local", label: "本地存储" },
        ],
      },
      {
        key: "cdn_enabled",
        label: "启用CDN加速",
        value: true,
        type: "boolean",
      },
    ],
  },
  {
    id: "points",
    name: "积分配置",
    icon: Zap,
    description: "积分获取与消耗规则",
    items: [
      {
        key: "points_register",
        label: "注册奖励积分",
        value: 100,
        type: "number",
      },
      {
        key: "points_daily_login",
        label: "每日登录积分",
        value: 5,
        type: "number",
      },
      {
        key: "points_upload",
        label: "上传文件积分",
        value: 10,
        type: "number",
      },
      {
        key: "points_download",
        label: "下载消耗积分",
        value: 5,
        type: "number",
      },
      {
        key: "points_comment",
        label: "评论获得积分",
        value: 2,
        type: "number",
      },
      { key: "points_like", label: "点赞获得积分", value: 1, type: "number" },
      {
        key: "points_max_daily",
        label: "每日积分上限",
        value: 200,
        type: "number",
        description: "用户每日通过互动最多获得的积分",
      },
    ],
  },
  {
    id: "withdraw",
    name: "提现配置",
    icon: CreditCard,
    description: "用户提现规则与限制",
    items: [
      {
        key: "withdraw_min",
        label: "最低提现金额(元)",
        value: 10,
        type: "number",
      },
      {
        key: "withdraw_max",
        label: "单次最高提现(元)",
        value: 5000,
        type: "number",
      },
      {
        key: "withdraw_daily_limit",
        label: "每日提现次数",
        value: 3,
        type: "number",
      },
      {
        key: "withdraw_fee_rate",
        label: "提现手续费率(%)",
        value: 0.6,
        type: "number",
        description: "提现时收取的手续费比例",
      },
      {
        key: "withdraw_audit_enabled",
        label: "开启提现审核",
        value: true,
        type: "boolean",
      },
      {
        key: "withdraw_auto_amount",
        label: "自动通过金额(元)",
        value: 100,
        type: "number",
        description: "低于此金额自动通过审核",
      },
    ],
  },
  {
    id: "security",
    name: "安全配置",
    icon: Shield,
    description: "账户安全与访问控制",
    items: [
      {
        key: "login_captcha",
        label: "登录验证码",
        value: true,
        type: "boolean",
        description: "登录时是否需要验证码",
      },
      {
        key: "login_fail_limit",
        label: "登录失败锁定次数",
        value: 5,
        type: "number",
        description: "连续失败多少次后锁定账户",
      },
      {
        key: "lock_duration",
        label: "账户锁定时长(分钟)",
        value: 30,
        type: "number",
      },
      {
        key: "password_min_length",
        label: "密码最小长度",
        value: 8,
        type: "number",
      },
      {
        key: "password_require_special",
        label: "密码需特殊字符",
        value: true,
        type: "boolean",
      },
      {
        key: "session_timeout",
        label: "会话超时时间(小时)",
        value: 24,
        type: "number",
      },
      {
        key: "two_factor_enabled",
        label: "开启双因素认证",
        value: false,
        type: "boolean",
      },
    ],
  },
  {
    id: "notification",
    name: "通知配置",
    icon: Bell,
    description: "系统通知与消息推送",
    items: [
      {
        key: "email_notification",
        label: "邮件通知",
        value: true,
        type: "boolean",
      },
      {
        key: "sms_notification",
        label: "短信通知",
        value: false,
        type: "boolean",
      },
      {
        key: "push_notification",
        label: "站内推送",
        value: true,
        type: "boolean",
      },
      {
        key: "smtp_server",
        label: "SMTP服务器",
        value: "smtp.example.com",
        type: "text",
      },
      { key: "smtp_port", label: "SMTP端口", value: 465, type: "number" },
      {
        key: "smtp_user",
        label: "SMTP用户名",
        value: "noreply@zhige.com",
        type: "text",
      },
    ],
  },
  {
    id: "system",
    name: "系统配置",
    icon: Server,
    description: "系统运行参数设置",
    items: [
      {
        key: "cache_ttl",
        label: "缓存有效期(秒)",
        value: 3600,
        type: "number",
      },
      { key: "page_size", label: "默认分页大小", value: 20, type: "number" },
      {
        key: "log_level",
        label: "日志级别",
        value: "info",
        type: "select",
        options: [
          { value: "debug", label: "Debug" },
          { value: "info", label: "Info" },
          { value: "warn", label: "Warning" },
          { value: "error", label: "Error" },
        ],
      },
      {
        key: "maintenance_mode",
        label: "维护模式",
        value: false,
        type: "boolean",
        description: "开启后用户将看到维护页面",
      },
      {
        key: "maintenance_message",
        label: "维护公告",
        value: "系统正在升级维护中，请稍后访问",
        type: "textarea",
      },
    ],
  },
];

export default function SystemConfigPage() {
  const [configs, setConfigs] = useState(configGroups);
  const [activeGroup, setActiveGroup] = useState("basic");
  const [hasChanges, setHasChanges] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    msg: "",
    type: "success" as "success" | "error",
  });

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const updateConfig = (groupId: string, key: string, value: any) => {
    setConfigs(
      configs.map((group) => {
        if (group.id === groupId) {
          return {
            ...group,
            items: group.items.map((item) =>
              item.key === key ? { ...item, value } : item,
            ),
          };
        }
        return group;
      }),
    );
    setHasChanges(true);
  };

  const handleSave = () => {
    showToast("配置保存成功，部分设置将在下次重启后生效");
    setHasChanges(false);
  };

  const handleReset = () => {
    setConfigs(configGroups);
    setHasChanges(false);
    showToast("已重置为默认配置");
  };

  const currentGroup = configs.find((g) => g.id === activeGroup);

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC]">
      {toast.show && (
        <div
          className={`fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg ${
            toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
          } text-white`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertTriangle size={16} />
          )}
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      <div className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="shrink-0 border-b border-slate-100 p-4">
          <h1 className="text-lg font-bold text-slate-800">系统配置</h1>
          <p className="mt-1 text-xs text-slate-500">管理系统全局参数</p>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="space-y-1">
            {configs.map((group) => {
              const Icon = group.icon;
              const isActive = activeGroup === group.id;
              return (
                <button
                  key={group.id}
                  onClick={() => setActiveGroup(group.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon
                    size={18}
                    className={isActive ? "text-indigo-500" : "text-slate-400"}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{group.name}</div>
                    <div className="truncate text-[10px] text-slate-400">
                      {group.description}
                    </div>
                  </div>
                  {isActive && (
                    <ChevronRight size={14} className="text-indigo-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="shrink-0 space-y-2 border-t border-slate-100 p-3">
          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className={`flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-colors ${
              hasChanges
                ? "bg-indigo-600 text-white hover:bg-indigo-700"
                : "cursor-not-allowed bg-slate-100 text-slate-400"
            }`}
          >
            <Save size={16} />
            保存配置
          </button>
          <button
            onClick={handleReset}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            重置默认
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        {currentGroup && (
          <>
            <div className="shrink-0 border-b border-slate-200 bg-white px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                  <currentGroup.icon size={20} className="text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {currentGroup.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {currentGroup.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="max-w-3xl space-y-4">
                {currentGroup.items.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <label className="block text-sm font-medium text-slate-700">
                          {item.label}
                        </label>
                        {item.description && (
                          <p className="mt-0.5 text-xs text-slate-400">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="w-64 shrink-0">
                        {item.type === "text" && (
                          <input
                            type="text"
                            value={item.value as string}
                            onChange={(e) =>
                              updateConfig(
                                currentGroup.id,
                                item.key,
                                e.target.value,
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        )}

                        {item.type === "number" && (
                          <input
                            type="number"
                            value={item.value as number}
                            onChange={(e) =>
                              updateConfig(
                                currentGroup.id,
                                item.key,
                                Number(e.target.value),
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        )}

                        {item.type === "boolean" && (
                          <label className="relative inline-flex cursor-pointer items-center">
                            <input
                              type="checkbox"
                              checked={item.value as boolean}
                              onChange={(e) =>
                                updateConfig(
                                  currentGroup.id,
                                  item.key,
                                  e.target.checked,
                                )
                              }
                              className="peer sr-only"
                            />
                            <div
                              className={`h-6 w-11 rounded-full transition-colors ${
                                item.value ? "bg-indigo-600" : "bg-slate-200"
                              }`}
                            >
                              <div
                                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                                  item.value ? "translate-x-5" : "translate-x-0"
                                }`}
                              />
                            </div>
                          </label>
                        )}

                        {item.type === "select" && (
                          <select
                            value={item.value as string}
                            onChange={(e) =>
                              updateConfig(
                                currentGroup.id,
                                item.key,
                                e.target.value,
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          >
                            {item.options?.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        )}

                        {item.type === "textarea" && (
                          <textarea
                            value={item.value as string}
                            onChange={(e) =>
                              updateConfig(
                                currentGroup.id,
                                item.key,
                                e.target.value,
                              )
                            }
                            rows={3}
                            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex w-72 shrink-0 flex-col border-l border-slate-200 bg-white">
        <div className="shrink-0 border-b border-slate-100 p-4">
          <h3 className="text-sm font-bold text-slate-800">配置状态</h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex items-center gap-2">
                <Database size={14} className="text-slate-400" />
                <span className="text-xs font-medium text-slate-600">
                  配置项统计
                </span>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {configs.reduce((acc, g) => acc + g.items.length, 0)}
              </div>
              <div className="text-xs text-slate-500">个配置项</div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex items-center gap-2">
                <Clock size={14} className="text-slate-400" />
                <span className="text-xs font-medium text-slate-600">
                  最后更新
                </span>
              </div>
              <div className="text-sm font-medium text-slate-800">
                2024-01-15 14:30
              </div>
              <div className="text-xs text-slate-500">超级管理员</div>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <div className="mb-2 flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-500" />
                <span className="text-xs font-medium text-emerald-700">
                  系统状态
                </span>
              </div>
              <div className="text-sm font-medium text-emerald-700">
                运行正常
              </div>
              <div className="text-xs text-emerald-600">所有服务已启动</div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="mb-3 text-xs font-bold uppercase text-slate-500">
              快速操作
            </h4>
            <div className="space-y-2">
              <button className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                <RefreshCw size={14} />
                清除缓存
              </button>
              <button className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                <Database size={14} />
                导出配置
              </button>
              <button className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                <Info size={14} />
                查看日志
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
