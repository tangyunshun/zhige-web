"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import {
  Sparkles,
  Users,
  Database,
  Shield,
  TrendingUp,
  Heart,
  Mail,
  Phone,
  MapPin,
  Globe,
  ArrowRight,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar variant="white" />

      {/* 头部区域 - 更紧凑 */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-600 py-12">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
        <div className="container mx-auto px-4 text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
            <img
              src="/icons/zhige.png"
              alt="知阁 Logo"
              className="h-12 w-12 rounded-xl object-cover shadow-lg"
            />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-white">知阁 ZhiGe</h1>
          <p className="mx-auto max-w-lg text-sm text-indigo-100">
            连接知识与价值，让每一份智慧都能创造价值
          </p>
        </div>
      </section>

      {/* 关于我们 - 更紧凑的卡片 */}
      <section className="py-10 bg-white">
        <div className="container mx-auto px-4">
          <div className="mb-8 text-center">
            <h2 className="mb-2 text-xl font-bold text-slate-800">关于知阁</h2>
            <p className="mx-auto max-w-2xl text-sm text-slate-600">
              知阁是一个专注于知识分享、价值创造的平台
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              {
                icon: Sparkles,
                title: "AI 伴读",
                desc: "智能解析文档",
                color: "indigo",
              },
              {
                icon: Users,
                title: "知识社区",
                desc: "连接创作者与用户",
                color: "purple",
              },
              {
                icon: Database,
                title: "知识管理",
                desc: "碎片化智能存储",
                color: "blue",
              },
              {
                icon: TrendingUp,
                title: "价值变现",
                desc: "多种变现方式",
                color: "amber",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="group rounded-xl border border-slate-100 bg-white p-4 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-${item.color}-100 transition-transform group-hover:scale-110`}
                >
                  <item.icon className={`h-5 w-5 text-${item.color}-600`} />
                </div>
                <h3 className="mb-1 text-sm font-bold text-slate-800">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 核心优势 - 更紧凑 */}
      <section className="py-10 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="mb-6 text-center">
            <h2 className="mb-2 text-xl font-bold text-slate-800">核心优势</h2>
            <p className="mx-auto max-w-2xl text-sm text-slate-600">
              先进技术 + 完善服务 = 卓越体验
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              {
                icon: Shield,
                title: "安全可靠",
                desc: "先进加密技术，保障数据安全",
              },
              {
                icon: Globe,
                title: "全球视野",
                desc: "汇聚全球优质知识资源",
              },
              {
                icon: Heart,
                title: "用户至上",
                desc: "以用户需求为中心",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:shadow-md"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-100">
                  <item.icon className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="mb-1 text-sm font-bold text-slate-800">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 联系我们 - 更紧凑 */}
      <section className="py-10 bg-white">
        <div className="container mx-auto px-4">
          <div className="mb-6 text-center">
            <h2 className="mb-2 text-xl font-bold text-slate-800">联系我们</h2>
            <p className="mx-auto max-w-2xl text-sm text-slate-600">
              有任何问题或建议，欢迎随时联系
            </p>
          </div>

          <div className="mx-auto grid max-w-3xl grid-cols-3 gap-3">
            {[
              { icon: Mail, label: "邮箱", value: "support@zhige.com" },
              { icon: Phone, label: "电话", value: "400-123-4567" },
              { icon: MapPin, label: "地址", value: "北京市海淀区" },
            ].map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center transition-all hover:bg-indigo-50 hover:border-indigo-100"
              >
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
                  <item.icon className="h-4 w-4 text-indigo-600" />
                </div>
                <h3 className="mb-1 text-xs font-medium text-slate-500">
                  {item.label}
                </h3>
                <p className="text-xs font-bold text-slate-800">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA区域 */}
      <section className="py-8 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-2 text-lg font-bold text-white">
            开始您的知识之旅
          </h2>
          <p className="mb-4 text-xs text-indigo-100">
            加入知阁，与万千创作者一起成长
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-bold text-indigo-600 transition-all hover:bg-indigo-50 hover:shadow-lg"
          >
            立即开始 <ArrowRight className="h-3 w-3" />
          </a>
        </div>
      </section>

      {/* 页脚 - 更紧凑 */}
      <footer className="bg-slate-800 py-6 text-white">
        <div className="container mx-auto px-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 pb-4">
            <div className="flex items-center gap-2">
              <img
                src="/icons/zhige.png"
                alt="知阁 Logo"
                className="h-6 w-6 rounded-lg bg-white object-cover"
              />
              <span className="text-sm font-bold">知阁 ZhiGe</span>
            </div>
            <p className="text-xs text-slate-400">
              连接知识与价值
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs md:grid-cols-4">
            <div>
              <h3 className="mb-2 font-bold">平台服务</h3>
              <ul className="space-y-1 text-slate-400">
                <li>
                  <a href="/market" className="hover:text-white">
                    灵感文库
                  </a>
                </li>
                <li>
                  <a href="/bounty" className="hover:text-white">
                    悬赏大厅
                  </a>
                </li>
                <li>
                  <a href="/upload" className="hover:text-white">
                    共享知识
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-bold">帮助中心</h3>
              <ul className="space-y-1 text-slate-400">
                <li>
                  <a href="/help" className="hover:text-white">
                    常见问题
                  </a>
                </li>
                <li>
                  <a href="/about" className="hover:text-white">
                    关于我们
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-bold">法律条款</h3>
              <ul className="space-y-1 text-slate-400">
                <li>
                  <a href="/agreement" className="hover:text-white">
                    用户协议
                  </a>
                </li>
                <li>
                  <a
                    href="/agreement/points-service"
                    className="hover:text-white"
                  >
                    积分规则
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-bold">联系我们</h3>
              <ul className="space-y-1 text-slate-400">
                <li>support@zhige.com</li>
                <li>400-123-4567</li>
              </ul>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-700 pt-4 text-center text-xs text-slate-500">
            <p>© 2026 知阁 ZhiGe. 保留所有权利。</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
