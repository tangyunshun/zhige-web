"use client";

import { useState, useEffect } from "react";
import { Plus, RefreshCw, AlertCircle } from "lucide-react";
import {
  initDefaultFileTypesAction,
  getAllFileTypesAdminAction,
  toggleFileExtensionStatusAction,
} from "@/actions/sysConfig";

export default function FileTypesPage() {
  const [fileTypes, setFileTypes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  // 获取文件类型数据
  const fetchFileTypes = async () => {
    setIsLoading(true);
    try {
      const result = await getAllFileTypesAdminAction();
      if (result.success) {
        setFileTypes(result.data);
      } else {
        setMessage(result.message);
      }
    } catch (error) {
      setMessage("获取文件类型失败");
    } finally {
      setIsLoading(false);
    }
  };

  // 初始化默认规则
  const handleInitDefault = async () => {
    try {
      const result = await initDefaultFileTypesAction();
      setMessage(result.message);
      if (result.success) {
        await fetchFileTypes();
      }
    } catch (error) {
      setMessage("初始化失败");
    }
  };

  // 切换文件后缀状态
  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      const result = await toggleFileExtensionStatusAction(id, !currentStatus);
      if (result.success) {
        // 刷新数据
        await fetchFileTypes();
      } else {
        setMessage(result.message);
      }
    } catch (error) {
      setMessage("更新状态失败");
    }
  };

  // 初始化数据
  useEffect(() => {
    fetchFileTypes();
  }, []);

  return (
    <div>
      {/* 页面顶部 */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">文件类型与后缀管理</h1>
        <div className="flex items-center gap-3">
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700">
            <div className="flex items-center gap-2">
              <Plus size={16} />
              新增分类
            </div>
          </button>
          <button
            onClick={handleInitDefault}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <div className="flex items-center gap-2">
              <RefreshCw size={16} />
              初始化默认规则
            </div>
          </button>
        </div>
      </div>

      {/* 消息提示 */}
      {message && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <AlertCircle size={20} className="text-indigo-500" />
            <p className="text-sm text-slate-700">{message}</p>
          </div>
        </div>
      )}

      {/* 加载状态 */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-slate-500">加载中...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 分类卡片 */}
          {fileTypes.map((category) => (
            <div key={category.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-800">
                  {category.name}
                </h2>
                {/* 扩展预留按钮 */}
                <button
                  className="rounded-lg border border-dashed border-slate-300 p-2 text-slate-400 transition-colors hover:border-indigo-400 hover:text-indigo-500"
                  title="新增后缀"
                >
                  <Plus size={18} />
                </button>
              </div>

              {/* 后缀网格 */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {category.extensions.map((ext: any) => (
                  <div
                    key={ext.id}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 transition-colors ${
                      ext.isActive
                        ? "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50"
                        : "border-slate-200 bg-slate-50 text-slate-400"
                    }`}
                  >
                    <span className="text-sm font-medium">.{ext.ext}</span>
                    {/* 开关按钮 */}
                    <button
                      onClick={() => handleToggleStatus(ext.id, ext.isActive)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        ext.isActive
                          ? "bg-indigo-500"
                          : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          ext.isActive
                            ? "translate-x-6"
                            : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* 空状态 */}
          {fileTypes.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
              <div className="mb-4 text-slate-400">
                <Plus size={48} />
              </div>
              <h3 className="mb-2 text-lg font-medium text-slate-700">
                暂无文件类型配置
              </h3>
              <p className="mb-6 text-sm text-slate-500">
                点击顶部的"初始化默认规则"按钮，创建默认的文件类型分类和后缀
              </p>
              <button
                onClick={handleInitDefault}
                className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-600"
              >
                初始化默认规则
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
