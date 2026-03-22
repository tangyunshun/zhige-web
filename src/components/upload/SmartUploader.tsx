"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  UploadCloud,
  X,
  Play,
  Pause,
  FileText,
  CheckCircle2,
  AlertCircle,
  FileArchive,
  Image as ImageIcon,
  Trash2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { createResourceAction } from "@/actions/content";
import { getCurrentUser } from "@/actions/user";

// 文件状态类型
type FileStatus = "pending" | "uploading" | "paused" | "success" | "error";

interface UploadFile {
  id: string;
  file: File;
  progress: number;
  status: FileStatus;
  title: string;
  price: string;
  description: string;
  fileDescription: string;
  fileUrl?: string;
}

export default function SmartUploader({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [globalSubmitting, setGlobalSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 获取当前登录用户
  const [user, setUser] = useState<any>(null);
  useEffect(() => {
    const loadUser = () => {
      const stored = localStorage.getItem("zhige_user");
      if (stored) {
        try {
          const userData = JSON.parse(stored);
          console.log("从localStorage获取用户信息:", userData);
          setUser(userData);
        } catch (e) {
          console.error("解析用户数据失败:", e);
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    loadUser();

    // 监听storage变化
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "zhige_user") {
        loadUser();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // 定义切片大小：5MB
  const CHUNK_SIZE = 5 * 1024 * 1024;
  
  // 使用 ref 来跟踪正在上传的文件ID，防止重复上传
  const uploadingRef = useRef<Set<string>>(new Set());

  // 1. 真实文件上传逻辑 - 分片上传
  const uploadFile = async (file: UploadFile) => {
    // 如果该文件已经在上传中，则跳过
    if (uploadingRef.current.has(file.id)) {
      console.log(`文件 ${file.file.name} 正在上传中，跳过`);
      return;
    }
    
    // 标记文件为上传中
    uploadingRef.current.add(file.id);
    
    try {
      console.log("开始分片上传文件:", file.file.name);

      // 生成唯一 uploadId
      const uploadId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const totalChunks = Math.ceil(file.file.size / CHUNK_SIZE);

      console.log(`文件大小: ${file.file.size} 字节，总分片数: ${totalChunks}`);

      // 循环上传分片
      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.file.size);
        const chunk = file.file.slice(start, end);

        // 创建 FormData 对象
        const formData = new FormData();
        formData.append("chunk", chunk);
        formData.append("chunkIndex", i.toString());
        formData.append("fileName", file.file.name);
        formData.append("uploadId", uploadId);

        // 上传分片到服务器
        console.log(`发送分片 ${i + 1}/${totalChunks} 到 /api/upload/chunk`);
        const response = await fetch("/api/upload/chunk", {
          method: "POST",
          body: formData,
        });

        console.log("收到响应:", response.status, response.statusText);

        if (!response.ok) {
          throw new Error(
            `分片上传失败: ${response.status} ${response.statusText}`,
          );
        }

        const result = await response.json();
        console.log("分片上传响应:", result);

        if (!result.success) {
          throw new Error(result.message || "分片上传失败");
        }

        // 更新进度 - 使用函数式更新确保进度只增不减
        const progress = Math.round(((i + 1) / totalChunks) * 100);
        setFiles((prev) =>
          prev.map((f) => {
            if (f.id === file.id && f.progress < progress) {
              return {
                ...f,
                progress,
              };
            }
            return f;
          }),
        );
      }

      // 所有分片上传完成，请求合并
      console.log("所有分片上传完成，请求合并文件");
      const mergeFormData = new FormData();
      mergeFormData.append("fileName", file.file.name);
      mergeFormData.append("uploadId", uploadId);
      mergeFormData.append("totalChunks", totalChunks.toString());

      const mergeResponse = await fetch("/api/upload/merge", {
        method: "POST",
        body: mergeFormData,
      });

      if (!mergeResponse.ok) {
        throw new Error(
          `文件合并失败: ${mergeResponse.status} ${mergeResponse.statusText}`,
        );
      }

      const mergeResult = await mergeResponse.json();
      console.log("合并响应:", mergeResult);

      if (mergeResult.success && mergeResult.fileUrl) {
        // 上传成功，更新文件状态
        setFiles((prev) => {
          const updatedFiles = prev.map((f) => {
            if (f.id === file.id) {
              console.log("更新文件状态，fileUrl:", mergeResult.fileUrl);
              return {
                ...f,
                progress: 100,
                status: "success" as FileStatus,
                fileUrl: mergeResult.fileUrl,
              };
            }
            return f;
          });
          return updatedFiles;
        });
        console.log("文件上传成功，fileUrl:", mergeResult.fileUrl);
        toast.success(`文件 "${file.file.name}" 上传成功`);
      } else {
        throw new Error(mergeResult.message || "文件合并失败");
      }
    } catch (error) {
      console.error("文件上传失败:", error);
      toast.error(`文件 "${file.file.name}" 上传失败: ${error instanceof Error ? error.message : '未知错误'}`);
      // 上传失败，更新文件状态
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id === file.id) {
            return {
              ...f,
              status: "error" as FileStatus,
            };
          }
          return f;
        }),
      );
    } finally {
      // 上传完成（成功或失败），移除标记
      uploadingRef.current.delete(file.id);
    }
  };

  // 监听文件状态变化，开始上传
  useEffect(() => {
    const activeUploads = files.filter((f) => f.status === "uploading" && !uploadingRef.current.has(f.id));
    if (activeUploads.length === 0) return;

    console.log(
      "开始上传文件:",
      activeUploads.map((f) => f.file.name),
    );

    // 为每个上传中的文件创建上传任务
    activeUploads.forEach((file) => {
      uploadFile(file);
    });
  }, [files]);

  // 2. 文件选择与拖拽处理
  const handleFilesAdded = (newFiles: FileList | File[]) => {
    const addedFiles: UploadFile[] = Array.from(newFiles).map((f) => ({
      id: Math.random().toString(36).substr(2, 9),
      file: f,
      progress: 0,
      status: "uploading", // 直接设置为上传中，跳过 pending 状态
      title: f.name.split(".")[0], // 默认去除后缀作为标题
      price: "0",
      description: "",
      fileDescription: "",
    }));

    console.log(
      "添加新文件:",
      addedFiles.map((f) => f.file.name),
    );
    setFiles((prev) => [...prev, ...addedFiles]);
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
    setSelectedFiles(files.map((f) => f.id));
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

    // 敏感词检测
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
    // 实时验证
    validateField(id, field, value);
  };

  // 5. 最终提交入库
  const handleFinalSubmit = async () => {
    if (!user) return toast.error("请先登录");

    if (files.length === 0) return toast.error("请先选择文件");

    const uncompleted = files.some((f) => f.status !== "success");
    if (uncompleted) return toast.warning("请等待所有文件上传完成");

    // 验证所有文件
    const allErrors: string[] = [];
    files.forEach((file) => {
      const errors = validateFile(file);
      if (errors.length > 0) {
        allErrors.push(`文件 "${file.file.name}": ${errors.join("; ")}`);
      }
      // 检查fileUrl是否存在
      if (!file.fileUrl) {
        allErrors.push(`文件 "${file.file.name}": 文件上传失败，请重新上传`);
      }
    });

    if (allErrors.length > 0) {
      toast.error(allErrors.join("\n"));
      return;
    }

    console.log(
      "准备提交文件到数据库:",
      files.map((f) => ({ name: f.file.name, fileUrl: f.fileUrl })),
    );

    // 从后端获取正确的用户 ID
    const currentUserRes = await getCurrentUser();
    if (!currentUserRes.success || !currentUserRes.user) {
      toast.error("获取用户信息失败，请重新登录");
      setGlobalSubmitting(false);
      return;
    }
    const currentUserId = currentUserRes.user.id;

    setGlobalSubmitting(true);
    let successCount = 0;

    // 批量提交到数据库
    for (const f of files) {
      // 创建普通对象，使用已经上传成功的 fileUrl
      const resourceData = {
        title: f.title,
        description: f.description,
        price: f.price,
        userId: currentUserId,
        authorName: user.nickname || user.username,
        fileUrl: f.fileUrl, // 使用已上传成功的文件URL
        fileName: f.file.name,
        fileSize: f.file.size,
        fileType: f.file.type,
      };

      console.log("提交资源数据:", {
        title: f.title,
        userId: currentUserId,
        username: user.username,
        nickname: user.nickname,
        role: user.role,
        fileName: f.file.name,
        fileUrl: f.fileUrl,
      });
      // 使用直接的 fetch 调用，传递普通对象
      const res = await fetch("/api/upload-resource", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(resourceData),
      });
      const result = await res.json();
      console.log("提交结果:", result);
      if (result.success) successCount++;
    }

    setGlobalSubmitting(false);
    if (successCount > 0) {
      toast.success(`成功发布 ${successCount} 个知识资产！`);
      onSuccess();
      onClose();
    } else {
      toast.error("没有成功发布的资源，请检查错误信息");
    }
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

  // 计算全局状态
  const globalProgress =
    files.length > 0
      ? files.reduce((acc, f) => acc + f.progress, 0) / files.length
      : 0;
  const isAllSuccess =
    files.length > 0 && files.every((f) => f.status === "success");

  return (
    <div className="flex h-full max-h-[85vh] flex-col">
      {/* 头部 */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h2 className="text-lg font-black text-slate-800">上传至资料库</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            支持批量上传与断点续传
          </p>
        </div>
        <button
          onClick={onClose}
          className="rounded-full bg-slate-50 p-1.5 text-slate-400 transition-colors hover:text-slate-800"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5 [-ms-overflow-style:'none'] [scrollbar-width:'none'] [&::-webkit-scrollbar]:hidden">
        {/* 拖拽上传区 (始终显示，小尺寸) */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition-all ${isDragging ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-slate-50/50 hover:bg-slate-50"}`}
        >
          <input
            type="file"
            multiple
            className="hidden"
            ref={fileInputRef}
            onChange={(e) => e.target.files && handleFilesAdded(e.target.files)}
          />
          <UploadCloud
            size={28}
            className={isDragging ? "text-indigo-500" : "text-slate-400"}
          />
          <p className="mt-2 text-sm font-bold text-slate-700">
            点击或拖拽文件到此处
          </p>
          <p className="mt-1 text-center text-[10px] text-slate-400">
            支持 PDF、Word、PPT、Excel、TXT、CSV、ZIP、RAR、图片等格式
            <br />
            单文件最大 50MB
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1">
            <Sparkles size={12} className="text-indigo-600" />
            <span className="text-[10px] font-bold text-indigo-700">
              自动接入 AI 大模型解析
            </span>
          </div>
        </div>

        {/* 全局进度条 (多文件时显示) */}
        {files.length > 1 && (
          <div className="rounded-xl bg-slate-900 p-4 text-white shadow-lg">
            <div className="mb-2 flex items-center justify-between text-xs font-bold">
              <span>
                批量上传进度 (
                {files.filter((f) => f.status === "success").length}/
                {files.length})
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

        {/* 文件列表与表单配置 */}
        <div className="space-y-4">
          {/* 批量操作工具栏 */}
          {files.length > 0 && (
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              {/* 第一行：全选提示 */}
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={
                      selectedFiles.length === files.length && files.length > 0
                    }
                    onChange={selectAllFiles}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-xs font-medium text-slate-700">
                    全选 (已选择 {selectedFiles.length}/{files.length} 个文件)
                  </span>
                </div>
                {selectedFiles.length > 0 && (
                  <button
                    onClick={clearSelection}
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    取消选择
                  </button>
                )}
              </div>
              {/* 第二行：功能提示 */}
              {selectedFiles.length === 0 ? (
                <p className="text-[10px] text-slate-400">
                  勾选文件后可进行批量操作：暂停、恢复、删除
                </p>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    onClick={batchPause}
                    disabled={
                      !selectedFiles.some((id) => {
                        const file = files.find((f) => f.id === id);
                        return file && file.status === "uploading";
                      })
                    }
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    暂停
                  </button>
                  <button
                    onClick={batchResume}
                    disabled={
                      !selectedFiles.some((id) => {
                        const file = files.find((f) => f.id === id);
                        return (
                          file &&
                          (file.status === "paused" || file.status === "error")
                        );
                      })
                    }
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    恢复
                  </button>
                  <button
                    onClick={batchDelete}
                    className="rounded border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    删除
                  </button>
                </div>
              )}
            </div>
          )}
          {files.map((file) => (
            <div
              key={file.id}
              className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition-all hover:border-indigo-100"
            >
              {/* 文件上传状态栏 */}
              <div className="flex items-center gap-3 bg-slate-50/50 p-3">
                <div className="shrink-0">
                  <input
                    type="checkbox"
                    checked={selectedFiles.includes(file.id)}
                    onChange={() => toggleFileSelection(file.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </div>
                <div className="shrink-0">{getFileIcon(file.file.name)}</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {file.file.name}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[10px] text-slate-400">
                      {(file.file.size / 1024 / 1024).toFixed(2)} MB
                    </span>

                    {/* 状态指示器 */}
                    {file.status === "uploading" && (
                      <span className="text-[10px] font-bold text-indigo-500">
                        上传中... {Math.round(file.progress)}%
                      </span>
                    )}
                    {file.status === "paused" && (
                      <span className="text-[10px] font-bold text-amber-500">
                        已暂停
                      </span>
                    )}
                    {file.status === "success" && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                        <CheckCircle2 size={10} /> 解析成功
                      </span>
                    )}
                    {file.status === "error" && (
                      <span className="text-[10px] font-bold text-rose-500">
                        上传失败
                      </span>
                    )}
                  </div>

                  {/* 独立进度条 */}
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full transition-all duration-300 ${file.status === "success" ? "bg-emerald-500" : file.status === "paused" ? "bg-amber-400" : "bg-indigo-500"}`}
                      style={{ width: `${file.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* 状态控制按钮 */}
                <div className="flex shrink-0 items-center gap-1">
                  {file.status !== "success" && (
                    <button
                      onClick={() => toggleStatus(file.id, file.status)}
                      className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 shadow-sm hover:bg-slate-50"
                    >
                      {file.status === "uploading" ? (
                        <Pause size={14} />
                      ) : (
                        <Play size={14} />
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => removeFile(file.id)}
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-rose-500 shadow-sm hover:bg-rose-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* 文件信息配置表单 (上传成功或单文件时展开) */}
              {(file.status === "success" || files.length === 1) && (
                <div className="animate-fade-in space-y-3 border-t border-slate-50 bg-white p-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">
                        资源标题
                      </label>
                      <input
                        type="text"
                        value={file.title}
                        onChange={(e) =>
                          updateFileMeta(file.id, "title", e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-800 outline-none transition-all focus:border-indigo-300 focus:bg-white"
                      />
                    </div>
                    <div className="col-span-1 space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">
                        售价(积分)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          value={file.price}
                          onChange={(e) =>
                            updateFileMeta(file.id, "price", e.target.value)
                          }
                          className="w-full rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2 pr-20 text-sm font-bold text-amber-600 outline-none transition-all focus:border-amber-300"
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2">
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold ${!file.price || Number(file.price) === 0 ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                          >
                            {!file.price || Number(file.price) === 0
                              ? "免费"
                              : "付费"}
                          </span>
                        </div>
                      </div>
                      <p className="text-[9px] text-slate-400">
                        100 积分 = 1 元人民币
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">
                      描述 (AI将辅助解析)
                    </label>
                    <textarea
                      value={file.description}
                      onChange={(e) =>
                        updateFileMeta(file.id, "description", e.target.value)
                      }
                      placeholder="简要描述这份资料的核心价值..."
                      className="h-16 w-full resize-none rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600 outline-none transition-all focus:border-indigo-300 focus:bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">
                      文件说明
                    </label>
                    <textarea
                      value={file.fileDescription}
                      onChange={(e) =>
                        updateFileMeta(
                          file.id,
                          "fileDescription",
                          e.target.value,
                        )
                      }
                      placeholder="添加文件的详细说明，如适用场景、使用方法等..."
                      className="h-16 w-full resize-none rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600 outline-none transition-all focus:border-indigo-300 focus:bg-white"
                    />
                  </div>
                  {validationErrors[file.id] && (
                    <div className="mt-2 flex items-center gap-1.5 rounded bg-rose-50 px-3 py-1.5 text-[10px] text-rose-600">
                      <AlertCircle size={12} />
                      <span>{validationErrors[file.id]}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 底部提交区 */}
      {files.length > 0 && (
        <div className="shrink-0 border-t border-slate-100 bg-white p-5">
          <button
            onClick={handleFinalSubmit}
            disabled={!isAllSuccess || globalSubmitting}
            className={`flex h-12 w-full items-center justify-center rounded-xl text-sm font-black shadow-lg transition-all ${isAllSuccess ? "bg-indigo-600 text-white shadow-indigo-200 hover:-translate-y-0.5 hover:bg-indigo-700" : "cursor-not-allowed bg-slate-100 text-slate-400 shadow-none"}`}
          >
            {globalSubmitting
              ? "正在写入数据库..."
              : !isAllSuccess
                ? "请等待上传完成"
                : `确认发布 ${files.length} 个资源`}
          </button>
        </div>
      )}
    </div>
  );
}
