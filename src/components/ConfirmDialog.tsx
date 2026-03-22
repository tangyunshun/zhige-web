"use client";

import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: (input?: string) => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning" | "info";
  inputField?: {
    label: string;
    placeholder: string;
    minLength?: number;
  };
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "确定",
  cancelText = "取消",
  type = "warning",
  inputField,
}: ConfirmDialogProps) {
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (inputField) {
      if (!inputValue.trim()) {
        setError("请输入内容");
        return;
      }
      if (inputField.minLength && inputValue.trim().length < inputField.minLength) {
        setError(`至少需要${inputField.minLength}个字符`);
        return;
      }
      setError("");
      onConfirm(inputValue.trim());
    } else {
      onConfirm();
    }
  };

  const handleCancel = () => {
    setInputValue("");
    setError("");
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
            type === "danger" ? "bg-red-100" : type === "warning" ? "bg-amber-100" : "bg-indigo-100"
          }`}>
            <AlertTriangle size={20} className={
              type === "danger" ? "text-red-600" : type === "warning" ? "text-amber-600" : "text-indigo-600"
            } />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-slate-600">{message}</p>
        {inputField && (
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {inputField.label}
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setError("");
              }}
              placeholder={inputField.placeholder}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {error && (
              <p className="mt-1 text-xs text-red-600">{error}</p>
            )}
          </div>
        )}
        <div className="flex justify-end gap-4">
          <button
            onClick={handleCancel}
            className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors ${
              type === "danger"
                ? "bg-red-600 hover:bg-red-700"
                : type === "warning"
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
