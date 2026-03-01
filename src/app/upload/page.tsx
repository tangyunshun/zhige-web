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
  X,
  CheckCircle,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { createResourceAction } from "@/actions/content";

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

// 敏感词列表（示例）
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
    const stored = localStorage.getItem("zhige_user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  // 1. 模拟底层分片上传引擎 (断点续传核心逻辑)
  useEffect(() => {
    const activeUploads = files.filter((f) => f.status === "uploading");
    if (activeUploads.length === 0) return;

    const timer = setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.status !== "uploading") return f;

          // 模拟随机进度增加 (真实场景这里是监听 OSS 回调)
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

  // 3. 状态机控制：暂停、继续、取消
  const toggleStatus = (id: string, currentStatus: FileStatus) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        if (currentStatus === "uploading")
          return { ...f, status: "paused" };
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

  // 批量操作函数
  const toggleFileSelection = (id: string) => {
    setSelectedFiles((prev) => {
      if (prev.includes(id)) {
        return prev.filter((fileId) => fileId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const selectAllFiles = () => {
    if (selectedFiles.length === files.length && files.length > 0) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(files.map((f) => f.id));
    }
  };

  const clearSelection = () => {
    setSelectedFiles([]);
  };

  const batchPause = () => {
    setFiles((prev) =>
      prev.map((f) => {
        if (selectedFiles.includes(f.id) && f.status === "uploading") {
          return { ...f, status: "paused" };
        }
        return f;
      }),
    );
  };

  const batchResume = () => {
    setFiles((prev) =>
      prev.map((f) => {
        if (
          selectedFiles.includes(f.id) &&
          (f.status === "paused" || f.status === "error")
        ) {
          return { ...f, status: "uploading" };
        }
        return f;
      }),
    );
  };

  const batchDelete = () => {
    setFiles((prev) => prev.filter((f) => !selectedFiles.includes(f.id)));
    setSelectedFiles([]);
  };

  // 清空暂停文件功能
  const clearPausedFiles = () => {
    setFiles((prev) => prev.filter((f) => f.status !== "paused"));
    setSelectedFiles([]);
  };

  // 折叠/展开文件
  const toggleFileExpand = (id: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isExpanded: !f.isExpanded } : f)),
    );
  };

  // 敏感词检测函数
  const detectSensitiveWords = (text: string): string[] => {
    const foundWords: string[] = [];
    sensitiveWords.forEach((word) => {
      if (text.includes(word)) {
        foundWords.push(word);
      }
    });
    return foundWords;
  };

  // 验证函数
  const validateFile = (file: UploadFile) => {
    const errors: string[] = [];

    if (!file.title.trim()) {
      errors.push("资源标题不能为空");
    }

    if (file.price) {
      const priceNum = Number(file.price);
      if (isNaN(priceNum) || priceNum < 0) {
        errors.push("售价必须是非负整数");
      }
    }

    const sensitiveInTitle = detectSensitiveWords(file.title);
    const sensitiveInDesc = detectSensitiveWords(file.description);
    const sensitiveInFileDesc = detectSensitiveWords(file.fileDescription);

    if (sensitiveInTitle.length > 0) {
      errors.push(`标题包含敏感词: ${sensitiveInTitle.join(", ")}`);
    }
    if (sensitiveInDesc.length > 0) {
      errors.push(`描述包含敏感词: ${sensitiveInDesc.join(", ")}`);
    }
    if (sensitiveInFileDesc.length > 0) {
      errors.push(`文件说明包含敏感词: ${sensitiveInFileDesc.join(", ")}`);
    }

    return errors;
  };

  // 实时验证
  const validateField = (
    id: string,
    field: keyof UploadFile,
    value: string,
  ) => {
    const file = files.find((f) => f.id === id);
    if (!file) return;

    const updatedFile = { ...file, [field]: value };
    const errors = validateFile(updatedFile);

    setValidationErrors((prev) => ({
      ...prev,
      [id]: errors.join("; "),
    }));
  };

  // 4. 表单数据更新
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

  // 5. 单个文件发布
  const handleSinglePublish = async (fileId: string) => {
    if (!user) return toast.error("请先登录");

    const file = files.find((f) => f.id === fileId);
    if (!file) return;

    if (file.status !== "success") {
      return toast.warning("请等待文件上传完成");
    }

    const errors = validateFile(file);
    if (errors.length > 0) {
      toast.error(errors.join("\n"));
      return;
    }

    setFiles((prev) =>
      prev.map((f) =>
        f.id === fileId ? { ...f, publishStatus: "publishing" } : f,
      ),
    );

    // 调试信息
    console.log("发布数据:", {
      title: file.title,
      userId: user?.id,
      authorName: user?.nickname || user?.username,
      price: Number(file.price) || 0,
    });

    const res = await createResourceAction({
      title: file.title,
      description: file.description,
      fileDescription: file.fileDescription,
      price: Number(file.price) || 0,
      userId: user?.id || "",
      authorName: user?.nickname || user?.username || "匿名用户",
      fileType: file.file.type || "application/octet-stream",
      fileSize: `${(file.file.size / 1024 / 1024).toFixed(2)} MB`,
    });

    console.log("发布结果:", res);

    if (res.success) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, publishStatus: "published" } : f,
        ),
      );
      toast.success(`"${file.title}" 发布成功！`);

      // 检查是否所有文件都已发布
      const allPublished = files.every(
        (f) => f.id === fileId || f.publishStatus === "published",
      );
      if (allPublished) {
        setShowPublishModal(true);
      }
    } else {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, publishStatus: "unpublished" } : f,
        ),
      );
      toast.error(`发布失败：${res.message || "系统繁忙，请检查信息后重试"}`);
    }
  };

  // 6. 批量发布
  const handleBatchPublish = async () => {
    if (!user) return toast.error("请先登录");

    const unpublishedFiles = files.filter(
      (f) => f.status === "success" && f.publishStatus === "unpublished",
    );

    if (unpublishedFiles.length === 0) {
      return toast.warning("没有待发布的文件");
    }

    // 验证所有未发布文件
    const allErrors: string[] = [];
    unpublishedFiles.forEach((file) => {
      const errors = validateFile(file);
      if (errors.length > 0) {
        allErrors.push(`"${file.title}": ${errors.join("; ")}`);
      }
    });

    if (allErrors.length > 0) {
      toast.error(allErrors.join("\n"));
      return;
    }

    setGlobalSubmitting(true);

    // 先将所有待发布文件标记为发布中
    setFiles((prev) =>
      prev.map((f) =>
        unpublishedFiles.find((uf) => uf.id === f.id)
          ? { ...f, publishStatus: "publishing" }
          : f,
      ),
    );

    // 并行发布所有文件
    const publishPromises = unpublishedFiles.map(async (file) => {
      try {
        const res = await createResourceAction({
          title: file.title,
          description: file.description,
          fileDescription: file.fileDescription,
          price: Number(file.price) || 0,
          userId: user?.id || "",
          authorName: user?.nickname || user?.username || "匿名用户",
          fileType: file.file.type || "application/octet-stream",
          fileSize: `${(file.file.size / 1024 / 1024).toFixed(2)} MB`,
        });

        if (res.success) {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === file.id ? { ...f, publishStatus: "published" } : f,
            ),
          );
          return { success: true, file };
        } else {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === file.id ? { ...f, publishStatus: "unpublished" } : f,
            ),
          );
          return { success: false, file, message: res.message };
        }
      } catch (error) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === file.id ? { ...f, publishStatus: "unpublished" } : f,
          ),
        );
        return { success: false, file, message: "网络错误" };
      }
    });

    // 等待所有发布完成
    const results = await Promise.all(publishPromises);
    const successfulCount = results.filter((r) => r.success).length;
    const failedFiles = results.filter((r) => !r.success);

    setGlobalSubmitting(false);

    // 显示失败信息
    failedFiles.forEach((result) => {
      toast.error(
        `"${result.file.title}" 发布失败：${result.message || "系统繁忙"}`,
      );
    });

    // 检查是否有成功发布的文件
    if (successfulCount > 0) {
      setShowPublishModal(true);
      toast.success(`批量发布完成！成功发布 ${successfulCount} 个资源`);
    } else {
      toast.warning("没有成功发布的资源，请检查错误信息");
    }
  };

  // 取消发布 - 关闭弹窗继续上传
  const handleContinueUpload = () => {
    setShowPublishModal(false);
  };

  // 完成发布 - 重置状态或跳转到首页
  const handleFinishPublish = () => {
    // 关闭弹窗
    setShowPublishModal(false);
    // 清空已发布的文件
    setFiles((prev) => prev.filter((f) => f.publishStatus !== "published"));
    // 如果所有文件都已发布，清空选择
    setSelectedFiles([]);
    // 显示成功提示
    toast.success("发布完成！可以继续上传新文件");
  };

  // 辅助渲染：文件图标
  const getFileIcon = (name: string) => {
    if (name.endsWith(".pdf"))
      return <FileText className="text-red-500" size={24} />;
    if (name.match(/\.(jpg|jpeg|png)$/i))
      return <ImageIcon className="text-blue-500" size={24} />;
    if (name.match(/\.(zip|rar)$/i))
      return <FileArchive className="text-amber-500" size={24} />;
    return <FileText className="text-indigo-500" size={24} />;
  };

  // 计算状态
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
            </div>

            <div className="mb-4 max-h-40 overflow-y-auto rounded-lg bg-slate-50 p-3">
              <p className="mb-2 text-xs font-bold text-slate-600">已发布文件：</p>
              {publishedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-2 py-1 text-sm text-slate-700"
                >
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  <span className="truncate">{file.title}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleFinishPublish}
                className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                完成并关闭
              </button>
              <button
                onClick={handleContinueUpload}
                className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                继续上传
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push("/")}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-100"
              >
                <ArrowLeft size={18} />
                <span className="font-medium">返回首页</span>
              </button>
              <div className="h-5 w-px bg-slate-200"></div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-slate-800">
                  上传至资料库
                </h1>
                <span className="hidden rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700 sm:inline-flex sm:items-center sm:gap-1">
                  <Sparkles size={12} />
                  AI 大模型自动解析
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        {/* 宣传横幅 - 始终显示 */}
        <div className="mb-4 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-4 text-white shadow-lg">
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
                  上传有价值的资料，帮助他人解决问题，同时获得积分收益！100积分 = 1元人民币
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

        {/* 第一行：上传区 + 右侧信息 */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* 左侧：拖拽上传区 */}
          <div className="lg:col-span-8">
            {/* 批量发布按钮 - 放在最上方 */}
            {files.length > 0 && unpublishedFiles.length > 0 && (
              <div className="mb-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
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
                    className={`flex h-10 items-center justify-center rounded-lg px-6 text-sm font-black shadow-md transition-all ${
                      canPublishAll && !globalSubmitting
                        ? "bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700"
                        : "cursor-not-allowed bg-slate-100 text-slate-400"
                    }`}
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

            {/* 全部已发布提示 */}
            {files.length > 0 && unpublishedFiles.length === 0 && publishedFiles.length > 0 && (
              <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={20} className="text-emerald-600" />
                    <span className="font-bold text-emerald-800">
                      全部 {publishedFiles.length} 个资源已发布完成！
                    </span>
                  </div>
                  <button
                    onClick={() => setShowPublishModal(true)}
                    className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    查看详情
                  </button>
                </div>
              </div>
            )}

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-all ${
                isDragging
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/30"
              }`}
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
                size={40}
                className={isDragging ? "text-indigo-500" : "text-slate-400"}
              />
              <p className="mt-2 text-base font-bold text-slate-800">
                点击或拖拽文件到此处上传
              </p>
              <p className="mt-1 text-center text-xs text-slate-500">
                支持 PDF、Word、PPT、Excel、TXT、CSV、ZIP、RAR、图片等格式 · 单文件最大 50MB
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
                <span className="text-xs font-bold text-slate-700">
                  💡 支持批量拖拽上传多个文件
                </span>
              </div>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1">
                <Sparkles size={14} className="text-indigo-600" />
                <span className="text-xs font-bold text-indigo-700">
                  自动接入 AI 大模型解析
                </span>
              </div>
            </div>

            {/* 文件列表区域 */}
            {files.length > 0 && (
              <div className="mt-2">
                {/* 全局进度条 (多文件时显示) */}
                {files.length > 1 && (
                  <div className="mb-3 rounded-lg bg-slate-900 p-3 text-white shadow-md">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                      <span>
                        批量上传进度 ({files.filter((f) => f.status === "success").length}/{files.length})
                      </span>
                      <span>{Math.round(globalProgress)}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-700">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${globalProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* 批量操作工具栏 */}
                <div className="mb-3 flex items-center justify-between rounded-lg border border-slate-200 bg-white p-2.5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedFiles.length === files.length && files.length > 0}
                      onChange={selectAllFiles}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs font-medium text-slate-700">
                      全选 ({selectedFiles.length}/{files.length})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {selectedFiles.length > 0 && (
                      <>
                        <button
                          onClick={batchPause}
                          disabled={!selectedFiles.some((id) => {
                            const file = files.find((f) => f.id === id);
                            return file && file.status === "uploading";
                          })}
                          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          暂停
                        </button>
                        <button
                          onClick={batchResume}
                          disabled={!selectedFiles.some((id) => {
                            const file = files.find((f) => f.id === id);
                            return file && (file.status === "paused" || file.status === "error");
                          })}
                          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          恢复
                        </button>
                        <button
                          onClick={batchDelete}
                          className="rounded border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          删除
                        </button>
                        <button
                          onClick={clearSelection}
                          className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          取消
                        </button>
                        <button
                          onClick={clearPausedFiles}
                          disabled={!files.some((f) => f.status === "paused")}
                          className="rounded border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-amber-600 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          清空暂停
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* 文件列表 - 自适应布局 */}
                <div className={`grid gap-3 ${
                  files.length === 1 ? 'grid-cols-1' : 
                  files.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 
                  files.length <= 4 ? 'grid-cols-1 md:grid-cols-2' :
                  'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                }`}>
                  {files.map((file) => (
                    <div
                      key={file.id}
                      className={`flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition-all ${
                        file.publishStatus === "published"
                          ? "border-emerald-200 bg-emerald-50/30"
                          : "border-slate-200"
                      }`}
                    >
                      {/* 文件上传状态栏 - 可点击折叠 */}
                      <div
                        onClick={() => toggleFileExpand(file.id)}
                        className="flex cursor-pointer items-center gap-2 border-b border-slate-100 bg-slate-50/50 p-3 hover:bg-slate-100/50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedFiles.includes(file.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleFileSelection(file.id)}
                          className="h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <div className="shrink-0">{getFileIcon(file.file.name)}</div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-bold text-slate-800">
                              {file.title || file.file.name}
                            </p>
                            {file.publishStatus === "published" && (
                              <span className="shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-700">
                                已发布
                              </span>
                            )}
                            {file.publishStatus === "publishing" && (
                              <span className="shrink-0 rounded bg-indigo-100 px-1.5 py-0.5 text-xs font-bold text-indigo-700">
                                发布中
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2">
                            <span className="text-xs text-slate-500">
                              {(file.file.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                            <span className={`text-xs font-medium ${
                              file.file.name.match(/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv)$/i) ? 'text-red-600' :
                              file.file.name.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? 'text-blue-600' :
                              file.file.name.match(/\.(mp3|wav|ogg)$/i) ? 'text-green-600' :
                              file.file.name.match(/\.(mp4|avi|mov|mkv)$/i) ? 'text-purple-600' :
                              file.file.name.match(/\.(zip|rar)$/i) ? 'text-amber-600' :
                              'text-indigo-600'
                            }`}>
                              {file.file.name.match(/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv)$/i) ? '文档' :
                               file.file.name.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? '图片' :
                               file.file.name.match(/\.(mp3|wav|ogg)$/i) ? '音频' :
                               file.file.name.match(/\.(mp4|avi|mov|mkv)$/i) ? '视频' :
                               file.file.name.match(/\.(zip|rar)$/i) ? '压缩包' :
                               '文件'}
                            </span>
                            {file.status === "uploading" && (
                              <span className="text-xs font-bold text-indigo-600">
                                上传中 {Math.round(file.progress)}%
                              </span>
                            )}
                            {file.status === "paused" && (
                              <span className="text-xs font-bold text-amber-600">已暂停</span>
                            )}
                            {file.status === "success" && file.publishStatus === "unpublished" && (
                              <span className="text-xs font-bold text-emerald-600">待发布</span>
                            )}
                            {file.status === "error" && (
                              <span className="text-xs font-bold text-rose-600">失败</span>
                            )}
                          </div>
                          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full transition-all duration-300 ${
                                file.status === "success"
                                  ? "bg-emerald-500"
                                  : file.status === "paused"
                                  ? "bg-amber-400"
                                  : "bg-indigo-500"
                              }`}
                              style={{ width: `${file.progress}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {/* 独立发布按钮 */}
                          {file.status === "success" && file.publishStatus === "unpublished" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSinglePublish(file.id);
                              }}
                              className="rounded bg-indigo-600 px-3 py-1 text-xs font-bold text-white hover:bg-indigo-700"
                            >
                              立即发布
                            </button>
                          )}
                          {file.status !== "success" && file.publishStatus === "unpublished" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleStatus(file.id, file.status);
                              }}
                              className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                            >
                              {file.status === "uploading" ? <Pause size={14} /> : <Play size={14} />}
                            </button>
                          )}
                          {file.publishStatus !== "published" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(file.id);
                              }}
                              className="rounded border border-slate-200 bg-white p-1.5 text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          {/* 折叠/展开按钮 */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFileExpand(file.id);
                            }}
                            className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                          >
                            {file.isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </button>
                        </div>
                      </div>

                      {/* 文件信息配置表单 - 可折叠 */}
                      {file.isExpanded && file.publishStatus !== "published" && (
                        <div className="flex-1 space-y-2 p-3">
                          <div className="grid gap-2 grid-cols-1">
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-slate-600">资源标题</label>
                              <input
                                type="text"
                                value={file.title}
                                onChange={(e) => updateFileMeta(file.id, "title", e.target.value)}
                                disabled={file.publishStatus === "published"}
                                className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-sm font-bold text-slate-800 outline-none transition-all focus:border-indigo-300 focus:bg-white disabled:bg-slate-100 disabled:text-slate-500"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-slate-600">售价(积分)</label>
                              <div className="relative">
                                <input
                                  type="number"
                                  value={file.price}
                                  onChange={(e) => updateFileMeta(file.id, "price", e.target.value)}
                                  disabled={file.publishStatus === "published"}
                                  className="w-full rounded-md border border-amber-200 bg-amber-50/50 px-2 py-1 pr-14 text-sm font-bold text-amber-600 outline-none transition-all focus:border-amber-300 disabled:bg-slate-100 disabled:text-slate-500"
                                />
                                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-xs font-bold ${
                                      !file.price || Number(file.price) === 0
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-amber-100 text-amber-700"
                                    }`}
                                  >
                                    {!file.price || Number(file.price) === 0 ? "免费" : "付费"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600">描述 (AI会基于此优化解析)</label>
                            <textarea
                              value={file.description}
                              onChange={(e) => updateFileMeta(file.id, "description", e.target.value)}
                              placeholder="简要描述这份资料的核心价值..."
                              disabled={file.publishStatus === "published"}
                              className="h-10 w-full resize-none rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-sm text-slate-600 outline-none transition-all focus:border-indigo-300 focus:bg-white disabled:bg-slate-100 disabled:text-slate-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600">文件说明</label>
                            <textarea
                              value={file.fileDescription}
                              onChange={(e) => updateFileMeta(file.id, "fileDescription", e.target.value)}
                              placeholder="添加文件的详细说明..."
                              disabled={file.publishStatus === "published"}
                              className="h-10 w-full resize-none rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-sm text-slate-600 outline-none transition-all focus:border-indigo-300 focus:bg-white disabled:bg-slate-100 disabled:text-slate-500"
                            />
                          </div>
                          {validationErrors[file.id] && (
                            <div className="flex items-center gap-1.5 rounded bg-rose-50 px-2.5 py-1.5 text-xs text-rose-600">
                              <AlertCircle size={12} />
                              <span>{validationErrors[file.id]}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 已发布状态显示 */}
                      {file.publishStatus === "published" && (
                        <div className="flex items-center gap-2 p-3 text-emerald-600">
                          <CheckCircle2 size={16} />
                          <span className="text-sm font-bold">该资源已成功发布</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 右侧：信息面板 */}
          <div className="space-y-3 lg:col-span-4">
            {/* 积分规则说明 */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                <Coins size={18} className="text-amber-500" />
                积分规则
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2.5">
                  <span className="text-slate-600">兑换比例</span>
                  <span className="font-bold text-indigo-600">100积分 = 1元</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2.5">
                  <span className="text-slate-600">免费资源</span>
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                    售价设为 0
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2.5">
                  <span className="text-slate-600">付费资源</span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                    售价 &gt; 0
                  </span>
                </div>
              </div>
            </div>

            {/* AI 功能说明 */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Zap size={18} className="text-indigo-600" />
                <h3 className="text-sm font-bold text-indigo-800">AI 大模型解析</h3>
              </div>
              <ul className="space-y-1.5 text-xs text-indigo-600">
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-indigo-400"></span>
                  <span>自动提取文档核心内容</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-indigo-400"></span>
                  <span>智能生成资源标签</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-indigo-400"></span>
                  <span>优化搜索匹配度</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-indigo-400"></span>
                  <span>提升资源曝光率</span>
                </li>
              </ul>
            </div>

            {/* 功能亮点 */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                <Target size={18} className="text-indigo-500" />
                平台优势
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                  <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 size={14} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">操作简单</p>
                  <p className="text-xs text-slate-400">拖拽即上传</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                  <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    <Sparkles size={14} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">AI 赋能</p>
                  <p className="text-xs text-slate-400">智能解析</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                  <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                    <TrendingUp size={14} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">积分收益</p>
                  <p className="text-xs text-slate-400">分享获利</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                  <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <Zap size={14} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">提升曝光</p>
                  <p className="text-xs text-slate-400">AI 推荐</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
