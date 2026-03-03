"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/actions/user";
import { getAllAgreementsAction } from "@/actions/agreement";
import { toast } from "sonner";
import {
  FileText,
  Shield,
  Coins,
  Edit3,
  ChevronRight,
  Loader2,
  Plus,
} from "lucide-react";

interface AgreementItem {
  id: number;
  type: string;
  title: string;
  updatedAt: Date;
}

const AgreementManagementPage: React.FC = () => {
  const router = useRouter();
  const [agreements, setAgreements] = useState<AgreementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      const userRes = await getCurrentUser();
      if (!userRes.success || !userRes.user) {
        toast.error("请先登录");
        router.push("/");
        return;
      }

      // 检查是否为管理员
      if (
        userRes.user.role !== "admin" &&
        userRes.user.role !== "super_admin"
      ) {
        toast.error("您没有权限访问此页面");
        router.push("/");
        return;
      }

      setUser(userRes.user);

      // 获取协议列表
      const agreementsRes = await getAllAgreementsAction();
      if (agreementsRes.success && agreementsRes.data) {
        setAgreements(agreementsRes.data);
      }

      setLoading(false);
    };
    init();
  }, [router]);

  // 获取协议图标
  const getAgreementIcon = (type: string) => {
    switch (type) {
      case "terms":
        return <FileText className="h-6 w-6 text-blue-500" />;
      case "privacy":
        return <Shield className="h-6 w-6 text-green-500" />;
      case "points_service":
        return <Coins className="h-6 w-6 text-amber-500" />;
      default:
        return <FileText className="h-6 w-6 text-slate-500" />;
    }
  };

  // 获取协议描述
  const getAgreementDesc = (type: string) => {
    switch (type) {
      case "terms":
        return "用户服务协议，规定用户与平台的权利义务关系";
      case "privacy":
        return "隐私政策，说明如何收集、使用和保护用户信息";
      case "points_service":
        return "积分服务协议，规定积分的充值、使用、退款等规则";
      default:
        return "协议内容管理";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2 text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* 标题 */}
        <div className="mb-8">
          <h1 className="mb-2 text-2xl font-bold text-slate-800">协议管理</h1>
          <p className="text-slate-500">
            管理系统中的各类协议内容，支持在线编辑和实时更新
          </p>
        </div>

        {/* 协议列表 */}
        <div className="grid grid-cols-1 gap-4">
          {agreements.map((agreement) => (
            <div
              key={agreement.id}
              className="group rounded-xl border border-slate-200 bg-white p-6 transition-all hover:border-indigo-200 hover:shadow-lg"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 transition-colors group-hover:bg-indigo-50">
                    {getAgreementIcon(agreement.type)}
                  </div>
                  <div>
                    <h2 className="mb-1 text-lg font-bold text-slate-800">
                      {agreement.title}
                    </h2>
                    <p className="mb-2 text-sm text-slate-500">
                      {getAgreementDesc(agreement.type)}
                    </p>
                    <p className="text-xs text-slate-400">
                      最后更新：
                      {new Date(agreement.updatedAt).toLocaleString("zh-CN")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    router.push(`/admin/agreement/edit?type=${agreement.type}`)
                  }
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-all hover:scale-105 hover:bg-indigo-700"
                >
                  <Edit3 className="h-4 w-4" />
                  编辑
                </button>
              </div>
            </div>
          ))}

          {/* 添加新协议按钮 */}
          <button
            onClick={() => router.push("/admin/agreement/edit?type=new")}
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-6 text-slate-500 transition-all hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-600"
          >
            <Plus className="h-5 w-5" />
            <span className="font-medium">添加新协议</span>
          </button>
        </div>

        {/* 提示信息 */}
        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
              <FileText className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <h3 className="mb-1 font-bold text-amber-800">编辑提示</h3>
              <ul className="space-y-1 text-sm text-amber-700">
                <li>• 协议内容修改后将立即生效，请谨慎编辑</li>
                <li>• 建议在修改前备份重要内容</li>
                <li>• 协议内容支持 Markdown 格式</li>
                <li>• 修改后会自动记录更新时间和操作人</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgreementManagementPage;
