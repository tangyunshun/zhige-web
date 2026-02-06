"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User,
  Smartphone, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  QrCode,
  Github, 
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  Zap,
  Check,
  AlertCircle,
  X,
  Camera,
  Briefcase
} from "lucide-react";
import { loginAction, registerAction } from "@/actions/auth";

export default function LoginPage() {
  const router = useRouter();
  // --- 核心状态管理 ---
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // 表单数据
  const [formData, setFormData] = useState({
    username: '',
    account: '', // 手机号或邮箱
    password: '',
    confirmPassword: '',
    rememberMe: false,
    agreement: false
  });

  // 错误信息
  const [error, setError] = useState('');

  // 密码强度
  const [passwordStrength, setPasswordStrength] = useState<{strength: 'weak' | 'medium' | 'strong', message: string}>({strength: 'weak', message: ''});

  // 验证状态
  const [validation, setValidation] = useState({
    username: { valid: false, message: '' },
    account: { valid: false, message: '' },
    password: { valid: false, message: '' },
    confirmPassword: { valid: false, message: '' }
  });

  // 弹窗状态
  const [showOnboarding, setShowOnboarding] = useState(false); // 注册成功后的引导
  const [profileStep, setProfileStep] = useState(1);

  // --- 输入处理 ---  
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError(''); //这也是细节：用户输入时清除错误提示

    // 实时验证
    if (field === 'username') {
      if (value.length < 3) {
        setValidation(prev => ({ ...prev, username: { valid: false, message: '用户名至少3个字符' } }));
      } else if (value.length > 20) {
        setValidation(prev => ({ ...prev, username: { valid: false, message: '用户名最多20个字符' } }));
      } else {
        setValidation(prev => ({ ...prev, username: { valid: true, message: '' } }));
      }
    }

    if (field === 'account') {
      // 简单的邮箱或手机号验证
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const isPhone = /^1[3-9]\d{9}$/.test(value);
      if (!isEmail && !isPhone) {
        setValidation(prev => ({ ...prev, account: { valid: false, message: '请输入有效的邮箱或手机号' } }));
      } else {
        setValidation(prev => ({ ...prev, account: { valid: true, message: '' } }));
      }
    }

    if (field === 'password') {
      // 密码强度检查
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

      // 验证确认密码
      if (formData.confirmPassword) {
        if (value !== formData.confirmPassword) {
          setValidation(prev => ({ ...prev, confirmPassword: { valid: false, message: '两次输入的密码不一致' } }));
        } else {
          setValidation(prev => ({ ...prev, confirmPassword: { valid: true, message: '' } }));
        }
      }
    }

    if (field === 'confirmPassword') {
      if (value !== formData.password) {
        setValidation(prev => ({ ...prev, confirmPassword: { valid: false, message: '两次输入的密码不一致' } }));
      } else {
        setValidation(prev => ({ ...prev, confirmPassword: { valid: true, message: '' } }));
      }
    }
  };

  // --- 登录逻辑 ---  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 1. 基础校验
    if (!formData.account || !formData.password) {
      setError('请输入账号和密码');
      return;
    }

    setIsLoading(true);

    try {
      // 2. 创建 FormData 并调用 loginAction
      const loginFormData = new FormData();
      loginFormData.append('username', formData.account);
      loginFormData.append('password', formData.password);

      const result = await loginAction(loginFormData);

      if (result.success) {
        // 登录成功，跳转到首页
        router.push('/');
      } else {
        // 登录失败，显示错误信息
        setError(result.message);
      }
    } catch (err) {
      console.error('登录失败:', err);
      setError('系统繁忙，请稍后再试');
    } finally {
      setIsLoading(false);
    }
  };

  // --- 注册逻辑 ---  
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 1. 完整校验
    if (!formData.username) return setError('请输入用户名');
    if (!formData.account) return setError('请输入手机号或邮箱');
    if (!formData.password) return setError('请输入密码');
    if (formData.password.length < 6) return setError('密码长度不能少于6位');
    if (formData.password !== formData.confirmPassword) return setError('两次输入的密码不一致');
    if (!formData.agreement) return setError('请阅读并同意用户协议');

    setIsLoading(true);

    try {
      // 2. 创建 FormData 并调用 registerAction
      const registerFormData = new FormData();
      registerFormData.append('username', formData.username);
      registerFormData.append('password', formData.password);

      const result = await registerAction(registerFormData);

      if (result.success) {
        // 注册成功，触发引导弹窗
        setShowOnboarding(true); 
      } else {
        // 注册失败，显示错误信息
        setError(result.message);
      }
    } catch (err) {
      console.error('注册失败:', err);
      setError('系统繁忙，请稍后再试');
    } finally {
      setIsLoading(false);
    }
  };

  // --- 完善资料逻辑 ---
  const handleCompleteProfile = () => {
    setProfileStep(2);
    setTimeout(() => {
      alert("流程结束：进入首页");
      setShowOnboarding(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen w-full flex items-stretch bg-white relative overflow-hidden font-sans">
      
      {/* ================= 左侧：品牌展示 (保持高大上) ================= */}
      <div className="hidden lg:flex w-[40%] xl:w-[35%] relative bg-[#0F172A] flex-col justify-between p-12 text-white overflow-hidden">
         <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-700 to-blue-900 opacity-90 z-0"></div>
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay z-0"></div>
         <div className="absolute top-[-20%] left-[-20%] w-[500px] h-[500px] bg-blue-400/30 rounded-full blur-[100px] animate-pulse"></div>
         
         <div className="relative z-10">
            <div className="flex items-center gap-3 text-2xl font-black mb-12">
               <div className="w-10 h-10 bg-white text-indigo-700 rounded-xl flex items-center justify-center text-lg shadow-lg">阁</div>
               知阁 ZhiGe
            </div>
            <h1 className="text-4xl font-black leading-tight mb-6 tracking-tight">
               知识变现<br/>
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-pink-200">从未如此简单</span>
            </h1>
            <p className="text-indigo-100 text-base max-w-xs leading-relaxed opacity-80">
               专业文档管理与交易平台。<br/>安全存储、全网分发、极速变现。
            </p>
         </div>

         <div className="relative z-10 space-y-4">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center gap-4">
               <div className="p-2 bg-green-400/20 rounded-lg text-green-300"><ShieldCheck size={20}/></div>
               <div>
                  <div className="font-bold text-sm">数据安全</div>
                  <div className="text-xs text-indigo-200">银行级加密存储</div>
               </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center gap-4">
               <div className="p-2 bg-yellow-400/20 rounded-lg text-yellow-300"><Zap size={20}/></div>
               <div>
                  <div className="font-bold text-sm">极速变现</div>
                  <div className="text-xs text-indigo-200">收益 T+1 自动到账</div>
               </div>
            </div>
         </div>
         
         <div className="relative z-10 text-xs text-indigo-300/50 mt-8">© 2026 ZhiGe Platform</div>
      </div>

      {/* ================= 右侧：全功能表单区 ================= */}
      <div className="w-full lg:w-[60%] xl:w-[65%] relative flex flex-col justify-center items-center p-6 bg-[#FAFAFA]">
         
         <div className="w-full max-w-[420px] bg-white p-10 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-white relative transition-all duration-500">
            
            {/* 顶部 Tab 切换 */}
            <div className="flex items-center justify-between mb-8">
               <div>
                  <h2 className="text-2xl font-black text-slate-900 mb-1">
                     {authMode === 'login' ? '欢迎回来' : '创建账户'}
                  </h2>
                  <p className="text-slate-500 text-xs">
                     {authMode === 'login' ? '请输入您的账号信息登录' : '注册即可免费获得 10GB 空间'}
                  </p>
               </div>
               {/* 这里的切换不做跳转，直接切状态，体验更好 */}
               <div className="bg-slate-100 p-1 rounded-xl flex text-xs font-bold">
                  <button 
                     onClick={() => { setAuthMode('login'); setError(''); }}
                     className={`px-4 py-2 rounded-lg transition-all ${authMode === 'login' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                     登录
                  </button>
                  <button 
                     onClick={() => { setAuthMode('register'); setError(''); }}
                     className={`px-4 py-2 rounded-lg transition-all ${authMode === 'register' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                     注册
                  </button>
               </div>
            </div>

            {/* 错误提示条 (有错误时显示) */}
            {error && (
               <div className="mb-6 bg-red-50 text-red-600 text-xs px-4 py-3 rounded-xl flex items-center gap-2 animate-fade-in border border-red-100">
                  <AlertCircle size={14} /> {error}
               </div>
            )}

            {/* ============== 表单主体 ============== */}
            <form onSubmit={authMode === 'login' ? handleLogin : handleRegister} className="space-y-5">
               
               {/* 注册模式特有：用户名 */}
               {authMode === 'register' && (
                  <div className="space-y-1 animate-fade-in-down">
                     <label className="text-xs font-bold text-slate-700 ml-1">用户名</label>
                     <div className="relative group">
                        <User className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${validation.username.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                        <input 
                           type="text" 
                           placeholder="请输入用户名"
                           value={formData.username}
                           onChange={(e) => handleInputChange('username', e.target.value)}
                           className={`w-full h-11 pl-11 pr-10 bg-[#F8FAFC] border rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm font-medium text-slate-800 ${
                              validation.username.valid 
                                ? 'border-green-500' 
                                : formData.username 
                                  ? 'border-red-500' 
                                  : 'border-slate-200'
                           }`}
                        />
                        {formData.username && (
                           <div className="absolute right-3 top-1/2 -translate-y-1/2">
                              {validation.username.valid ? (
                                 <Check size={16} className="text-green-500" />
                              ) : (
                                 <X size={16} className="text-red-500" />
                              )}
                           </div>
                        )}
                     </div>
                     {formData.username && validation.username.message && (
                        <div className="text-red-500 text-xs ml-1">{validation.username.message}</div>
                     )}
                  </div>
               )}

               {/* 通用：账号/手机号 */}
               <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 ml-1">账号</label>
                  <div className="relative group">
                     <Smartphone className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${validation.account.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                     <input 
                        type="text" 
                        placeholder="手机号 / 邮箱"
                        value={formData.account}
                        onChange={(e) => handleInputChange('account', e.target.value)}
                        className={`w-full h-11 pl-11 pr-10 bg-[#F8FAFC] border rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm font-medium text-slate-800 ${
                           validation.account.valid 
                             ? 'border-green-500' 
                             : formData.account 
                               ? 'border-red-500' 
                               : 'border-slate-200'
                        }`}
                     />
                     {formData.account && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                           {validation.account.valid ? (
                              <Check size={16} className="text-green-500" />
                           ) : (
                              <X size={16} className="text-red-500" />
                           )}
                        </div>
                     )}
                  </div>
                  {formData.account && validation.account.message && (
                     <div className="text-red-500 text-xs ml-1">{validation.account.message}</div>
                  )}
               </div>

               {/* 通用：密码 */}
               <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 ml-1">密码</label>
                  <div className="relative group">
                     <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${validation.password.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                     <input 
                        type={showPassword ? "text" : "password"}
                        placeholder="请输入密码 (至少6位)"
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        className={`w-full h-11 pl-11 pr-28 bg-[#F8FAFC] border rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm font-medium text-slate-800 ${
                           validation.password.valid 
                             ? 'border-green-500' 
                             : formData.password 
                               ? 'border-red-500' 
                               : 'border-slate-200'
                        }`}
                     />
                     {formData.password && (
                        <div className="absolute right-12 top-1/2 -translate-y-1/2 flex items-center">
                           <div className={`w-2 h-2 rounded-full mr-1 ${
                              passwordStrength.strength === 'strong' 
                                ? 'bg-green-500' 
                                : passwordStrength.strength === 'medium' 
                                  ? 'bg-yellow-500' 
                                  : 'bg-red-500'
                           }`}></div>
                           <span className={`text-xs font-medium ${
                              passwordStrength.strength === 'strong' 
                                ? 'text-green-500' 
                                : passwordStrength.strength === 'medium' 
                                  ? 'text-yellow-500' 
                                  : 'text-red-500'
                           }`}>
                              {passwordStrength.strength === 'strong' ? '强' : passwordStrength.strength === 'medium' ? '中' : '弱'}
                           </span>
                        </div>
                     )}
                     <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                     </button>
                  </div>
                  {formData.password && validation.password.message && (
                     <div className="text-red-500 text-xs ml-1">{validation.password.message}</div>
                  )}
                  {formData.password && (
                     <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-300 ${
                           passwordStrength.strength === 'strong' 
                             ? 'w-full bg-green-500' 
                             : passwordStrength.strength === 'medium' 
                               ? 'w-2/3 bg-yellow-500' 
                               : 'w-1/3 bg-red-500'
                        }`}></div>
                     </div>
                  )}
               </div>

               {/* 注册模式特有：确认密码 */}
               {authMode === 'register' && (
                  <div className="space-y-1 animate-fade-in-down">
                     <label className="text-xs font-bold text-slate-700 ml-1">确认密码</label>
                     <div className="relative group">
                        <CheckCircle2 className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${validation.confirmPassword.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                        <input 
                           type={showConfirmPassword ? "text" : "password"}
                           placeholder="请再次输入密码"
                           value={formData.confirmPassword}
                           onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                           className={`w-full h-11 pl-11 pr-10 bg-[#F8FAFC] border rounded-xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm font-medium text-slate-800 ${
                              validation.confirmPassword.valid 
                                ? 'border-green-500' 
                                : formData.confirmPassword 
                                  ? 'border-red-500' 
                                  : 'border-slate-200'
                           }`}
                        />
                        {formData.confirmPassword && (
                           <div className="absolute right-12 top-1/2 -translate-y-1/2">
                              {validation.confirmPassword.valid ? (
                                 <Check size={16} className="text-green-500" />
                              ) : (
                                 <X size={16} className="text-red-500" />
                              )}
                           </div>
                        )}
                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                           {showConfirmPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                        </button>
                     </div>
                     {formData.confirmPassword && validation.confirmPassword.message && (
                        <div className="text-red-500 text-xs ml-1">{validation.confirmPassword.message}</div>
                     )}
                  </div>
               )}

               {/* 底部功能区 (记住密码 / 忘记密码 / 协议) */}
               <div className="flex items-center justify-between text-xs">
                  {authMode === 'login' ? (
                     <>
                        <label className="flex items-center gap-2 cursor-pointer group">
                           <div 
                              className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${formData.rememberMe ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300 group-hover:border-indigo-400'}`}
                              onClick={() => handleInputChange('rememberMe', !formData.rememberMe)}
                           >
                              {formData.rememberMe && <Check size={10} className="text-white"/>}
                           </div>
                           <span className="text-slate-500 group-hover:text-slate-700">记住密码</span>
                        </label>
                        <a href="#" className="text-indigo-600 hover:text-indigo-700 font-bold hover:underline">忘记密码?</a>
                     </>
                  ) : (
                     <label className="flex items-start gap-2 cursor-pointer group">
                        <div 
                           className={`w-4 h-4 rounded border flex items-center justify-center transition-all mt-0.5 ${formData.agreement ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300 group-hover:border-indigo-400'}`}
                           onClick={() => handleInputChange('agreement', !formData.agreement)}
                        >
                           {formData.agreement && <Check size={10} className="text-white"/>}
                        </div>
                        <span className="text-slate-500 leading-tight">
                           我已阅读并同意 <a href="#" className="text-indigo-600 hover:underline">《用户协议》</a> 与 <a href="#" className="text-indigo-600 hover:underline">《隐私政策》</a>
                        </span>
                     </label>
                  )}
               </div>

               {/* 提交按钮 */}
               <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 text-sm mt-2"
               >
                  {isLoading ? (
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                     <>
                        {authMode === 'login' ? '立即登录' : '注册并领取积分'} 
                        <ArrowRight size={16} />
                     </>
                  )}
               </button>

            </form>

            {/* 第三方登录 */}
            <div className="mt-8 pt-6 border-t border-slate-100">
               <p className="text-xs text-center text-slate-400 mb-4">其他登录方式</p>
               <div className="flex justify-center gap-6">
                  {[1,2,3].map((_,i) => (
                     <button key={i} className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-md hover:text-indigo-600 transition-all hover:-translate-y-1">
                        {i === 0 ? <QrCode size={18}/> : i === 1 ? <Mail size={18}/> : <Github size={18}/>}
                     </button>
                  ))}
               </div>
            </div>

         </div>
         
         <div className="mt-8 text-xs text-slate-400">© 2026 知阁平台 安全认证</div>
      </div>

      {/* ================= 🔥 注册成功后的引导弹窗 (Onboarding) ================= */}
      {showOnboarding && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl relative overflow-hidden animate-zoom-in">
               
               {/* 顶部: 成功状态 */}
               <div className="h-32 bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                  <div className="text-center relative z-10 text-white">
                     <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2 backdrop-blur-md border border-white/30 animate-bounce">
                        <Check size={24} strokeWidth={4} />
                     </div>
                     <h3 className="text-2xl font-black">注册成功！</h3>
                  </div>
               </div>

               {profileStep === 1 ? (
                  <div className="p-10">
                     <div className="text-center mb-8">
                        <p className="text-slate-600 text-sm mb-4">完善资料，即可获得 <span className="text-orange-500 font-bold text-lg">100</span> 积分奖励</p>
                        {/* 进度条 */}
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                           <div className="h-full w-[30%] bg-gradient-to-r from-green-400 to-green-600 rounded-full animate-pulse"></div>
                        </div>
                        <p className="text-xs text-slate-400 mt-2">当前进度 30%</p>
                     </div>

                     <div className="space-y-6">
                        {/* 头像上传模拟 */}
                        <div className="flex flex-col items-center gap-2 group cursor-pointer">
                           <div className="w-20 h-20 rounded-full bg-slate-50 border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 group-hover:border-indigo-500 group-hover:text-indigo-500 transition-all relative overflow-hidden">
                              <Camera size={28} />
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity font-bold">上传</div>
                           </div>
                           <span className="text-xs text-slate-400">上传头像 (+50积分)</span>
                        </div>

                        {/* 职业选择 */}
                        <div className="space-y-1">
                           <label className="text-xs font-bold text-slate-700 ml-1">职业 (用于推荐)</label>
                           <div className="relative">
                              <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
                              <select className="w-full h-11 pl-11 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 transition-all font-bold text-slate-800 text-sm appearance-none cursor-pointer">
                                 <option>请选择职业</option>
                                 <option>软件工程师</option>
                                 <option>产品经理</option>
                                 <option>学生</option>
                              </select>
                              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">▼</div>
                           </div>
                        </div>

                        <button onClick={handleCompleteProfile} className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 transition-all mt-4">
                           领取奖励并进入
                        </button>
                        <p 
                           className="text-center text-xs text-slate-400 cursor-pointer hover:text-slate-600"
                           onClick={() => setShowOnboarding(false)}
                        >
                           暂不完善，跳过 (放弃积分)
                        </p>
                     </div>
                  </div>
               ) : (
                  // 完善成功
                  <div className="p-12 text-center">
                     <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                        <CheckCircle2 size={40} />
                     </div>
                     <h3 className="text-xl font-bold text-slate-900 mb-2">积分已到账！</h3>
                     <p className="text-slate-500 text-xs mb-8">正在为您跳转首页...</p>
                  </div>
               )}
            </div>
         </div>
      )}

    </div>
  );
}