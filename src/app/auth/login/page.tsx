'use client'

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User,
  Lock,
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-[1.5rem] p-3 w-full max-w-[260px] text-center shadow-2xl relative animate-zoom-in">
        
        <button 
          onClick={() => router.back()}
          className="absolute top-2 right-2 w-4 h-4 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
        >
          <X size={10} className="text-slate-600" />
        </button>

        <div className="mb-1.5 mt-0.5">
          <h2 className="text-sm font-black text-slate-900">
            开启知识变现之旅
          </h2>
        </div>

        {error && (
          <div className="mb-1.5 bg-red-50 text-red-600 text-[8px] px-2 py-1 rounded-lg flex items-center gap-1 animate-fade-in border border-red-100">
            <AlertCircle size={8} /> {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-1">
           
          <div className="space-y-0.5 animate-fade-in-down">
            <div className="relative group">
              <User className={`absolute left-2 top-1/2 -translate-y-1/2 transition-colors ${validation.username.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={10}/>
              <input 
                type="text" 
                placeholder="用户名 / 手机号 / 邮箱"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                className={`w-full h-6 pl-6 pr-5 bg-[#F8FAFC] border rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all text-[10px] font-medium text-slate-800 ${
                  validation.username.valid 
                    ? 'border-green-500' 
                    : formData.username 
                      ? 'border-red-500' 
                      : 'border-slate-200'
                }`}
              />
            </div>
            {formData.username && validation.username.message && (
              <div className="text-red-500 text-[8px] ml-1 text-left">{validation.username.message}</div>
            )}
          </div>

          <div className="space-y-0.5">
            <div className="relative group">
              <Lock className={`absolute left-2 top-1/2 -translate-y-1/2 transition-colors ${validation.password.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={10}/>
              <input 
                type={showPassword ? "text" : "password"}
                placeholder="密码"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`w-full h-6 pl-6 pr-12 bg-[#F8FAFC] border rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all text-[10px] font-medium text-slate-800 ${
                  validation.password.valid 
                    ? 'border-green-500' 
                    : formData.password 
                      ? 'border-red-500' 
                      : 'border-slate-200'
                }`}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPassword ? <EyeOff size={10}/> : <Eye size={10}/>}
              </button>
            </div>
            {formData.password && validation.password.message && (
              <div className="text-red-500 text-[8px] ml-1 text-left">{validation.password.message}</div>
            )}
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full h-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 text-[10px] mt-1"
          >
            {isLoading ? (
              <div className="w-2 h-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              "登录"
            )}
          </button>

        </form>

        <div className="my-1 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-2 text-[8px] text-slate-500">快速登录</span>
          </div>
        </div>

        <div className="flex justify-center gap-2 mb-1">
          <button className="flex flex-col items-center gap-0.5">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.5 13.5C16.5 14.0523 16.0523 14.5 15.5 14.5C14.9477 14.5 14.5 14.0523 14.5 13.5C14.5 12.9477 14.9477 12.5 15.5 12.5C16.0523 12.5 16.5 12.9477 16.5 13.5Z" fill="#07C160"/>
                <path d="M20.5 8.5C20.5 13.1944 16.6944 17 12 17C7.30558 17 3.5 13.1944 3.5 8.5C3.5 3.80558 7.30558 0 12 0C16.6944 0 20.5 3.80558 20.5 8.5Z" fill="#07C160"/>
                <path d="M20.5 8.5C20.5 9.21908 20.3353 9.91399 20.031 10.5481L23.5 12V8.5H20.5Z" fill="#07C160"/>
              </svg>
            </div>
            <span className="text-[8px] text-slate-500">微信</span>
          </button>
          <button className="flex flex-col items-center gap-0.5">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 1H5C3.89543 1 3 1.89543 3 3V21C3 22.1046 3.89543 23 5 23H19C20.1046 23 21 22.1046 21 21V3C21 1.89543 20.1046 1 19 1Z" fill="#12B7F5"/>
                <path d="M16.5 7.5C17.8807 7.5 19 8.61929 19 10C19 11.3807 17.8807 12.5 16.5 12.5C15.1193 12.5 14 11.3807 14 10C14 8.61929 15.1193 7.5 16.5 7.5Z" fill="white"/>
                <path d="M12.5 17.5C12.5 15.567 10.933 14 9 14C7.06701 14 5.5 15.567 5.5 17.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-[8px] text-slate-500">QQ</span>
          </button>
        </div>

        <div className="text-[10px]">
          <span className="text-slate-500">还没有账号？</span>
          <a
            href="/auth/register"
            className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline ml-0.5"
          >
            去注册
          </a>
        </div>

      </div>
    </div>
  );
}
