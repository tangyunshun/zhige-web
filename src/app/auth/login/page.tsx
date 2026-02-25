'use client'

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User,
  // 🔴 规范修复：使用别名防止 Illegal constructor 报错
  Lock as LockIcon,
  Check,
  AlertCircle,
  X,
  Eye,
  EyeOff
} from "lucide-react";
import { loginAction } from "@/actions/auth";

console.log('Login action imported:', typeof loginAction);

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const [error, setError] = useState('');

  const [validation, setValidation] = useState({
    username: { valid: false, message: '' },
    password: { valid: false, message: '' }
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');

    if (field === 'username') {
      if (!value) {
        setValidation(prev => ({ ...prev, username: { valid: false, message: '请输入用户名' } }));
      } else {
        setValidation(prev => ({ ...prev, username: { valid: true, message: '' } }));
      }
    }

    if (field === 'password') {
      if (!value) {
        setValidation(prev => ({ ...prev, password: { valid: false, message: '请输入密码' } }));
      } else if (value.length < 6) {
        setValidation(prev => ({ ...prev, password: { valid: false, message: '密码至少6位' } }));
      } else {
        setValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.username) return setError('请输入用户名');
    if (!formData.password) return setError('请输入密码');
    if (formData.password.length < 6) return setError('密码长度不能少于6位');

    setIsLoading(true);

    try {
      const loginFormData = new FormData();
      loginFormData.append('username', formData.username);
      loginFormData.append('password', formData.password);

      const result = await loginAction(loginFormData);

      if (result.success) {
        router.push('/');
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('登录失败:', err);
      setError('系统繁忙，请稍后再试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 animate-fade-in">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl relative animate-zoom-in border border-white/30 backdrop-blur">
        
        <button 
          onClick={() => router.back()}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
        >
          <X size={16} className="text-slate-600" />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/30">
            <User size={32} className="text-white"/>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">
            开启知识变现之旅
          </h2>
          <p className="text-sm text-slate-500">欢迎回来，请登录您的账号</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2 animate-fade-in border border-red-100">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
           
          <div className="space-y-2 animate-fade-in-down">
            <div className="relative group">
              <User className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${validation.username.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
              <input 
                type="text" 
                placeholder="用户名 / 手机号 / 邮箱"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                className={`w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                  validation.username.valid 
                    ? 'border-green-500' 
                    : formData.username 
                      ? 'border-red-500' 
                      : 'border-transparent'
                }`}
              />
              {validation.username.valid && (
                <Check size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500"/>
              )}
            </div>
            {formData.username && validation.username.message && (
              <div className="text-red-500 text-xs ml-2 text-left">{validation.username.message}</div>
            )}
          </div>

          <div className="space-y-2">
            <div className="relative group">
              {/* 🔴 规范修复：使用重命名后的 LockIcon */}
              <LockIcon className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${validation.password.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
              <input 
                type={showPassword ? "text" : "password"}
                placeholder="密码"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`w-full h-14 pl-12 pr-12 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                  validation.password.valid 
                    ? 'border-green-500' 
                    : formData.password 
                      ? 'border-red-500' 
                      : 'border-transparent'
                }`}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
              {validation.password.valid && (
                <Check size={16} className="absolute right-10 top-1/2 -translate-y-1/2 text-green-500"/>
              )}
            </div>
            {formData.password && validation.password.message && (
              <div className="text-red-500 text-xs ml-2 text-left">{validation.password.message}</div>
            )}
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full h-14 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-2xl font-bold shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 text-base mt-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              "登录账号"
            )}
          </button>

        </form>

        <div className="my-8 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-4 text-sm text-slate-500">其他登录方式</span>
          </div>
        </div>

        <div className="flex justify-center gap-6 mb-6">
          <button className="flex flex-col items-center gap-2 hover:scale-110 transition-transform">
            <div className="w-16 h-16 bg-emerald-50 hover:bg-emerald-100 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/10 border border-emerald-100 transition-all">
              {/* 🟢 规范修复：移除庞大难维护的 SVG，统一调用本地全英文图片路径 */}
              <img src="/icons/wechat.png" alt="微信登录" className="w-8 h-8 object-contain" />
            </div>
            <span className="text-xs text-slate-600 font-medium">微信</span>
          </button>
          
          <button className="flex flex-col items-center gap-2 hover:scale-110 transition-transform">
            <div className="w-16 h-16 bg-blue-50 hover:bg-blue-100 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/10 border border-blue-100 transition-all">
              {/* 🟢 规范修复：移除庞大难维护的 SVG，统一调用本地全英文图片路径 */}
              <img src="/icons/qq.png" alt="QQ登录" className="w-8 h-8 object-contain" />
            </div>
            <span className="text-xs text-slate-600 font-medium">QQ</span>
          </button>
        </div>

        <div className="text-sm text-center">
          <span className="text-slate-500">还没有账号？</span>
          <a
            href="/auth/register"
            className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline ml-1"
          >
            立即注册
          </a>
        </div>

      </div>
    </div>
  );
}