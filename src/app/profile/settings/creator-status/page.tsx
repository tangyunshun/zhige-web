"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  User,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ChevronRight,
} from "lucide-react";

interface UserStatus {
  isCreator: boolean;
  applicationStatus: "none" | "pending" | "approved" | "rejected";
  applicationDate?: string;
  approvalDate?: string;
}

export default function CreatorStatusPage() {
  const router = useRouter();
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isCreator: false,
    applicationStatus: "none",
  });
  const [isLoading, setIsLoading] = useState(true);

  // 模拟用户状态数据
  useEffect(() => {
    const fetchUserStatus = async () => {
      setIsLoading(true);
      try {
        // 模拟API调用
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // 模拟不同状态
        // 这里可以根据实际用户角色返回不同状态
        setUserStatus({
          isCreator: false,
          applicationStatus: "none",
        });
      } catch (error) {
        toast.error("获取状态失败");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserStatus();
  }, []);

  const handleApply = () => {
    router.push("/profile/settings/creator");
  };

  const handleCancelApplication = async () => {
    try {
      // 模拟API调用
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setUserStatus({
        isCreator: false,
        applicationStatus: "none",
      });

      toast.success("申请已取消");
    } catch (error) {
      toast.error("操作失败，请重试");
    }
  };

  const handleGiveUpCreator = async () => {
    if (confirm("确定要放弃创作者身份吗？此操作不可撤销。")) {
      try {
        // 模拟API调用
        await new Promise((resolve) => setTimeout(resolve, 1000));

        setUserStatus({
          isCreator: false,
          applicationStatus: "none",
        });

        toast.success("已成功放弃创作者身份");
      } catch (error) {
        toast.error("操作失败，请重试");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="animate-fade-in-up flex h-64 items-center justify-center">
        <Clock className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-4 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.back()}
              className="rounded-full p-1 transition hover:bg-white/10"
              aria-label="返回设置"
            >
              <ChevronRight className="h-4 w-4 rotate-180 text-white" />
            </button>
            <div>
              <h1 className="text-lg font-bold">创作者身份管理</h1>
              <p className="mt-0.5 text-xs text-indigo-100">
                管理您的创作者状态和权益
              </p>
            </div>
          </div>
          <Award className="h-8 w-8 text-white/20" />
        </div>
      </div>

      {/* 状态卡片 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">当前状态</h2>
        </div>
        <div className="p-4">
          {userStatus.isCreator ? (
            <div className="flex items-center gap-3 rounded-lg border border-green-100 bg-green-50 p-4">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <h3 className="font-semibold text-green-800">已成为创作者</h3>
                <p className="mt-1 text-xs text-green-600">
                  您已拥有创作者权限，可以上传和管理内容
                </p>
                {userStatus.approvalDate && (
                  <p className="mt-1 text-xs text-green-500">
                    认证时间：
                    {new Date(userStatus.approvalDate).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          ) : userStatus.applicationStatus === "pending" ? (
            <div className="flex items-center gap-3 rounded-lg border border-amber-100 bg-amber-50 p-4">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-amber-100">
                <Clock className="h-4 w-4 text-amber-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-amber-800">申请审核中</h3>
                <p className="mt-1 text-xs text-amber-600">
                  您的创作者申请正在审核中，预计1-3个工作日完成
                </p>
                {userStatus.applicationDate && (
                  <p className="mt-1 text-xs text-amber-500">
                    申请时间：
                    {new Date(userStatus.applicationDate).toLocaleString()}
                  </p>
                )}
              </div>
              <button
                onClick={handleCancelApplication}
                className="flex-shrink-0 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-200"
              >
                取消申请
              </button>
            </div>
          ) : userStatus.applicationStatus === "rejected" ? (
            <div className="flex items-center gap-3 rounded-lg border border-red-100 bg-red-50 p-4">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-4 w-4 text-red-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-red-800">申请未通过</h3>
                <p className="mt-1 text-xs text-red-600">
                  您的创作者申请未通过审核，请完善信息后重新申请
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-100">
                <User className="h-4 w-4 text-slate-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-800">普通用户</h3>
                <p className="mt-1 text-xs text-slate-600">
                  您当前是普通用户，可以浏览和下载内容，参与悬赏任务
                </p>
              </div>
              <button
                onClick={handleApply}
                className="flex flex-shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700"
              >
                <Award className="h-3 w-3" />
                申请成为创作者
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 权益说明 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="flex items-center gap-2 font-semibold text-slate-800">
            <Award className="h-4 w-4 text-indigo-600" />
            创作者权益
          </h2>
        </div>
        <div className="p-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <CheckCircle2 className="h-3 w-3 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-slate-800">内容创作</h3>
                <p className="mt-1 text-xs text-slate-600">
                  上传和发布各类知识资源，设置价格
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <CheckCircle2 className="h-3 w-3 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-slate-800">收益获取</h3>
                <p className="mt-1 text-xs text-slate-600">
                  通过资源销售、悬赏任务获得收益
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <CheckCircle2 className="h-3 w-3 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-slate-800">个人品牌</h3>
                <p className="mt-1 text-xs text-slate-600">
                  建立个人创作者主页，积累粉丝
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                <CheckCircle2 className="h-3 w-3 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-slate-800">专属工具</h3>
                <p className="mt-1 text-xs text-slate-600">
                  获得平台提供的创作工具和技术支持
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 常见问题 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="flex items-center gap-2 font-semibold text-slate-800">
            <AlertCircle className="h-4 w-4 text-indigo-600" />
            常见问题
          </h2>
        </div>
        <div className="p-4">
          <div className="space-y-4">
            <div>
              <h3 className="mb-1 font-medium text-slate-800">
                如何成为创作者？
              </h3>
              <p className="text-xs text-slate-600">
                点击"申请成为创作者"按钮，填写相关信息并上传代表作品，等待平台审核通过后即可成为创作者。
              </p>
            </div>
            <div>
              <h3 className="mb-1 font-medium text-slate-800">
                审核需要多长时间？
              </h3>
              <p className="text-xs text-slate-600">
                审核周期通常为1-3个工作日，审核结果会通过站内信通知您。
              </p>
            </div>
            <div>
              <h3 className="mb-1 font-medium text-slate-800">
                成为创作者有什么要求？
              </h3>
              <p className="text-xs text-slate-600">
                需要进行实名认证，具备一定的专业能力，并提交能够代表您水平的作品。
              </p>
            </div>
            <div>
              <h3 className="mb-1 font-medium text-slate-800">
                可以放弃创作者身份吗？
              </h3>
              <p className="text-xs text-slate-600">
                可以，在本页面点击"放弃创作者身份"按钮即可，但此操作不可撤销。
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 放弃创作者身份按钮 */}
      {userStatus.isCreator && (
        <div>
          <button
            onClick={handleGiveUpCreator}
            className="w-full rounded-lg border border-red-200 bg-red-50 py-3 font-semibold text-red-600 transition hover:bg-red-100"
          >
            放弃创作者身份
          </button>
          <p className="mt-2 text-center text-xs text-red-500">
            此操作不可撤销，放弃后将失去创作者所有权限
          </p>
        </div>
      )}
    </div>
  );
}
