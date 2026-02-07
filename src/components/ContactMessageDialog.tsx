"use client";

import React from "react";
import { Button } from "@/components/ui/button";

interface ContactMessageDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactMessageDialog({ isOpen, onClose }: ContactMessageDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow-2xl scale-100 animate-in zoom-in-95">
        <h2 className="text-xl font-bold mb-4">联系我们</h2>
        <p className="text-gray-500 mb-6">客服功能正在维护中，请稍后重试。</p>
        <div className="flex justify-end">
          <Button onClick={onClose}>关闭</Button>
        </div>
      </div>
    </div>
  );
}