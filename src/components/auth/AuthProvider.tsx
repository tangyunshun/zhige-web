'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, getUserFromCookie } from '@/lib/auth'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  error: string | null
  login: (user: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // 初始化时从 cookie 获取用户信息
    const initAuth = () => {
      try {
        setIsLoading(true)
        const userFromCookie = getUserFromCookie()
        setUser(userFromCookie)
      } catch (err) {
        console.error('初始化认证状态错误:', err)
        setError('初始化认证状态失败')
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  const login = (user: User) => {
    setUser(user)
    setError(null)
  }

  const logout = () => {
    setUser(null)
    setError(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
