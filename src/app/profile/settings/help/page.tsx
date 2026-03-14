"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  HelpCircle,
  MessageCircle,
  FileText,
  Mail,
  ChevronRight,
  Search,
} from "lucide-react";

// 常见问题数据
const FAQS = [
  {
    question: "如何修改我的个人资料？",
    answer:
      "您可以点击左侧导航的'基本资料'，在页面中修改头像、昵称、个人简介等信息。",
  },
  {
    question: "如何申请成为创作者？",
    answer:
      "进入'账号设置' → '创作者身份'页面，点击'申请成为创作者'按钮，填写相关信息后提交审核。",
  },
  {
    question: "如何修改密码？",
    answer:
      "进入'账号设置' → '账号安全'页面，点击'修改密码'，按照提示完成密码修改。",
  },
  {
    question: "如何绑定手机号？",
    answer:
      "进入'账号设置' → '账号安全'页面，点击'绑定手机'，输入手机号并验证即可。",
  },
  {
    question: "忘记密码怎么办？",
    answer:
      "在登录页面点击'忘记密码'，通过绑定的手机号或邮箱验证后即可重置密码。",
  },
];

// 使用指南数据
const GUIDES = [
  {
    title: "新手入门",
    description: "了解知阁平台的基本功能和操作方法",
    icon: FileText,
  },
  {
    title: "创作指南",
    description: "学习如何发布优质内容和资源",
    icon: FileText,
  },
  {
    title: "收益说明",
    description: "了解创作者收益模式和提现规则",
    icon: FileText,
  },
];

export default function HelpPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // 过滤FAQ
  const filteredFaqs = FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 p-4 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push("/profile/settings")}
              className="rounded-full p-1 hover:bg-white/10 transition"
              aria-label="返回设置"
            >
              <ChevronLeft className="h-4 w-4 text-white" />
            </button>
            <div>
              <h1 className="text-lg font-bold">帮助与反馈</h1>
              <p className="mt-0.5 text-xs text-cyan-100">获取帮助和联系客服</p>
            </div>
          </div>
          <HelpCircle className="h-8 w-8 text-white/20" />
        </div>
      </div>

      {/* 搜索框 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="搜索问题..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition shadow-sm"
        />
      </div>

      {/* 常见问题 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">常见问题</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {filteredFaqs.map((faq, index) => (
            <div key={index} className="p-4">
              <button
                onClick={() =>
                  setExpandedFaq(expandedFaq === index ? null : index)
                }
                className="w-full flex items-center justify-between text-left"
              >
                <span className="font-medium text-slate-800">
                  {faq.question}
                </span>
                <ChevronRight
                  className={`h-4 w-4 text-slate-400 transition-transform ${
                    expandedFaq === index ? "rotate-90" : ""
                  }`}
                />
              </button>
              {expandedFaq === index && (
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
          {filteredFaqs.length === 0 && (
            <div className="p-4 text-center text-slate-500">
              没有找到相关问题
            </div>
          )}
        </div>
      </div>

      {/* 使用指南 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">使用指南</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {GUIDES.map((guide, index) => {
            const Icon = guide.icon;
            return (
              <button
                key={index}
                className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
                    <Icon className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-800">{guide.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{guide.description}</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            );
          })}
        </div>
      </div>

      {/* 联系客服 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">联系客服</h2>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
            <div className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
              <MessageCircle className="h-4 w-4 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-slate-800">在线客服</h3>
              <p className="mt-1 text-xs text-slate-500">工作日 9:00-18:00 在线</p>
            </div>
            <button className="flex-shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700">
              咨询
            </button>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
            <div className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
              <Mail className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-slate-800">邮件反馈</h3>
              <p className="mt-1 text-xs text-slate-500">support@zhige.com</p>
            </div>
            <button className="flex-shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50">
              发送邮件
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
