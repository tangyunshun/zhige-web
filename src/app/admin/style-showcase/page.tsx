"use client";

import React, { useState } from "react";
import AdminHeader from "../components/AdminHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle, XCircle, Info, ChevronDown, ChevronRight, CheckCircle2 } from "lucide-react";

const StyleShowcasePage = () => {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    buttons: true,
    badges: true,
    cards: true,
    alerts: true,
    toasts: true,
    inputs: true,
    inconsistent: true,
    modals: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const SectionHeader = ({ 
    title, 
    section, 
    description 
  }: { 
    title: string; 
    section: string; 
    description: string;
  }) => (
    <div 
      className="flex items-center gap-3 cursor-pointer mb-4"
      onClick={() => toggleSection(section)}
    >
      {expandedSections[section] ? (
        <ChevronDown className="w-5 h-5 text-slate-500" />
      ) : (
        <ChevronRight className="w-5 h-5 text-slate-500" />
      )}
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
    </div>
  );

  const StyleInfo = ({ 
    location, 
    usage, 
    purpose 
  }: { 
    location: string; 
    usage: string; 
    purpose: string;
  }) => (
    <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div>
          <span className="font-medium text-slate-700">文件位置：</span>
          <code className="ml-1 text-indigo-600 bg-white px-1.5 py-0.5 rounded">{location}</code>
        </div>
        <div>
          <span className="font-medium text-slate-700">使用场景：</span>
          <span className="ml-1 text-slate-600">{usage}</span>
        </div>
        <div>
          <span className="font-medium text-slate-700">设计目的：</span>
          <span className="ml-1 text-slate-600">{purpose}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-8">
      <AdminHeader 
        title="系统样式展示"
        subtitle="集中展示系统所有样式组件、验证提示和交互效果"
      />

      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>样式说明</CardTitle>
            <CardDescription>
              本页面用于展示和审核系统中的所有样式组件。新开发的样式应先在此页面展示审核，确认无误后再应用到正式页面。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-medium text-blue-900 mb-2">🔍 审核流程</h3>
                <p className="text-blue-700">新样式 → 在此页面展示 → 审核确认 → 应用到正式页面</p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <h3 className="font-medium text-red-900 mb-2">⚠️ 样式不统一警告</h3>
                <p className="text-red-700">系统中存在大量不统一的样式，需要逐步统一规范</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <section>
          <SectionHeader 
            title="吐司提示 (Toasts)"
            section="toasts"
            description="操作成功/失败的浮层提示样式"
          />
          {expandedSections.toasts && (
            <div>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">实际使用的成功提示</h3>
                      <div className="inline-flex items-center gap-3 px-6 py-4 bg-emerald-500 text-white rounded-2xl shadow-lg">
                        <CheckCircle2 className="w-6 h-6" />
                        <span className="text-lg font-medium">积分操作成功</span>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">其他变体</h3>
                      <div className="space-y-3">
                        <div className="inline-flex items-center gap-3 px-6 py-4 bg-green-500 text-white rounded-xl shadow-lg">
                          <CheckCircle2 className="w-6 h-6" />
                          <span className="text-lg font-medium">操作成功</span>
                        </div>
                        <div className="block"></div>
                        <div className="inline-flex items-center gap-3 px-6 py-4 bg-red-500 text-white rounded-xl shadow-lg">
                          <XCircle className="w-6 h-6" />
                          <span className="text-lg font-medium">操作失败</span>
                        </div>
                        <div className="block"></div>
                        <div className="inline-flex items-center gap-3 px-6 py-4 bg-amber-500 text-white rounded-xl shadow-lg">
                          <AlertCircle className="w-6 h-6" />
                          <span className="text-lg font-medium">警告提示</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <StyleInfo 
                location="各页面自定义实现"
                usage="操作反馈提示、成功/失败通知"
                purpose="提供及时的操作反馈，提升用户体验"
              />
            </div>
          )}
        </section>

        <section>
          <SectionHeader 
            title="按钮组件 (Buttons)"
            section="buttons"
            description="系统中使用的各种按钮样式和变体"
          />
          {expandedSections.buttons && (
            <div>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">按钮变体</h3>
                      <div className="flex flex-wrap gap-3">
                        <Button>Default</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="destructive">Destructive</Button>
                        <Button variant="link">Link</Button>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">按钮尺寸</h3>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button size="sm">Small</Button>
                        <Button size="default">Default</Button>
                        <Button size="lg">Large</Button>
                        <Button size="icon">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                        </Button>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">禁用状态</h3>
                      <div className="flex flex-wrap gap-3">
                        <Button disabled>Disabled</Button>
                        <Button variant="outline" disabled>Disabled Outline</Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <StyleInfo 
                location="src/components/ui/button.tsx"
                usage="全系统通用，用于用户交互操作"
                purpose="提供统一的按钮样式，确保用户体验一致性"
              />
            </div>
          )}
        </section>

        <section>
          <SectionHeader 
            title="徽章组件 (Badges)"
            section="badges"
            description="用于状态标识、标签展示的徽章组件"
          />
          {expandedSections.badges && (
            <div>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">徽章变体</h3>
                      <div className="flex flex-wrap gap-3">
                        <Badge>Default</Badge>
                        <Badge variant="secondary">Secondary</Badge>
                        <Badge variant="outline">Outline</Badge>
                        <Badge variant="destructive">Destructive</Badge>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">实际应用示例</h3>
                      <div className="flex flex-wrap gap-3">
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">已激活</Badge>
                        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">待审核</Badge>
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-100">已封禁</Badge>
                        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">VIP用户</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <StyleInfo 
                location="src/components/ui/badge.tsx"
                usage="用户状态、内容状态、权限标识等"
                purpose="快速传达信息状态，提升信息识别效率"
              />
            </div>
          )}
        </section>

        <section>
          <SectionHeader 
            title="卡片组件 (Cards)"
            section="cards"
            description="用于内容容器和信息分组的卡片组件"
          />
          {expandedSections.cards && (
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>卡片示例</CardTitle>
                  <CardDescription>这是一个标准卡片组件，包含标题、描述和内容区域</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">卡片内容区域，可以放置任何内容。卡片组件提供统一的边框、阴影和间距样式。</p>
                </CardContent>
              </Card>
              <StyleInfo 
                location="src/components/ui/card.tsx"
                usage="数据展示、表单容器、详情页面等"
                purpose="提供统一的内容容器样式，增强页面层次感"
              />
            </div>
          )}
        </section>

        <section>
          <SectionHeader 
            title="提示/警告组件 (Alerts)"
            section="alerts"
            description="系统中使用的各种验证提示、警告信息样式"
          />
          {expandedSections.alerts && (
            <div>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-green-800">操作成功</h4>
                        <p className="text-sm text-green-700">您的操作已成功完成，数据已更新。</p>
                      </div>
                    </div>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
                      <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-800">提示信息</h4>
                        <p className="text-sm text-blue-700">这是一条提示信息，用于告知用户相关事项。</p>
                      </div>
                    </div>
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-yellow-800">警告提示</h4>
                        <p className="text-sm text-yellow-700">请注意，此操作可能会影响其他功能。</p>
                      </div>
                    </div>
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-red-800">错误提示</h4>
                        <p className="text-sm text-red-700">操作失败，请检查输入信息并重试。</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <StyleInfo 
                location="全局样式，可在任何页面使用"
                usage="表单验证、操作反馈、系统通知等"
                purpose="提供清晰的反馈机制，帮助用户理解当前状态"
              />
            </div>
          )}
        </section>

        <section>
          <SectionHeader 
            title="输入框组件 (Inputs)"
            section="inputs"
            description="表单输入框、选择框等表单元素样式"
          />
          {expandedSections.inputs && (
            <div>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">标准输入框</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">用户名</label>
                          <input 
                            type="text" 
                            placeholder="请输入用户名"
                            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">邮箱</label>
                          <input 
                            type="email" 
                            placeholder="请输入邮箱"
                            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">系统中实际使用的变体（不统一）</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">变体1: rounded-lg, focus:border-indigo-300, focus:ring-2</label>
                          <input 
                            type="text" 
                            placeholder="请输入内容"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 px-3 text-xs outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">变体2: rounded, focus:border-blue-300</label>
                          <input 
                            type="text" 
                            placeholder="请输入内容"
                            className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-300"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">变体3: rounded-lg, focus:border-purple-400, focus:bg-white</label>
                          <input 
                            type="text" 
                            placeholder="请输入内容"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-purple-400 focus:bg-white focus:ring-2 focus:ring-purple-100"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">变体4: rounded-lg, focus:border-blue-400</label>
                          <input 
                            type="text" 
                            placeholder="请输入内容"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">变体5: rounded-lg, focus:border-cyan-400</label>
                          <input 
                            type="text" 
                            placeholder="请输入内容"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-cyan-400 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">变体6: rounded-lg, focus:border-amber-400</label>
                          <input 
                            type="text" 
                            placeholder="请输入内容"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-100"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">变体7: rounded-lg, focus:border-emerald-400</label>
                          <input 
                            type="text" 
                            placeholder="请输入内容"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-700 outline-none transition-all focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                          />
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-medium text-slate-700 mb-3">选择框变体</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">标准选择框</label>
                          <select className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500">
                            <option>请选择</option>
                            <option>选项1</option>
                            <option>选项2</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">系统变体</label>
                          <select className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 pr-8 text-sm text-slate-700 outline-none transition-all focus:border-purple-400 focus:bg-white focus:ring-2 focus:ring-purple-100">
                            <option>请选择</option>
                            <option>选项1</option>
                            <option>选项2</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <StyleInfo 
                location="全局样式，可在任何页面使用"
                usage="表单填写、数据录入、搜索筛选等"
                purpose="提供统一的表单元素样式，提升表单填写体验"
              />
            </div>
          )}
        </section>

        <section>
          <SectionHeader 
            title="样式不统一问题汇总"
            section="inconsistent"
            description="系统中发现的样式不统一问题"
          />
          {expandedSections.inconsistent && (
            <div>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                      <h3 className="font-medium text-red-900 mb-3">🔴 发现的问题</h3>
                      <div className="space-y-2 text-sm text-red-800">
                        <p><strong>圆角大小不统一：</strong>rounded-md, rounded-lg, rounded-xl 混用</p>
                        <p><strong>聚焦边框颜色不统一：</strong>indigo-500, indigo-300, indigo-400, blue-300, blue-400, purple-300, purple-400, cyan-400, amber-400, emerald-400</p>
                        <p><strong>聚焦环效果不统一：</strong>有的有 focus:ring-1，有的有 focus:ring-2，有的没有 ring</p>
                        <p><strong>背景色不统一：</strong>bg-slate-50, bg-slate-50/50, bg-white 混用</p>
                        <p><strong>输入框内边距不统一：</strong>px-3 py-2, px-2 py-1, px-2 py-1.5 混用</p>
                        <p><strong>文字大小不统一：</strong>text-sm, text-xs 混用</p>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <h3 className="font-medium text-green-900 mb-3">✅ 建议统一规范</h3>
                      <div className="space-y-2 text-sm text-green-800">
                        <p><strong>圆角：</strong>统一使用 rounded-md（中圆角）</p>
                        <p><strong>聚焦边框：</strong>统一使用 focus:border-indigo-500</p>
                        <p><strong>聚焦环：</strong>统一使用 focus:ring-1 focus:ring-indigo-500</p>
                        <p><strong>背景色：</strong>默认 bg-white，禁用/只读状态 bg-slate-50</p>
                        <p><strong>内边距：</strong>统一使用 px-3 py-2</p>
                        <p><strong>文字大小：</strong>统一使用 text-sm</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <StyleInfo 
                location="需要逐步统一"
                usage="全系统样式规范"
                purpose="提升系统整体一致性和专业度"
              />
            </div>
          )}
        </section>

        <section>
          <SectionHeader 
            title="弹窗结构 (Modal Structure)"
            section="modals"
            description="系统弹窗组件的标准三段式结构"
          />
          {expandedSections.modals && (
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>防截断三段式结构</CardTitle>
                  <CardDescription>
                    在本项目中，任何时候新建或修复弹出层组件，必须严格采用此结构，以保证在 1366x768 小屏幕或 125% 缩放比例下，弹窗底部操作区永远可见，绝不被截断。
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border-2 border-dashed border-slate-300 rounded-lg bg-slate-50">
                      <h4 className="font-medium text-slate-800 mb-2">结构说明：</h4>
                      <ul className="list-disc list-inside space-y-2 text-sm text-slate-700">
                        <li><code className="bg-white px-1.5 py-0.5 rounded text-indigo-600">flex flex-col max-h-[85vh] overflow-hidden</code> - 外层主容器</li>
                        <li><code className="bg-white px-1.5 py-0.5 rounded text-green-600">shrink-0</code> - 头部标题区和底部按钮区</li>
                        <li><code className="bg-white px-1.5 py-0.5 rounded text-blue-600">flex-1 overflow-y-auto custom-scrollbar</code> - 中间内容滚动区</li>
                      </ul>
                    </div>
                    <div className="p-4 border border-slate-200 rounded-lg">
                      <h4 className="font-medium text-slate-800 mb-3">结构示例：</h4>
                      <div className="border-2 border-indigo-500 rounded-lg p-2 bg-indigo-50/30">
                        <div className="text-center p-3 bg-white border border-indigo-300 rounded mb-2 shrink-0">
                          <span className="text-sm font-medium text-indigo-700">头部标题区 (shrink-0)</span>
                        </div>
                        <div className="flex-1 min-h-[100px] max-h-[150px] overflow-y-auto bg-white border border-blue-300 rounded mb-2 p-4 custom-scrollbar">
                          <div className="space-y-2">
                            <p className="text-sm text-blue-700">中间内容滚动区 (flex-1 overflow-y-auto)</p>
                            {[1,2,3,4,5].map((i) => (
                              <p key={i} className="text-xs text-slate-500">内容行 {i} - 用于演示滚动效果</p>
                            ))}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-white border border-green-300 rounded shrink-0">
                          <span className="text-sm font-medium text-green-700">底部按钮区 (shrink-0)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <StyleInfo 
                location="项目规范，应用于所有弹窗组件"
                usage="所有 Modal/Dialog 弹出层组件"
                purpose="确保弹窗在小屏幕或缩放情况下底部按钮永远可见"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default StyleShowcasePage;
