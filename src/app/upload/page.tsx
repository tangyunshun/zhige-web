"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  Play,
  Pause,
  FileText,
  CheckCircle2,
  AlertCircle,
  FileArchive,
  Image as ImageIcon,
  Trash2,
  Sparkles,
  ArrowLeft,
  Rocket,
  Zap,
  Coins,
  Target,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Package,
  LayoutDashboard,
} from "lucide-react";
import { toast } from "sonner";
import { createResourceAction } from "@/actions/content";
import { getCurrentUser } from "@/actions/user";

// 文件状态类型
type FileStatus = "pending" | "uploading" | "paused" | "success" | "error";
type PublishStatus = "unpublished" | "publishing" | "published";

interface UploadFile {
  id: string;
  file: File;
  progress: number;
  status: FileStatus;
  title: string;
  price: string;
  description: string;
  fileDescription: string;
  publishStatus: PublishStatus;
  isExpanded: boolean;
}

const sensitiveWords = [
  "敏感词1",
  "敏感词2",
  "违禁词",
  "违法",
  "色情",
  "暴力",
  "赌博",
  "毒品",
  "政治敏感",
  "诈骗",
  "反动",
];

export default function UploadPage() {
  const router = useRouter();
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [globalSubmitting, setGlobalSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [showPublishModal, setShowPublishModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 获取当前登录用户
  const [user, setUser] = useState<any>(null);
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        // 从 API 获取最新数据
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setUser(data.data);
          } else {
            // 用户未登录，重定向到首页
            const homeUrl = new URL(window.location.origin);
            homeUrl.searchParams.set("auth", "login");
            homeUrl.searchParams.set("redirect", "/upload");
            window.location.href = homeUrl.toString();
          }
        } else {
          // 用户未登录，重定向到首页
          const homeUrl = new URL(window.location.origin);
          homeUrl.searchParams.set("auth", "login");
          homeUrl.searchParams.set("redirect", "/upload");
          window.location.href = homeUrl.toString();
        }
      } catch (error) {
        // 发生错误，重定向到首页
        const homeUrl = new URL(window.location.origin);
        homeUrl.searchParams.set("auth", "login");
        homeUrl.searchParams.set("redirect", "/upload");
        window.location.href = homeUrl.toString();
      }
    };

    fetchUserInfo();
  }, [router]);

  // 1. 模拟底层分片上传引擎 (断点续传核心逻辑展示)
  useEffect(() => {
    const activeUploads = files.filter((f) => f.status === "uploading");
    if (activeUploads.length === 0) return;

    const timer = setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.status !== "uploading") return f;
          // 模拟真实的分片上传进度增加
          const increment = Math.random() * 5 + 2;
          const newProgress = Math.min(f.progress + increment, 100);
          return {
            ...f,
            progress: newProgress,
            status: newProgress === 100 ? "success" : "uploading",
          };
        }),
      );
    }, 300);

    return () => clearInterval(timer);
  }, [files]);

  // 2. 文件选择与拖拽处理
  const handleFilesAdded = (newFiles: FileList | File[]) => {
    const addedFiles: UploadFile[] = Array.from(newFiles).map((f) => ({
      id: Math.random().toString(36).substr(2, 9),
      file: f,
      progress: 0,
      status: "pending",
      title: f.name.split(".")[0],
      price: "0",
      description: "",
      fileDescription: "",
      publishStatus: "unpublished",
      isExpanded: true,
    }));

    setFiles((prev) => [...prev, ...addedFiles]);
    // 自动开始上传
    setTimeout(() => {
      setFiles((prev) =>
        prev.map((f) =>
          addedFiles.find((a) => a.id === f.id)
            ? { ...f, status: "uploading" }
            : f,
        ),
      );
    }, 100);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesAdded(e.dataTransfer.files);
    }
  }, []);

  // 3. 状态机控制：单个暂停/恢复
  const toggleStatus = (id: string, currentStatus: FileStatus) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        if (currentStatus === "uploading") return { ...f, status: "paused" };
        if (currentStatus === "paused" || currentStatus === "error")
          return { ...f, status: "uploading" };
        return f;
      }),
    );
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setSelectedFiles((prev) => prev.filter((fileId) => fileId !== id));
  };

  const toggleFileSelection = (id: string) => {
    setSelectedFiles((prev) =>
      prev.includes(id)
        ? prev.filter((fileId) => fileId !== id)
        : [...prev, id],
    );
  };

  const selectAllFiles = () => {
    if (selectedFiles.length === files.length && files.length > 0)
      setSelectedFiles([]);
    else setSelectedFiles(files.map((f) => f.id));
  };

  // 批量操作控制
  const batchPause = () => {
    setFiles((prev) =>
      prev.map((f) =>
        selectedFiles.includes(f.id) && f.status === "uploading"
          ? { ...f, status: "paused" }
          : f,
      ),
    );
  };

  const batchResume = () => {
    setFiles((prev) =>
      prev.map((f) =>
        selectedFiles.includes(f.id) &&
        (f.status === "paused" || f.status === "error")
          ? { ...f, status: "uploading" }
          : f,
      ),
    );
  };

  const batchDelete = () => {
    setFiles((prev) => prev.filter((f) => !selectedFiles.includes(f.id)));
    setSelectedFiles([]);
  };

  const clearPausedFiles = () => {
    setFiles((prev) => prev.filter((f) => f.status !== "paused"));
    setSelectedFiles((prev) =>
      prev.filter((id) => {
        const file = files.find((f) => f.id === id);
        return file && file.status !== "paused";
      }),
    );
  };

  const toggleFileExpand = (id: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isExpanded: !f.isExpanded } : f)),
    );
  };

  // 4. 敏感词检测与表单更新
  const detectSensitiveWords = (text: string): string[] => {
    return sensitiveWords.filter((word) => text.includes(word));
  };

  const validateFile = (file: UploadFile) => {
    const errors: string[] = [];
    if (!file.title.trim()) errors.push("资源标题不能为空");
    if (file.price) {
      const priceNum = Number(file.price);
      if (isNaN(priceNum) || priceNum < 0) errors.push("售价必须是非负整数");
    }

    const sensitiveInTitle = detectSensitiveWords(file.title);
    const sensitiveInDesc = detectSensitiveWords(file.description);
    const sensitiveInFileDesc = detectSensitiveWords(file.fileDescription);

    if (sensitiveInTitle.length > 0)
      errors.push(`标题包含敏感词: ${sensitiveInTitle.join(", ")}`);
    if (sensitiveInDesc.length > 0)
      errors.push(`描述包含敏感词: ${sensitiveInDesc.join(", ")}`);
    if (sensitiveInFileDesc.length > 0)
      errors.push(`文件说明包含敏感词: ${sensitiveInFileDesc.join(", ")}`);
    return errors;
  };

  const validateField = (
    id: string,
    field: keyof UploadFile,
    value: string,
  ) => {
    const file = files.find((f) => f.id === id);
    if (!file) return;
    const updatedFile = { ...file, [field]: value };
    const errors = validateFile(updatedFile);
    setValidationErrors((prev) => ({ ...prev, [id]: errors.join("; ") }));
  };

  const updateFileMeta = (
    id: string,
    field: keyof UploadFile,
    value: string,
  ) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f)),
    );
    validateField(id, field, value);
  };

  // 🔥 核心底层：构建真实的 FormData，这是文件不落盘报错的根本解法
  const buildFormData = async (file: UploadFile) => {
    const formData = new FormData();
    formData.append("title", file.title);
    formData.append("description", file.description);
    formData.append("fileDescription", file.fileDescription);
    formData.append("price", file.price || "0");

    // 从后端获取正确的用户 ID
    const currentUserRes = await getCurrentUser();
    if (!currentUserRes.success || !currentUserRes.user) {
      throw new Error("获取用户信息失败，请重新登录");
    }
    const currentUserId = currentUserRes.user.id;

    formData.append("userId", currentUserId);
    formData.append("authorName", user?.nickname || user?.username || "匿名");
    formData.append("file", file.file); // 必传！这就是真实的物理二进制文件
    return formData;
  };

  // 5. 单个文件发布
  const handleSinglePublish = async (fileId: string) => {
    if (!user) return toast.error("请先登录");
    const file = files.find((f) => f.id === fileId);
    if (!file) return;
    if (file.status !== "success") return toast.warning("请等待文件上传完成");

    const errors = validateFile(file);
    if (errors.length > 0) return toast.error(errors.join("\n"));

    setFiles((prev) =>
      prev.map((f) =>
        f.id === fileId ? { ...f, publishStatus: "publishing" } : f,
      ),
    );

    try {
      const formData = await buildFormData(file);
      const res = await createResourceAction(formData);

      if (res.success) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileId ? { ...f, publishStatus: "published" } : f,
          ),
        );
        toast.success(`"${file.title}" 发布成功！`);
        if (
          files.every((f) => f.id === fileId || f.publishStatus === "published")
        ) {
          setShowPublishModal(true);
        }
      } else {
        throw new Error(res.message);
      }
    } catch (error: any) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, publishStatus: "unpublished" } : f,
        ),
      );
      toast.error(`发布失败: ${error.message || "系统繁忙，文件落盘失败"}`);
    }
  };

  // 6. 批量发布
  const handleBatchPublish = async () => {
    if (!user) return toast.error("请先登录");
    const unpublishedFiles = files.filter(
      (f) => f.status === "success" && f.publishStatus === "unpublished",
    );
    if (unpublishedFiles.length === 0) return toast.warning("没有待发布的文件");

    const allErrors: string[] = [];
    unpublishedFiles.forEach((file) => {
      const errors = validateFile(file);
      if (errors.length > 0)
        allErrors.push(`"${file.title}": ${errors.join("; ")}`);
    });
    if (allErrors.length > 0) return toast.error(allErrors.join("\n"));

    setGlobalSubmitting(true);
    setFiles((prev) =>
      prev.map((f) =>
        unpublishedFiles.find((uf) => uf.id === f.id)
          ? { ...f, publishStatus: "publishing" }
          : f,
      ),
    );

    const publishPromises = unpublishedFiles.map(async (file) => {
      try {
        const formData = await buildFormData(file);
        const res = await createResourceAction(formData);
        if (res.success) {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === file.id ? { ...f, publishStatus: "published" } : f,
            ),
          );
          return { success: true, file };
        } else {
          throw new Error(res.message);
        }
      } catch (error: any) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === file.id ? { ...f, publishStatus: "unpublished" } : f,
          ),
        );
        return { success: false, file, message: error.message || "网络错误" };
      }
    });

    const results = await Promise.all(publishPromises);
    const successfulCount = results.filter((r) => r.success).length;
    const failedFiles = results.filter((r) => !r.success);

    setGlobalSubmitting(false);

    failedFiles.forEach((result) =>
      toast.error(
        `"${result.file.title}" 发布失败：${result.message || "系统繁忙"}`,
      ),
    );
    if (successfulCount > 0) {
      setShowPublishModal(true);
      toast.success(`批量发布完成！成功发布 ${successfulCount} 个资源`);
    } else {
      toast.warning("没有成功发布的资源，请检查错误信息");
    }
  };

  const handleContinueUpload = () => setShowPublishModal(false);
  const handleFinishPublish = () => {
    setShowPublishModal(false);
    setFiles((prev) => prev.filter((f) => f.publishStatus !== "published"));
    setSelectedFiles([]);
    toast.success("发布完成！可以继续上传新文件");
  };
  const handleGoToMarket = () => {
    setShowPublishModal(false);
    router.push("/market");
    toast.success("已跳转到灵感文库市场");
  };
  const handleGoToMyResources = () => {
    setShowPublishModal(false);
    router.push("/dashboard/content");
    toast.success("已跳转到我的资源管理");
  };

  const getFileIcon = (name: string) => {
    if (name.match(/\.(pdf)$/i))
      return <FileText className="text-rose-500" size={24} />;
    if (name.match(/\.(jpg|jpeg|png)$/i))
      return <ImageIcon className="text-blue-500" size={24} />;
    if (name.match(/\.(zip|rar)$/i))
      return <FileArchive className="text-amber-500" size={24} />;
    return <FileText className="text-indigo-500" size={24} />;
  };

  const globalProgress =
    files.length > 0
      ? files.reduce((acc, f) => acc + f.progress, 0) / files.length
      : 0;
  const publishedFiles = files.filter((f) => f.publishStatus === "published");
  const unpublishedFiles = files.filter(
    (f) => f.status === "success" && f.publishStatus === "unpublished",
  );
  const publishingFiles = files.filter((f) => f.publishStatus === "publishing");
  const canPublishAll = unpublishedFiles.length > 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 发布完成弹窗 */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                <CheckCircle size={32} className="text-emerald-600" />
              </div>
              <h3 className="text-lg font-black text-slate-800">发布完成！</h3>
              <p className="mt-1 text-sm text-slate-500">
                已成功发布 {publishedFiles.length} 个资源
              </p>
              {unpublishedFiles.length > 0 && (
                <p className="mt-1 text-sm text-amber-500">
                  还有 {unpublishedFiles.length} 个资源待发布
                </p>
              )}
            </div>
            <div className="mb-4 max-h-40 overflow-y-auto rounded-lg bg-slate-50 p-3">
              <p className="mb-2 text-xs font-bold text-slate-600">
                已发布文件：
              </p>
              {publishedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-2 py-1 text-sm text-slate-700"
                >
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  <span className="truncate">{file.title}</span>
                </div>
              ))}
              {unpublishedFiles.length > 0 && (
                <>
                  <p className="mb-2 mt-3 text-xs font-bold text-amber-600">
                    待发布文件：
                  </p>
                  {unpublishedFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-2 py-1 text-sm text-slate-700"
                    >
                      <AlertCircle size={14} className="text-amber-500" />
                      <span className="truncate">{file.title}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
            {/* 快捷操作按钮 */}
            <div className="mb-4 grid grid-cols-2 gap-2">
              <button
                onClick={handleGoToMarket}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 py-2 text-xs font-bold text-white transition-all hover:from-indigo-600 hover:to-purple-600 hover:shadow-md"
              >
                <Package size={14} />
                去市场看看
              </button>
              <button
                onClick={handleGoToMyResources}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 py-2 text-xs font-bold text-white transition-all hover:from-emerald-600 hover:to-teal-600 hover:shadow-md"
              >
                <LayoutDashboard size={14} />
                管理我的资源
              </button>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleFinishPublish}
                className="flex-1 rounded-lg bg-slate-100 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-200"
              >
                完成并关闭
              </button>
              {unpublishedFiles.length > 0 ? (
                <button
                  onClick={() => setShowPublishModal(false)}
                  className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  继续发布
                </button>
              ) : (
                <button
                  onClick={handleContinueUpload}
                  className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  继续上传
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-slate-200 bg-white px-6 shadow-sm">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft size={16} /> 返回首页
        </button>
        <div className="h-4 w-px bg-slate-200"></div>
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-black text-slate-800">上传至资料库</h1>
          <span className="hidden rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700 sm:inline-flex sm:items-center sm:gap-1">
            <Sparkles size={12} /> AI 大模型自动解析
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* 宣传横幅 */}
        <div className="mb-6 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-4 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                <Rocket size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-base font-black">
                  🚀 分享知识，创造价值，成就自我
                </h2>
                <p className="mt-0.5 text-xs text-white/90">
                  上传有价值的资料，帮助他人解决问题，同时获得积分收益！100积分
                  = 1元
                </p>
              </div>
            </div>
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              <div className="rounded-lg bg-white/10 px-3 py-1.5 text-center">
                <p className="text-lg font-black">AI</p>
                <p className="text-xs text-white/80">智能解析</p>
              </div>
              <div className="rounded-lg bg-white/10 px-3 py-1.5 text-center">
                <p className="text-lg font-black">50MB</p>
                <p className="text-xs text-white/80">单文件上限</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* 左侧：上传核心区 (占 8 列) */}
          <div className="lg:col-span-8">
            {/* 批量发布按钮 */}
            {files.length > 0 && unpublishedFiles.length > 0 && (
              <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-xs text-slate-500">待发布</p>
                      <p className="text-lg font-black text-slate-800">
                        {unpublishedFiles.length} 个资源
                      </p>
                    </div>
                    {publishedFiles.length > 0 && (
                      <div className="border-l border-slate-200 pl-4">
                        <p className="text-xs text-slate-500">已发布</p>
                        <p className="text-lg font-black text-emerald-600">
                          {publishedFiles.length} 个
                        </p>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleBatchPublish}
                    disabled={!canPublishAll || globalSubmitting}
                    className={`flex h-10 items-center justify-center rounded-lg px-6 text-sm font-black shadow-md transition-all ${canPublishAll && !globalSubmitting ? "bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700" : "cursor-not-allowed bg-slate-100 text-slate-400"}`}
                  >
                    {globalSubmitting
                      ? "发布中..."
                      : !canPublishAll
                        ? "无可发布"
                        : unpublishedFiles.length === 1
                          ? "立即发布"
                          : "批量发布"}
                  </button>
                </div>
                {publishingFiles.length > 0 && (
                  <p className="mt-2 text-xs text-indigo-600">
                    正在发布 {publishingFiles.length} 个文件...
                  </p>
                )}
              </div>
            )}

            {/* 拖拽上传框 */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 transition-all ${isDragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/30"}`}
            >
              <input
                type="file"
                multiple
                className="hidden"
                ref={fileInputRef}
                onChange={(e) =>
                  e.target.files && handleFilesAdded(e.target.files)
                }
              />
              <UploadCloud
                size={48}
                className={isDragging ? "text-indigo-500" : "text-slate-400"}
              />
              <p className="mt-4 text-base font-bold text-slate-800">
                点击或拖拽文件到此处
              </p>
              <p className="mt-1 text-center text-xs text-slate-500">
                支持 PDF、Word、PPT、Excel、图片等格式 · 单文件最大 50MB
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
                <span className="text-xs font-bold text-slate-700">
                  💡 支持断点续传及批量拖拽上传
                </span>
              </div>
            </div>

            {/* 文件列表及全套批量控制操作区域 */}
            {files.length > 0 && (
              <div className="mt-6">
                {/* 🌟 您要求的【常驻显示】批量控制栏（没选文件时变灰） 🌟 */}
                <div className="mb-4 flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={
                        selectedFiles.length === files.length &&
                        files.length > 0
                      }
                      onChange={selectAllFiles}
                      className="h-4 w-4 cursor-pointer rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs font-bold text-slate-700">
                      全选 ({selectedFiles.length}/{files.length})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={batchPause}
                      disabled={
                        selectedFiles.length === 0 ||
                        !selectedFiles.some(
                          (id) =>
                            files.find((f) => f.id === id)?.status ===
                            "uploading",
                        )
                      }
                      className="rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      批量暂停
                    </button>
                    <button
                      onClick={batchResume}
                      disabled={
                        selectedFiles.length === 0 ||
                        !selectedFiles.some((id) => {
                          const f = files.find((f) => f.id === id);
                          return (
                            f && (f.status === "paused" || f.status === "error")
                          );
                        })
                      }
                      className="rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      批量恢复
                    </button>
                    <button
                      onClick={clearPausedFiles}
                      disabled={!files.some((f) => f.status === "paused")}
                      className="rounded border border-amber-200 bg-white px-3 py-1.5 text-xs font-bold text-amber-600 transition-all hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      清空暂停
                    </button>
                    <button
                      onClick={batchDelete}
                      disabled={selectedFiles.length === 0}
                      className="rounded border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition-all hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      删除选中
                    </button>
                  </div>
                </div>

                {/* 文件列表 */}
                <div
                  className={`grid gap-4 ${files.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"}`}
                >
                  {files.map((file) => (
                    <div
                      key={file.id}
                      className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-all ${file.publishStatus === "published" ? "border-emerald-200 bg-emerald-50/20" : "border-slate-200 hover:border-indigo-200"}`}
                    >
                      <div
                        onClick={() => toggleFileExpand(file.id)}
                        className="flex cursor-pointer items-center gap-3 border-b border-slate-100 bg-slate-50/50 p-4 hover:bg-slate-100/50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedFiles.includes(file.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleFileSelection(file.id)}
                          className="h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600"
                        />
                        <div className="shrink-0">
                          {getFileIcon(file.file.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-800">
                            {file.title || file.file.name}
                          </p>
                          <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                            {file.status === "uploading" && (
                              <span className="font-bold text-indigo-600">
                                传输中 {Math.round(file.progress)}%
                              </span>
                            )}
                            {file.status === "paused" && (
                              <span className="font-bold text-amber-600">
                                已暂停 (断点就绪)
                              </span>
                            )}
                            {file.status === "success" &&
                              file.publishStatus === "unpublished" && (
                                <span className="font-bold text-emerald-600">
                                  传输完成，待发布
                                </span>
                              )}
                            {file.publishStatus === "publishing" && (
                              <span className="font-bold text-indigo-600">
                                正在写入数据库...
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full transition-all duration-300 ${file.status === "success" ? "bg-emerald-500" : file.status === "paused" ? "bg-amber-400" : "bg-indigo-500"}`}
                              style={{ width: `${file.progress}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* 🌟 单个文件的控制按钮 🌟 */}
                        <div className="flex shrink-0 items-center gap-1">
                          {file.status === "success" &&
                            file.publishStatus === "unpublished" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSinglePublish(file.id);
                                }}
                                className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-indigo-700"
                              >
                                发布
                              </button>
                            )}
                          {file.status !== "success" &&
                            file.publishStatus === "unpublished" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleStatus(file.id, file.status);
                                }}
                                className="flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1.5 text-[10px] font-bold text-slate-600 transition-colors hover:bg-slate-50"
                              >
                                {file.status === "uploading" ? (
                                  <>
                                    <Pause size={12} /> 单个暂停
                                  </>
                                ) : (
                                  <>
                                    <Play size={12} /> 继续
                                  </>
                                )}
                              </button>
                            )}
                          {file.publishStatus !== "published" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(file.id);
                              }}
                              className="rounded border border-slate-200 bg-white p-1.5 text-rose-500 transition-colors hover:bg-rose-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 表单展开区域 */}
                      {file.isExpanded &&
                        file.publishStatus !== "published" && (
                          <div className="space-y-3 bg-slate-50/50 p-4">
                            <div className="grid grid-cols-3 gap-3">
                              <div className="col-span-2">
                                <label className="mb-1 block text-xs font-bold text-slate-600">
                                  资源标题
                                </label>
                                <input
                                  type="text"
                                  value={file.title}
                                  onChange={(e) =>
                                    updateFileMeta(
                                      file.id,
                                      "title",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm font-bold text-slate-800 outline-none focus:border-indigo-500"
                                />
                              </div>
                              <div className="col-span-1">
                                <label className="mb-1 block text-xs font-bold text-slate-600">
                                  售价(积分)
                                </label>
                                <div className="relative">
                                  <input
                                    type="number"
                                    value={file.price}
                                    onChange={(e) =>
                                      updateFileMeta(
                                        file.id,
                                        "price",
                                        e.target.value,
                                      )
                                    }
                                    className="w-full rounded-md border border-amber-200 bg-amber-50/50 px-2 py-1 pr-14 text-sm font-bold text-amber-700 outline-none focus:border-amber-500"
                                  />
                                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                    <span
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${!file.price || Number(file.price) === 0 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                                    >
                                      {!file.price || Number(file.price) === 0
                                        ? "免费"
                                        : "付费"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-bold text-slate-600">
                                描述说明 (AI将基于此优化检索)
                              </label>
                              <input
                                type="text"
                                value={file.description}
                                onChange={(e) =>
                                  updateFileMeta(
                                    file.id,
                                    "description",
                                    e.target.value,
                                  )
                                }
                                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                                placeholder="简要描述核心价值..."
                              />
                            </div>
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ================= 右侧：信息面板 (完整保留您的设计) ================= */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
                <Coins size={18} className="text-amber-500" />
                积分规则
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <span className="font-medium text-slate-600">兑换比例</span>
                  <span className="font-black text-indigo-600">
                    100积分 = 1元
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <span className="font-medium text-slate-600">免费资源</span>
                  <span className="rounded bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-700">
                    售价设为 0
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <span className="font-medium text-slate-600">付费资源</span>
                  <span className="rounded bg-amber-100 px-2 py-1 text-xs font-bold text-amber-700">
                    售价 &gt; 0
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
              <div className="mb-3 flex items-center gap-2">
                <Zap size={18} className="text-indigo-600" />
                <h3 className="text-sm font-bold text-indigo-800">
                  AI 大模型解析
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs font-medium text-indigo-700">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                  <span>自动提取文档核心内容</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                  <span>智能生成资源标签</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                  <span>优化搜索匹配度</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                  <span>提升资源曝光率</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
                <Target size={18} className="text-indigo-500" />
                平台优势
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 text-center transition-colors hover:bg-emerald-50/50">
                  <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 size={16} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">操作简单</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    拖拽即上传
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-center transition-colors hover:bg-indigo-50/50">
                  <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    <Sparkles size={16} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">AI 赋能</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">智能解析</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-center transition-colors hover:bg-amber-50/50">
                  <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                    <TrendingUp size={16} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">积分收益</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">分享获利</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-center transition-colors hover:bg-rose-50/50">
                  <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <Zap size={16} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">提升曝光</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">系统推荐</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
