'use client'

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User,
  Mail,
  Lock,
  Check,
  AlertCircle,
  X,
  Eye,
  EyeOff
} from "lucide-react";
import { registerAction } from "@/actions/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    agreement: false
  });

  const [error, setError] = useState('');

  const [passwordStrength, setPasswordStrength] = useState<{strength: 'weak' | 'medium' | 'strong', message: string}>({strength: 'weak', message: ''});

  const [validation, setValidation] = useState({
    username: { valid: false, message: '' },
    email: { valid: false, message: '' },
    password: { valid: false, message: '' }
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');

    if (field === 'username') {
      if (value.length < 3) {
        setValidation(prev => ({ ...prev, username: { valid: false, message: '用户名至少3个字符' } }));
      } else if (value.length > 20) {
        setValidation(prev => ({ ...prev, username: { valid: false, message: '用户名最多20个字符' } }));
      } else {
        setValidation(prev => ({ ...prev, username: { valid: true, message: '' } }));
      }
    }

    if (field === 'email') {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!isEmail) {
        setValidation(prev => ({ ...prev, email: { valid: false, message: '请输入有效的邮箱' } }));
      } else {
        setValidation(prev => ({ ...prev, email: { valid: true, message: '' } }));
      }
    }

    if (field === 'password') {
      if (value.length < 6) {
        setValidation(prev => ({ ...prev, password: { valid: false, message: '密码至少6位' } }));
        setPasswordStrength({ strength: 'weak', message: '密码强度：弱' });
      } else if (value.length < 8) {
        setValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'medium', message: '密码强度：中' });
      } else if (/[A-Z]/.test(value) && /[0-9]/.test(value) && /[^A-Za-z0-9]/.test(value)) {
        setValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'strong', message: '密码强度：强' });
      } else {
        setValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'medium', message: '密码强度：中' });
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.username) return setError('请输入用户名');
    if (!formData.email) return setError('请输入邮箱');
    if (!formData.password) return setError('请输入密码');
    if (formData.password.length < 6) return setError('密码长度不能少于6位');
    if (!formData.agreement) return setError('请阅读并同意用户协议');

    setIsLoading(true);

    try {
      const registerFormData = new FormData();
      registerFormData.append('username', formData.username);
      registerFormData.append('email', formData.email);
      registerFormData.append('password', formData.password);

      const result = await registerAction(registerFormData);

      if (result.success) {
        router.push('/auth/login');
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('注册失败:', err);
      setError('系统繁忙，请稍后再试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-[1.5rem] p-2.5 w-full max-w-[250px] text-center shadow-2xl relative animate-zoom-in">
        
        <button 
          onClick={() => router.back()}
          className="absolute top-1.5 right-1.5 w-4 h-4 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors z-10"
        >
          <X size={10} className="text-slate-600" />
        </button>

        <div className="mb-1 mt-0.5">
          <h2 className="text-xs font-black text-slate-900">
            开启知识变现之旅
          </h2>
        </div>

        {error && (
          <div className="mb-1 bg-red-50 text-red-600 text-[8px] px-1.5 py-0.5 rounded-lg flex items-center gap-0.5 animate-fade-in border border-red-100">
            <AlertCircle size={7} /> {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-0.5">
           
          <div className="space-y-0.5 animate-fade-in-down">
            <div className="relative group">
              <User className={`absolute left-1.5 top-1/2 -translate-y-1/2 transition-colors ${validation.username.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={9}/>
              <input 
                type="text" 
                placeholder="用户名"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                className={`w-full h-5 pl-5 pr-4 bg-[#F8FAFC] border rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all text-[9px] font-medium text-slate-800 ${
                  validation.username.valid 
                    ? 'border-green-500' 
                    : formData.username 
                      ? 'border-red-500' 
                      : 'border-slate-200'
                }`}
              />
            </div>
            {formData.username && validation.username.message && (
              <div className="text-red-500 text-[7px] ml-1 text-left">{validation.username.message}</div>
            )}
          </div>

          <div className="space-y-0.5">
            <div className="relative group">
              <Mail className={`absolute left-1.5 top-1/2 -translate-y-1/2 transition-colors ${validation.email.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={9}/>
              <input 
                type="email" 
                placeholder="手机号 / 邮箱"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`w-full h-5 pl-5 pr-4 bg-[#F8FAFC] border rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all text-[9px] font-medium text-slate-800 ${
                  validation.email.valid 
                    ? 'border-green-500' 
                    : formData.email 
                      ? 'border-red-500' 
                      : 'border-slate-200'
                }`}
              />
            </div>
            {formData.email && validation.email.message && (
              <div className="text-red-500 text-[7px] ml-1 text-left">{validation.email.message}</div>
            )}
          </div>

          <div className="space-y-0.5">
            <div className="relative group">
              <Lock className={`absolute left-1.5 top-1/2 -translate-y-1/2 transition-colors ${validation.password.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={9}/>
              <input 
                type={showPassword ? "text" : "password"}
                placeholder="密码"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`w-full h-5 pl-5 pr-10 bg-[#F8FAFC] border rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all text-[9px] font-medium text-slate-800 ${
                  validation.password.valid 
                    ? 'border-green-500' 
                    : formData.password 
                      ? 'border-red-500' 
                      : 'border-slate-200'
                }`}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPassword ? <EyeOff size={9}/> : <Eye size={9}/>}
              </button>
            </div>
            {formData.password && validation.password.message && (
              <div className="text-red-500 text-[7px] ml-1 text-left">{validation.password.message}</div>
            )}
          </div>

          <div className="flex items-start gap-1 cursor-pointer group mt-0.5">
            <div 
              className={`w-3 h-3 rounded border flex items-center justify-center transition-all mt-0.5 flex-shrink-0 ${formData.agreement ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300 group-hover:border-indigo-400'}`}
              onClick={() => handleInputChange('agreement', !formData.agreement)}
            >
              {formData.agreement && <Check size={7} className="text-white"/>}
            </div>
            <span className="text-slate-500 leading-tight text-[8px] text-left">
              我已阅读并同意 <a href="#" className="text-indigo-600 hover:underline">《用户协议》</a> 与 <a href="#" className="text-indigo-600 hover:underline">《隐私政策》</a>
            </span>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full h-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-1 text-[9px] mt-0.5"
          >
            {isLoading ? (
              <div className="w-1.5 h-1.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              "注册账号"
            )}
          </button>

        </form>

        <div className="my-0.5 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-1.5 text-[7px] text-slate-500">快速注册</span>
          </div>
        </div>

        <div className="flex justify-center gap-1.5 mb-0.5">
          <button className="flex flex-col items-center gap-0.5">
            <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.5 13.5C16.5 14.0523 16.0523 14.5 15.5 14.5C14.9477 14.5 14.5 14.0523 14.5 13.5C14.5 12.9477 14.9477 12.5 15.5 12.5C16.0523 12.5 16.5 12.9477 16.5 13.5Z" fill="#07C160"/>
                <path d="M20.5 8.5C20.5 13.1944 16.6944 17 12 17C7.30558 17 3.5 13.1944 3.5 8.5C3.5 3.80558 7.30558 0 12 0C16.6944 0 20.5 3.80558 20.5 8.5Z" fill="#07C160"/>
                <path d="M20.5 8.5C20.5 9.21908 20.3353 9.91399 20.031 10.5481L23.5 12V8.5H20.5Z" fill="#07C160"/>
              </svg>
            </div>
            <span className="text-[7px] text-slate-500">微信</span>
          </button>
          <button className="flex flex-col items-center gap-0.5">
            <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 1H5C3.89543 1 3 1.89543 3 3V21C3 22.1046 3.89543 23 5 23H19C20.1046 23 21 22.1046 21 21V3C21 1.89543 20.1046 1 19 1Z" fill="#12B7F5"/>
                <path d="M16.5 7.5C17.8807 7.5 19 8.61929 19 10C19 11.3807 17.8807 12.5 16.5 12.5C15.1193 12.5 14 11.3807 14 10C14 8.61929 15.1193 7.5 16.5 7.5Z" fill="white"/>
                <path d="M12.5 17.5C12.5 15.567 10.933 14 9 14C7.06701 14 5.5 15.567 5.5 17.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-[7px] text-slate-500">QQ</span>
          </button>
        </div>

        <div className="text-[9px]">
          <span className="text-slate-500">已有账号？</span>
          <a
            href="/auth/login"
            className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline ml-0.5"
          >
            去登录
          </a>
        </div>

      </div>
    </div>
  );
}
