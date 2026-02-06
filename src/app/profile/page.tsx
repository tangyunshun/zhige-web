'use client'

import React, { useState, useEffect } from 'react'
import { getUserFromCookie, logout } from '@/lib/auth'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    bio: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    // 获取用户信息
    const userInfo = getUserFromCookie()
    setUser(userInfo)

    // 如果用户未登录，跳转到登录页面
    if (!userInfo) {
      router.push('/auth/login')
      return
    }

    // 初始化表单数据
    setFormData({
      username: userInfo.username,
      bio: userInfo.bio || ''
    })
  }, [router])

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">加载中...</div>
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.username) {
      newErrors.username = '请输入用户名'
    } else if (formData.username.length < 3) {
      newErrors.username = '用户名长度至少为 3 位'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      setIsLoading(true)
      setMessage('')

      // 这里应该调用更新用户资料的 API
      // 暂时模拟成功
      setTimeout(() => {
        setIsEditing(false)
        setMessage('资料更新成功')
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      setMessage((error as Error).message || '更新失败')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Navigation */}
      <nav className="bg-gray-900/80 backdrop-blur-md border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <a href="/" className="flex-shrink-0 flex items-center">
                <div className="w-10 h-10 bg-gradient-tech rounded-full flex items-center justify-center shadow-glow">
                  <span className="text-xl font-bold text-white">知阁</span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-gray-700">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-blue-900/50 to-indigo-900/50 py-12 px-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              <div className="w-24 h-24 bg-gradient-tech rounded-full flex items-center justify-center shadow-glow-lg border-4 border-gray-800">
                <span className="text-3xl font-bold">{user.username.charAt(0).toUpperCase()}</span>
              </div>
              <div className="text-center md:text-left">
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{user.username}</h1>
                <p className="text-gray-300 mb-4">{user.email}</p>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium text-white transition-colors"
                >
                  {isEditing ? '取消' : '编辑资料'}
                </button>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="p-6">
            {message && (
              <div className={`mb-6 p-3 rounded-lg ${message.includes('成功') ? 'bg-green-900/30 border border-green-800 text-green-300' : 'bg-red-900/30 border border-red-800 text-red-300'}`}>
                {message}
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-1">
                    用户名
                  </label>
                  <input
                    type="text"
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
                    placeholder="请输入用户名"
                  />
                  {errors.username && (
                    <p className="mt-1 text-sm text-red-400">{errors.username}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-300 mb-1">
                    个人简介
                  </label>
                  <textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
                    placeholder="请输入个人简介"
                  />
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false)
                      setFormData({
                        username: user.username,
                        bio: user.bio || ''
                      })
                    }}
                    className="px-4 py-2 border border-gray-600 rounded-lg text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isLoading ? '更新中...' : '保存更改'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-400 mb-2">用户名</h3>
                    <p className="text-gray-200">{user.username}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-400 mb-2">邮箱</h3>
                    <p className="text-gray-200">{user.email}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-2">个人简介</h3>
                  <p className="text-gray-200">{user.bio || '暂无简介'}</p>
                </div>

                <div className="pt-6 border-t border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-200 mb-4">账户设置</h3>
                  <div className="space-y-4">
                    <button className="w-full text-left px-4 py-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors flex justify-between items-center">
                      <span>修改密码</span>
                      <span className="text-gray-400">→</span>
                    </button>
                    <button className="w-full text-left px-4 py-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors flex justify-between items-center">
                      <span>绑定手机</span>
                      <span className="text-gray-400">→</span>
                    </button>
                    <button className="w-full text-left px-4 py-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors flex justify-between items-center">
                      <span>通知设置</span>
                      <span className="text-gray-400">→</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
