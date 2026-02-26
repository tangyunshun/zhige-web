import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Eye, EyeOff, MessageSquare, Phone, Check, LockIcon } from 'lucide-react';
import { loginAction, registerAction, sendSmsAction } from '@/actions/authActions';
import { useRouter } from 'next/navigation';

interface LoginFormData {
  username: string;
  password: string;
}

interface RegisterFormData {
  username: string;
  account: string;
  password: string;
  confirmPassword: boolean;
  agreement: boolean;
}

interface Validation {
  valid: boolean;
  message: string;
}

interface ValidationState {
  username: Validation;
  account: Validation;
  password: Validation;
  confirmPassword: Validation;
}

interface PasswordStrength {
  strength: 'weak' | 'medium' | 'strong';
  message: string;
}

const LoginPage: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loginMode, setLoginMode] = useState<'password' | 'sms'>('password');
  const [registerLoginMode, setRegisterLoginMode] = useState<'password' | 'sms'>('password');
  const [loginFormData, setLoginFormData] = useState<LoginFormData>({
    username: '',
    password: '',
  });
  const [registerFormData, setRegisterFormData] = useState<RegisterFormData>({
    username: '',
    account: '',
    password: '',
    confirmPassword: false,
    agreement: false,
  });
  const [loginValidation, setLoginValidation] = useState<ValidationState>({
    username: { valid: true, message: '' },
    account: { valid: true, message: '' },
    password: { valid: true, message: '' },
    confirmPassword: { valid: true, message: '' },
  });
  const [registerValidation, setRegisterValidation] = useState<ValidationState>({
    username: { valid: true, message: '' },
    account: { valid: true, message: '' },
    password: { valid: true, message: '' },
    confirmPassword: { valid: true, message: '' },
  });
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
    strength: 'weak',
    message: '密码强度：弱',
  });
  const [smsCode, setSmsCode] = useState('');
  const [registerSmsCode, setRegisterSmsCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [registerCountdown, setRegisterCountdown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [showEmailSuggestions, setShowEmailSuggestions] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (registerCountdown > 0) {
      timer = setTimeout(() => setRegisterCountdown(registerCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [registerCountdown]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validatePassword = (password: string): Validation => {
    if (password.length < 6) {
      return { valid: false, message: '密码长度不能少于6位' };
    }
    if (!/[A-Za-z]/.test(password)) {
      return { valid: false, message: '密码必须包含字母' };
    }
    if (!/\d/.test(password)) {
      return { valid: false, message: '密码必须包含数字' };
    }
    return { valid: true, message: '密码格式正确' };
  };

  const handleLoginInputChange = (field: keyof LoginFormData, value: string) => {
    setLoginFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === 'username') {
      if (value) {
        setLoginValidation(prev => ({
          ...prev,
          username: { valid: true, message: '' }
        }));
      }
    }
  };

  const handleRegisterInputChange = (field: keyof RegisterFormData, value: string | boolean) => {
    setRegisterFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === 'username') {
      if (value) {
        setRegisterValidation(prev => ({
          ...prev,
          username: { valid: true, message: '' }
        }));
      }
    } else if (field === 'account') {
      if (value) {
        const accountStr = value as string;
        if (validateEmail(accountStr)) {
          setRegisterValidation(prev => ({
            ...prev,
            account: { valid: true, message: '邮箱格式正确' }
          }));
          generateEmailSuggestions(accountStr);
        } else if (validatePhone(accountStr)) {
          setRegisterValidation(prev => ({
            ...prev,
            account: { valid: true, message: '手机号格式正确' }
          }));
          setShowEmailSuggestions(false);
          setEmailSuggestions([]);
        } else {
          setRegisterValidation(prev => ({
            ...prev,
            account: { valid: false, message: '请输入正确的手机号或邮箱' }
          }));
          setShowEmailSuggestions(false);
          setEmailSuggestions([]);
        }
      } else {
        setShowEmailSuggestions(false);
        setEmailSuggestions([]);
      }
    } else if (field === 'password') {
      if (value) {
        const passwordValidation = validatePassword(value as string);
        setRegisterValidation(prev => ({
          ...prev,
          password: passwordValidation
        }));
        calculatePasswordStrength(value as string);
      }
    } else if (field === 'confirmPassword') {
      if (value && registerFormData.password) {
        if (value === registerFormData.password) {
          setRegisterValidation(prev => ({
            ...prev,
            confirmPassword: { valid: true, message: '两次密码一致' }
          }));
        } else {
          setRegisterValidation(prev => ({
            ...prev,
            confirmPassword: { valid: false, message: '两次密码不一致' }
          }));
        }
      }
    }
  };

  const generateEmailSuggestions = (input: string) => {
    if (input.includes('@')) return;
    
    const domains = ['gmail.com', 'qq.com', '163.com', '126.com', 'sina.com', 'outlook.com', 'hotmail.com'];
    const suggestions = domains.map(domain => `${input}@${domain}`);
    setEmailSuggestions(suggestions);
    setShowEmailSuggestions(true);
  };

  const calculatePasswordStrength = (password: string) => {
    let strength: 'weak' | 'medium' | 'strong' = 'weak';
    let message = '密码强度：弱';
    
    if (password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)) {
      strength = 'strong';
      message = '密码强度：强';
    } else if (password.length >= 6 && (/[A-Za-z]/.test(password) && /\d/.test(password))) {
      strength = 'medium';
      message = '密码强度：中';
    }
    
    setPasswordStrength({ strength, message });
  };

  const handleLoginSendSms = async () => {
    if (!loginFormData.username) {
      setError('请输入手机号');
      return;
    }
    
    if (!validatePhone(loginFormData.username)) {
      setError('请输入正确的手机号');
      return;
    }
    
    try {
      const result = await sendSmsAction(loginFormData.username);
      if (result.success) {
        setCountdown(60);
        setError('验证码已发送');
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('发送验证码失败:', err);
      setError('系统繁忙，请稍后再试');
    }
  };

  const handleRegisterSendSms = async () => {
    if (!registerFormData.account) {
      setError('请输入手机号');
      return;
    }
    
    if (!validatePhone(registerFormData.account)) {
      setError('请输入正确的手机号');
      return;
    }
    
    try {
      const result = await sendSmsAction(registerFormData.account);
      if (result.success) {
        setRegisterCountdown(60);
        setError('验证码已发送');
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('发送验证码失败:', err);
      setError('系统繁忙，请稍后再试');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!loginFormData.username) return setError('请输入用户名、手机号或邮箱');
    if (loginMode === 'password') {
      if (!loginFormData.password) return setError('请输入密码');
    } else {
      if (!smsCode) return setError('请输入验证码');
      if (smsCode.length !== 6) return setError('验证码格式错误');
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-slate-900">
            {activeTab === 'login' ? '登录账号' : '注册账号'}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {activeTab === 'login' ? '请输入用户名、手机号或邮箱和密码登录' : '创建新账号，开始您的旅程'}
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl">
          {/* 标签切换 */}
          <div className="flex mb-8">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-3 px-4 text-center rounded-t-lg font-medium transition-all ${activeTab === 'login' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'}`}
            >
              登录
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-3 px-4 text-center rounded-t-lg font-medium transition-all ${activeTab === 'register' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'}`}
            >
              注册
            </button>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm font-medium">
              {error}
            </div>
          )}

          {/* 登录表单 */}
          {activeTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <div className="relative group">
                  {loginFormData.username.includes('@') ? (
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={18}/>
                  ) : /^\d{11}$/.test(loginFormData.username) ? (
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={18}/>
                  ) : (
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={18}/>
                  )}
                  <input
                    type="text"
                    placeholder="用户名、手机号或邮箱"
                    value={loginFormData.username}
                    onChange={(e) => handleLoginInputChange('username', e.target.value)}
                    className="w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 border-transparent"
                  />
                </div>
              </div>

              {/* 密码/验证码切换 - 只在登录页面显示 */}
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
              
              {/* 登录页面的验证码输入 - 只在输入手机号且选择验证码模式时显示 */}
              {/^\d{11}$/.test(loginFormData.username) && loginMode === 'sms' && (
                <div className="space-y-2">
                  <div className="relative group">
                    <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={18}/>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="验证码"
                        value={smsCode}
                        onChange={(e) => setSmsCode(e.target.value)}
                        className="flex-1 h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 border-transparent"
                      />
                      <button
                        type="button"
                        onClick={handleLoginSendSms}
                        disabled={countdown > 0}
                        className="whitespace-nowrap px-1.5 h-14 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-2xl font-medium transition-all disabled:bg-slate-100 disabled:text-slate-400 text-[10px]"
                      >
                        {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {loginMode === 'password' && (
                <div className="space-y-2">
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={18}/>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="密码"
                      value={loginFormData.password}
                      onChange={(e) => handleLoginInputChange('password', e.target.value)}
                      className="w-full h-14 pl-12 pr-12 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 border-transparent"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-900">
                    记住我
                  </label>
                </div>

                <div className="text-sm">
                  <a href="#"
                    className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
                  >
                    忘记密码？
                  </a>
                </div>
              </div>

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
                    className={`w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${registerValidation.username.valid ? 'border-green-500' : registerFormData.username ? 'border-red-500' : 'border-transparent'}`}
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
                    className={`w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${registerValidation.account.valid ? 'border-green-500' : registerFormData.account ? 'border-red-500' : 'border-transparent'}`}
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
                  <div className={`text-xs ml-2 text-left ${registerValidation.account.valid ? 'text-green-500' : 'text-red-500'}`}>{registerValidation.account.message}</div>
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
                        className={`w-full h-14 pl-12 pr-12 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${registerValidation.password.valid ? 'border-green-500' : registerFormData.password ? 'border-red-500' : 'border-transparent'}`}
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
                      <div className={`text-xs ml-2 text-left ${passwordStrength.strength === 'weak' ? 'text-red-500' : passwordStrength.strength === 'medium' ? 'text-yellow-500' : 'text-green-500'}`}>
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
                        className={`w-full h-14 pl-12 pr-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${registerValidation.confirmPassword.valid ? 'border-green-500' : registerFormData.confirmPassword ? 'border-red-500' : 'border-transparent'}`}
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
                        className={`flex-1 h-14 pl-12 bg-slate-50 border-2 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-base font-medium text-slate-800 ${registerSmsCode && registerSmsCode.length === 6 ? 'border-green-500' : registerSmsCode ? 'border-red-500' : 'border-transparent'}`}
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
                disabled={isLoading || (registerFormData.username && !registerValidation.username.valid) || (registerFormData.account && !registerValidation.account.valid) || (registerLoginMode === 'password' && registerFormData.password && !registerValidation.password.valid) || (registerLoginMode === 'password' && registerFormData.confirmPassword && !registerValidation.confirmPassword.valid) || (registerLoginMode === 'sms' && /^\d{11}$/.test(registerFormData.account) && !registerSmsCode)}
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

          {/* 其他登录方式 */}
          <div className="mt-6">
            <div className="flex items-center justify-center gap-2 mb-5">
              <div className="h-px bg-slate-200 flex-1"></div>
              <span className="text-slate-500 text-xs font-medium">其他登录方式</span>
              <div className="h-px bg-slate-200 flex-1"></div>
            </div>
            <div className="flex justify-center gap-4">
              <button className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </button>
              <button className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600">
                  <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>
                </svg>
              </button>
              <button className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                  <rect x="2" y="9" width="4" height="12"></rect>
                  <circle cx="4" cy="4" r="2"></circle>
                </svg>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;