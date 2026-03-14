"use client";

import { useState } from "react";
import { FileText, Edit, Save, AlertCircle, CheckCircle } from "lucide-react";

interface Agreement {
  id: number;
  type: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string | null;
}

interface AgreementsClientProps {
  agreements: Agreement[];
}

export function AgreementsClient({ agreements }: AgreementsClientProps) {
  const [editingAgreement, setEditingAgreement] = useState<Agreement | null>(
    agreements.find((a) => a.type === "creator") || null,
  );
  const [formData, setFormData] = useState({
    title: editingAgreement?.title || "",
    content: editingAgreement?.content || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleEdit = (agreement: Agreement) => {
    setEditingAgreement(agreement);
    setFormData({
      title: agreement.title,
      content: agreement.content,
    });
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingAgreement) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/admin/agreements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id: editingAgreement.id,
          title: formData.title,
          content: formData.content,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess("协议更新成功");
        setEditingAgreement(null);
      } else {
        setError(result.error || "更新失败");
      }
    } catch (err) {
      setError("更新过程中发生错误");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">协议管理</h1>
        <p className="mt-2 text-slate-600">管理系统协议内容</p>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span className="text-sm">{success}</span>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">协议列表</h2>
          {agreements.map((agreement) => (
            <div
              key={agreement.id}
              className={`cursor-pointer rounded-lg border border-slate-200 p-4 transition-all hover:shadow-md ${
                editingAgreement?.id === agreement.id
                  ? "ring-2 ring-indigo-500"
                  : ""
              }`}
              onClick={() => handleEdit(agreement)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-slate-400" />
                  <div>
                    <h3 className="font-medium text-slate-900">
                      {agreement.title}
                    </h3>
                    <p className="text-sm text-slate-500">
                      更新时间: {new Date(agreement.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(agreement);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          {editingAgreement ? (
            <div className="rounded-lg border border-slate-200 p-6">
              <h2 className="mb-4 text-lg font-semibold text-slate-900">
                编辑协议
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    协议标题
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="输入协议标题"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    协议内容
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    placeholder="输入协议内容"
                    rows={20}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:pointer-events-none disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {isSubmitting ? "保存中..." : "保存修改"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingAgreement(null)}
                    className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    取消
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex h-96 items-center justify-center rounded-lg border border-slate-200 p-6 text-slate-400">
              <div className="text-center">
                <FileText className="mx-auto mb-4 h-12 w-12" />
                <p>点击左侧协议进行编辑</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
