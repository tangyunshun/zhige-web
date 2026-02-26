'use client'

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User,
  Mail,
  Phone,
  Lock as LockIcon,
  Check,
  AlertCircle,
  X,
  Eye,
  EyeOff,
  MessageSquare
} from "lucide-react";
import { loginAction, registerAction } from "@/actions/auth";

export default function AuthPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // 登录表单数据
  const [loginFormData, setLoginFormData] = useState({
    username: '',
    password: ''
  });

  // 注册表单数据
  const [registerFormData, setRegisterFormData] = useState({
    username: '',
    account: '',
    password: '',
    confirmPassword: '',
    agreement: false
  });

  const [error, setError] = useState('');
  const [loginMode, setLoginMode] = useState<'password' | 'sms'>('password');
  const [registerLoginMode, setRegisterLoginMode] = useState<'password' | 'sms'>('password');
  const [smsCode, setSmsCode] = useState('');
  const [registerSmsCode, setRegisterSmsCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [registerCountdown, setRegisterCountdown] = useState(0);

  const [passwordStrength, setPasswordStrength] = useState<{strength: 'weak' | 'medium' | 'strong', message: string}>({strength: 'weak', message: ''});

  const [loginValidation, setLoginValidation] = useState({
    username: { valid: false, message: '' },
    password: { valid: false, message: '' }
  });

  const [registerValidation, setRegisterValidation] = useState({
    username: { valid: false, message: '' },
    account: { valid: false, message: '' },
    password: { valid: false, message: '' },
    confirmPassword: { valid: false, message: '' }
  });
  // 邮箱下拉选项
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [showEmailSuggestions, setShowEmailSuggestions] = useState(false);

  // 登录输入处理
  const handleLoginInputChange = (field: string, value: any) => {
    setLoginFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');

    if (field === 'username') {
      if (!value) {
        setLoginValidation(prev => ({ ...prev, username: { valid: false, message: '请输入用户名、手机号或邮箱' } }));
      } else if (/^\d{11}$/.test(value)) {
        setLoginValidation(prev => ({ ...prev, username: { valid: true, message: '手机号格式正确' } }));
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setLoginValidation(prev => ({ ...prev, username: { valid: true, message: '邮箱格式正确' } }));
      } else if (value.includes('@')) {
        // 如果包含@符号，认为用户正在输入邮箱，不应用用户名验证规则
        setLoginValidation(prev => ({ ...prev, username: { valid: false, message: '请输入完整的邮箱地址' } }));
      } else {
        // 用户名验证：3-20个字符，支持字母、数字、下划线
        if (value.length >= 3 && value.length <= 20 && /^[a-zA-Z0-9_]+$/.test(value)) {
          setLoginValidation(prev => ({ ...prev, username: { valid: true, message: '用户名格式正确' } }));
        } else if (value.length < 3) {
          setLoginValidation(prev => ({ ...prev, username: { valid: false, message: '用户名至少3个字符' } }));
        } else if (value.length > 20) {
          setLoginValidation(prev => ({ ...prev, username: { valid: false, message: '用户名最多20个字符' } }));
        } else {
          setLoginValidation(prev => ({ ...prev, username: { valid: false, message: '用户名只能包含字母、数字和下划线' } }));
        }
      }
    }

    if (field === 'password') {
      if (!value) {
        setLoginValidation(prev => ({ ...prev, password: { valid: false, message: '请输入密码' } }));
      } else if (value.length < 6) {
        setLoginValidation(prev => ({ ...prev, password: { valid: false, message: '密码至少6位' } }));
      } else {
        setLoginValidation(prev => ({ ...prev, password: { valid: true, message: '密码格式正确' } }));
      }
    }
  };

  // 注册输入处理
  const handleRegisterInputChange = (field: string, value: any) => {
    setRegisterFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');
    
    // 邮箱下拉选项逻辑
    if (field === 'account') {
      if (value.includes('@')) {
        const emailPrefix = value.split('@')[0];
        const commonEmailDomains = ['qq.com', '163.com', 'gmail.com', '126.com', 'sina.com'];
        const suggestions = commonEmailDomains.map(domain => `${emailPrefix}@${domain}`);
        setEmailSuggestions(suggestions);
        setShowEmailSuggestions(true);
      } else {
        setShowEmailSuggestions(false);
        setEmailSuggestions([]);
      }
    }

    if (field === 'username') {
      if (value.length < 3) {
        setRegisterValidation(prev => ({ ...prev, username: { valid: false, message: '用户名至少3个字符' } }));
      } else if (value.length > 20) {
        setRegisterValidation(prev => ({ ...prev, username: { valid: false, message: '用户名最多20个字符' } }));
      } else {
        setRegisterValidation(prev => ({ ...prev, username: { valid: true, message: '' } }));
      }
    }

    if (field === 'account') {
      if (!value) {
        setRegisterValidation(prev => ({ ...prev, account: { valid: false, message: '请输入手机号或邮箱' } }));
      } else if (/^1[3-9]\d{9}$/.test(value)) {
        // 验证手机号格式：1开头，第二位3-9，共11位
        setRegisterValidation(prev => ({ ...prev, account: { valid: true, message: '手机号格式正确' } }));
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setRegisterValidation(prev => ({ ...prev, account: { valid: true, message: '邮箱格式正确' } }));
      } else if (value.includes('@')) {
        // 如果包含@符号，认为用户正在输入邮箱
        setRegisterValidation(prev => ({ ...prev, account: { valid: false, message: '请输入完整的邮箱地址' } }));
      } else {
        // 其他情况，不做类型判断，只提示输入有效的手机号或邮箱
        setRegisterValidation(prev => ({ ...prev, account: { valid: false, message: '请输入有效的手机号或邮箱' } }));
      }
    }

    if (field === 'password') {
      if (value.length < 6) {
        setRegisterValidation(prev => ({ ...prev, password: { valid: false, message: '密码至少6位' } }));
        setPasswordStrength({ strength: 'weak', message: '密码强度：弱' });
      } else if (value.length < 8) {
        setRegisterValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'medium', message: '密码强度：中' });
      } else if (/[A-Z]/.test(value) && /[0-9]/.test(value) && /[^A-Za-z0-9]/.test(value)) {
        setRegisterValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'strong', message: '密码强度：强' });
      } else {
        setRegisterValidation(prev => ({ ...prev, password: { valid: true, message: '' } }));
        setPasswordStrength({ strength: 'medium', message: '密码强度：中' });
      }
    }

    if (field === 'confirmPassword') {
      if (!value) {
        setRegisterValidation(prev => ({ ...prev, confirmPassword: { valid: false, message: '请确认密码' } }));
      } else if (value !== registerFormData.password) {
        setRegisterValidation(prev => ({ ...prev, confirmPassword: { valid: false, message: '两次密码不一致' } }));
      } else {
        setRegisterValidation(prev => ({ ...prev, confirmPassword: { valid: true, message: '' } }));
      }
    }
  };

  // 登录发送验证码
  const handleLoginSendSms = async () => {
    if (!loginFormData.username || !/^\d{11}$/.test(loginFormData.username)) {
      return setError('请输入有效的手机号');
    }
    
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    // 模拟发送验证码
    alert('验证码已发送，测试验证码：123456');
  };

  // 注册发送验证码
  const handleRegisterSendSms = async () => {
    if (!registerFormData.account || !/^\d{11}$/.test(registerFormData.account)) {
      return setError('请输入有效的手机号');
    }
    
    setRegisterCountdown(60);
    const timer = setInterval(() => {
      setRegisterCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    // 模拟发送验证码
    alert('验证码已发送，测试验证码：123456');
  };

  // 登录处理
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!loginFormData.username) return setError('请输入账号');
    
    if (loginMode === 'sms') {
      if (!/^\d{11}$/.test(loginFormData.username)) return setError('验证码登录仅适用于手机号');
      if (!smsCode) return setError('请输入验证码');
      if (smsCode.length !== 6) return setError('验证码格式错误');
    } else {
      if (!loginFormData.password) return setError('请输入密码');
      if (loginFormData.password.length < 6) return setError('密码长度不能少于6位');
    }

    setIsLoading(true);

    try {
      const loginFormDataObj = new FormData();
      loginFormDataObj.append('username', loginFormData.username);
      
      if (loginMode === 'sms') {
        loginFormDataObj.append('smsCode', smsCode);
        loginFormDataObj.append('loginMode', 'sms');
      } else {
        loginFormDataObj.append('password', loginFormData.password);
        loginFormDataObj.append('loginMode', 'password');
      }

      const result = await loginAction(loginFormDataObj);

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

  // 注册处理
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!registerFormData.username) return setError('请输入用户名');
    if (!registerFormData.account) return setError('请输入手机号或邮箱');
    if (registerLoginMode === 'password') {
      if (!registerFormData.password) return setError('请输入密码');
      if (registerFormData.password.length < 6) return setError('密码长度不能少于6位');
      if (!registerFormData.confirmPassword) return setError('请确认密码');
      if (registerFormData.password !== registerFormData.confirmPassword) return setError('两次密码不一致');
    } else {
      if (!registerSmsCode) return setError('请输入验证码');
      if (registerSmsCode.length !== 6) return setError('验证码格式错误');
    }
    if (!registerFormData.agreement) return setError('请阅读并同意用户协议');

    setIsLoading(true);

    try {
      const registerFormDataObj = new FormData();
      registerFormDataObj.append('username', registerFormData.username);
      registerFormDataObj.append('account', registerFormData.account);
      
      if (registerLoginMode === 'sms') {
        registerFormDataObj.append('smsCode', registerSmsCode);
        registerFormDataObj.append('loginMode', 'sms');
      } else {
        registerFormDataObj.append('password', registerFormData.password);
        registerFormDataObj.append('loginMode', 'password');
      }

      const result = await registerAction(registerFormDataObj);

      if (result.success) {
        // 注册成功后切换到登录页
        setActiveTab('login');
        setError('注册成功，请登录');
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 animate-fade-in">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl relative animate-zoom-in border border-white/30 backdrop-blur">
        
        <button 
          onClick={() => router.back()}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors z-10"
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
          <p className="text-sm text-slate-500">{activeTab === 'login' ? '欢迎回来，请登录您的账号' : '创建您的账号，开启全新体验'}</p>
        </div>

        {/* 登录/注册切换 */}
        <div className="flex mb-6 bg-slate-100 rounded-2xl p-1">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${activeTab === 'login' ? 'bg-white shadow-md text-indigo-600' : 'text-slate-600 hover:text-slate-800'}`}
          >
            登录
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${activeTab === 'register' ? 'bg-white shadow-md text-indigo-600' : 'text-slate-600 hover:text-slate-800'}`}
          >
            注册
          </button>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2 animate-fade-in border border-red-100">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* 登录表单 */}
        {activeTab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-5">
             
            <div className="space-y-2 animate-fade-in-down">
              <div className="relative group">
                <User className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${loginValidation.username.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                <input 
                  type="text" 
                  placeholder="用户名 / 手机号 / 邮箱"
                  value={loginFormData.username}
                  onChange={(e) => handleLoginInputChange('username', e.target.value)}
                  className={`w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                    loginValidation.username.valid 
                      ? 'border-green-500' 
                      : loginFormData.username 
                        ? 'border-red-500' 
                        : 'border-transparent'
                  }`}
                />
                {loginValidation.username.valid && (
                  <Check size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500"/>
                )}
              </div>
              {loginFormData.username && loginValidation.username.message && (
                <div className={`text-xs ml-2 text-left ${
                  loginValidation.username.valid 
                    ? 'text-green-500' 
                    : 'text-red-500'
                }`}>{loginValidation.username.message}</div>
              )}
            </div>

            {/* 密码/验证码切换 */}
            {/^\d{11}$/.test(loginFormData.username) && (
              <div className="flex justify-end mb-2">
                <button 
                  type="button" 
                  onClick={() => setLoginMode(loginMode === 'password' ? 'sms' : 'password')}
                  className="text-xs text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
                >
                  {loginMode === 'password' ? '使用验证码登录' : '使用密码登录'}
                </button>
              </div>
            )}

            {/* 密码输入 */}
            {loginMode === 'password' && (
              <div className="space-y-2">
                <div className="relative group">
                  <LockIcon className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${loginValidation.password.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                  <input 
                    type={showPassword ? "text" : "password"}
                    placeholder="密码"
                    value={loginFormData.password}
                    onChange={(e) => handleLoginInputChange('password', e.target.value)}
                    className={`w-full h-14 pl-12 pr-12 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                      loginValidation.password.valid 
                        ? 'border-green-500' 
                        : loginFormData.password 
                          ? 'border-red-500' 
                          : 'border-transparent'
                    }`}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </button>
                  {loginValidation.password.valid && (
                    <Check size={16} className="absolute right-10 top-1/2 -translate-y-1/2 text-green-500"/>
                  )}
                </div>
                {loginFormData.password && loginValidation.password.message && (
                <div className={`text-xs ml-2 text-left ${
                  loginValidation.password.valid 
                    ? 'text-green-500' 
                    : 'text-red-500'
                }`}>{loginValidation.password.message}</div>
              )}
              </div>
            )}

            {/* 验证码输入 */}
            {loginMode === 'sms' && /^\d{11}$/.test(loginFormData.username) && (
              <div className="space-y-2">
                <div className="relative group">
                  <MessageSquare className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-slate-400 group-focus-within:text-indigo-600`} size={18}/>
                  <div className="flex gap-1">
                    <input 
                      type="text" 
                      placeholder="验证码"
                      value={smsCode}
                      onChange={(e) => setSmsCode(e.target.value)}
                      className={`flex-1 h-14 pl-11 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                        smsCode && smsCode.length === 6 
                          ? 'border-green-500' 
                          : smsCode 
                            ? 'border-red-500' 
                            : 'border-transparent'
                      }`}
                    />
                    <button 
                      type="button" 
                      onClick={() => handleLoginSendSms()}
                      disabled={countdown > 0}
                      className="whitespace-nowrap px-1.5 h-14 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-2xl font-medium transition-all disabled:bg-slate-100 disabled:text-slate-400 text-[10px]"
                    >
                      {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading || (loginFormData.username && !loginValidation.username.valid) || (loginMode === 'sms' && /^\d{11}$/.test(loginFormData.username) && !smsCode) || (loginMode === 'password' && loginFormData.username && !loginFormData.password)}
              className="w-full h-14 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-2xl font-bold shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 text-base mt-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                loginMode === 'sms' ? "验证码登录" : "登录账号"
              )}
            </button>

          </form>
        )}

        {/* 注册表单 */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-5">
            
            <div className="space-y-2 animate-fade-in-down">
              <div className="relative group">
                <User className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${registerValidation.username.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                <input 
                  type="text" 
                  placeholder="用户名"
                  value={registerFormData.username}
                  onChange={(e) => handleRegisterInputChange('username', e.target.value)}
                  className={`w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                    registerValidation.username.valid 
                      ? 'border-green-500' 
                      : registerFormData.username 
                        ? 'border-red-500' 
                        : 'border-transparent'
                  }`}
                />
                {registerValidation.username.valid && (
                  <Check size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500"/>
                )}
              </div>
              {registerFormData.username && registerValidation.username.message && (
                <div className="text-red-500 text-xs ml-2 text-left">{registerValidation.username.message}</div>
              )}
            </div>

            <div className="space-y-2">
              <div className="relative group">
                <Phone className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${registerValidation.account.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                <input 
                  type="text" 
                  placeholder="手机号 / 邮箱"
                  value={registerFormData.account}
                  onChange={(e) => handleRegisterInputChange('account', e.target.value)}
                  className={`w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                    registerValidation.account.valid 
                      ? 'border-green-500' 
                      : registerFormData.account 
                        ? 'border-red-500' 
                        : 'border-transparent'
                  }`}
                />
                {registerValidation.account.valid && (
                  <Check size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500"/>
                )}
              </div>
              {showEmailSuggestions && emailSuggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
                  {emailSuggestions.map((suggestion, index) => (
                    <div 
                      key={index} 
                      className="px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 cursor-pointer"
                      onClick={() => {
                        setRegisterFormData(prev => ({ ...prev, account: suggestion }));
                        handleRegisterInputChange('account', suggestion);
                        // 延迟设置，确保handleRegisterInputChange执行完成
                        setTimeout(() => {
                          setShowEmailSuggestions(false);
                          setEmailSuggestions([]);
                        }, 0);
                      }}
                    >
                      {suggestion}
                    </div>
                  ))}
                </div>
              )}
              {registerFormData.account && registerValidation.account.message && (
                <div className={`text-xs ml-2 text-left ${
                  registerValidation.account.valid 
                    ? 'text-green-500' 
                    : 'text-red-500'
                }`}>{registerValidation.account.message}</div>
              )}
            </div>

            {/* 密码/验证码切换 */}
            {/^\d{11}$/.test(registerFormData.account) && (
              <div className="flex justify-end mb-2">
                <button 
                  type="button" 
                  onClick={() => setRegisterLoginMode(registerLoginMode === 'password' ? 'sms' : 'password')}
                  className="text-xs text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
                >
                  {registerLoginMode === 'password' ? '使用验证码注册' : '使用密码注册'}
                </button>
              </div>
            )}

            {/* 密码输入 */}
            {registerLoginMode === 'password' && (
              <>
                <div className="space-y-2">
                  <div className="relative group">
                    <LockIcon className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${registerValidation.password.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                    <input 
                      type={showPassword ? "text" : "password"}
                      placeholder="密码"
                      value={registerFormData.password}
                      onChange={(e) => handleRegisterInputChange('password', e.target.value)}
                      className={`w-full h-14 pl-12 pr-12 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                        registerValidation.password.valid 
                          ? 'border-green-500' 
                          : registerFormData.password 
                            ? 'border-red-500' 
                            : 'border-transparent'
                      }`}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                    </button>
                    {registerValidation.password.valid && (
                      <Check size={16} className="absolute right-10 top-1/2 -translate-y-1/2 text-green-500"/>
                    )}
                  </div>
                  {registerFormData.password && registerValidation.password.message && (
                    <div className="text-red-500 text-xs ml-2 text-left">{registerValidation.password.message}</div>
                  )}
                  {registerFormData.password && (
                    <div className={`text-xs ml-2 text-left ${
                      passwordStrength.strength === 'weak' ? 'text-red-500' : 
                      passwordStrength.strength === 'medium' ? 'text-yellow-500' : 'text-green-500'
                    }`}>
                      {passwordStrength.message}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="relative group">
                    <LockIcon className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${registerValidation.confirmPassword.valid ? 'text-green-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={18}/>
                    <input 
                      type={showPassword ? "text" : "password"}
                      placeholder="确认密码"
                      value={registerFormData.confirmPassword}
                      onChange={(e) => handleRegisterInputChange('confirmPassword', e.target.value)}
                      className={`w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                        registerValidation.confirmPassword.valid 
                          ? 'border-green-500' 
                          : registerFormData.confirmPassword 
                            ? 'border-red-500' 
                            : 'border-transparent'
                      }`}
                    />
                    {registerValidation.confirmPassword.valid && (
                      <Check size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500"/>
                    )}
                  </div>
                  {registerFormData.confirmPassword && registerValidation.confirmPassword.message && (
                    <div className="text-red-500 text-xs ml-2 text-left">{registerValidation.confirmPassword.message}</div>
                  )}
                </div>
              </>
            )}

            {/* 验证码输入 */}
            {registerLoginMode === 'sms' && /^\d{11}$/.test(registerFormData.account) && (
              <div className="space-y-2">
                <div className="relative group">
                  <MessageSquare className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-slate-400 group-focus-within:text-indigo-600`} size={18}/>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="验证码"
                      value={registerSmsCode}
                      onChange={(e) => setRegisterSmsCode(e.target.value)}
                      className={`flex-1 h-14 pl-12 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${
                        registerSmsCode && registerSmsCode.length === 6 
                          ? 'border-green-500' 
                          : registerSmsCode 
                            ? 'border-red-500' 
                            : 'border-transparent'
                      }`}
                    />
                    <button 
                      type="button" 
                      onClick={() => handleRegisterSendSms()}
                      disabled={registerCountdown > 0}
                      className="whitespace-nowrap px-1.5 h-14 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-2xl font-medium transition-all disabled:bg-slate-100 disabled:text-slate-400 text-[10px]"
                    >
                      {registerCountdown > 0 ? `${registerCountdown}s后重发` : '获取验证码'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 cursor-pointer group">
              <div 
                className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all mt-0.5 flex-shrink-0 ${registerFormData.agreement ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300 group-hover:border-indigo-400'}`}
                onClick={() => handleRegisterInputChange('agreement', !registerFormData.agreement)}
              >
                {registerFormData.agreement && <Check size={14} className="text-white"/>}
              </div>
              <span className="text-slate-600 leading-tight text-sm text-left">
                我已阅读并同意 <a href="#" className="text-indigo-600 hover:underline font-medium">《用户协议》</a> 与 <a href="#" className="text-indigo-600 hover:underline font-medium">《隐私政策》</a>
              </span>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full h-14 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-2xl font-bold shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 text-base mt-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                registerLoginMode === 'sms' ? "验证码注册" : "注册账号"
              )}
            </button>

          </form>
        )}

        <div className="my-8 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-4 text-sm text-slate-500">其他{activeTab === 'login' ? '登录' : '注册'}方式</span>
          </div>
        </div>

        <div className="flex justify-center gap-6 mb-6">
          <button className="flex flex-col items-center gap-2 hover:scale-110 transition-transform">
            <div className="w-16 h-16 bg-emerald-50 hover:bg-emerald-100 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/10 border border-emerald-100 transition-all">
              <img src="/icons/wechat.png" alt="微信{activeTab === 'login' ? '登录' : '注册'}" className="w-8 h-8 object-contain" />
            </div>
            <span className="text-xs text-slate-600 font-medium">微信</span>
          </button>
          
          <button className="flex flex-col items-center gap-2 hover:scale-110 transition-transform">
            <div className="w-16 h-16 bg-blue-50 hover:bg-blue-100 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/10 border border-blue-100 transition-all">
              <img src="/icons/qq.png" alt="QQ{activeTab === 'login' ? '登录' : '注册'}" className="w-8 h-8 object-contain" />
            </div>
            <span className="text-xs text-slate-600 font-medium">QQ</span>
          </button>
        </div>

        <div className="text-sm text-center">
          <span className="text-slate-500">{activeTab === 'login' ? '还没有账号？' : '已有账号？'}</span>
          <button
            onClick={() => {
              if (activeTab === 'login') {
                setActiveTab('register');
                setRegisterFormData(prev => ({...prev, username: loginFormData.username, account: ''}));
              } else {
                setActiveTab('login');
              }
            }}
            className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline ml-1"
          >
            {activeTab === 'login' ? '立即注册' : '去登录'}
          </button>
        </div>

      </div>
    </div>
  );
}