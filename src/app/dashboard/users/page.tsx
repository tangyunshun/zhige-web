"use client";

import React, { useState } from "react";
import { Search, MoreVertical, Shield, Ban, Check, Mail } from "lucide-react";
import UserBadge from "@/components/UserBadge";
import { toast } from "sonner";

export default function UserManagementPage() {
  const [users, setUsers] = useState([
    { id: 1, name: "Admin User", email: "admin@zhige.com", role: "admin", status: "ACTIVE", avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=Felix" },
    { id: 2, name: "张三", email: "zhangsan@qq.com", role: "user", status: "ACTIVE", avatar: "" },
    { id: 3, name: "李四", email: "lisi@163.com", role: "creator", status: "BANNED", avatar: "bg-blue-500" },
    { id: 4, name: "王五", email: "wangwu@gmail.com", role: "user", status: "ACTIVE", avatar: "bg-orange-500" },
  ]);

  const toggleStatus = (id: number) => {
    setUsers(prev => prev.map(u => {
        if (u.id === id) {
            const newStatus = u.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
            toast.success(newStatus === 'BANNED' ? `已封禁用户 ${u.name}` : `已解封用户 ${u.name}`);
            return { ...u, status: newStatus };
        }
        return u;
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">用户管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理平台注册用户，设置权限与状态。</p>
        </div>
        <div className="relative group">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
             <input type="text" placeholder="搜索用户名/邮箱..." className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all w-72"/>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {users.map(user => (
            <div key={user.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-slate-50 to-transparent rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-150`}></div>
                
                <div className="flex items-start justify-between relative z-10">
                    <UserBadge avatar={user.avatar} name={user.name} size="lg" />
                    <button className="text-slate-300 hover:text-slate-600"><MoreVertical size={18}/></button>
                </div>

                <div className="mt-4 space-y-2 relative z-10">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Mail size={12}/> {user.email}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                        {user.role === 'admin' ? (
                            <span className="px-2 py-1 bg-purple-50 text-purple-600 rounded-lg text-[10px] font-bold border border-purple-100 flex items-center gap-1"><Shield size={10}/> 超级管理员</span>
                        ) : user.role === 'creator' ? (
                            <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold border border-blue-100">认证创作者</span>
                        ) : (
                            <span className="px-2 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-100">普通用户</span>
                        )}
                        
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                            {user.status === 'ACTIVE' ? '状态正常' : '已封禁'}
                        </span>
                    </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50 flex gap-3 relative z-10">
                    <button className="flex-1 py-2 text-xs font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors">
                        编辑资料
                    </button>
                    {user.status === 'ACTIVE' ? (
                        <button onClick={() => toggleStatus(user.id)} className="flex-1 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center justify-center gap-1">
                            <Ban size={12}/> 封禁
                        </button>
                    ) : (
                        <button onClick={() => toggleStatus(user.id)} className="flex-1 py-2 text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors flex items-center justify-center gap-1">
                            <Check size={12}/> 解封
                        </button>
                    )}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
}