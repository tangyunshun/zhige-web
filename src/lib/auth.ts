'use client'

import { useCookies } from 'react-cookie'

export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  bio?: string
}

export interface AuthState {
  user: User | null
  isLoading: boolean
  error: string | null
}

export function getUserFromCookie(): User | null {
  try {
    // 在客户端环境中，使用 document.cookie 直接读取
    const cookieValue = document.cookie
      .split('; ') 
      .find(row => row.startsWith('user_id=')) 
      ?.split('=')[1]

    const userId = cookieValue ? decodeURIComponent(cookieValue) : null

    if (!userId) {
      return null
    }

    // 在客户端环境中，我们不直接使用 Prisma 客户端
    // 而是通过 API 调用获取用户信息
    // 这里暂时返回一个模拟的用户对象，实际项目中应该调用 API
    return {
      id: userId,
      username: '用户',
      email: 'user@example.com'
    }
  } catch (error) {
    console.error('获取用户信息错误:', error)
    return null
  }
}

export function logout() {
  // 在客户端环境中，使用 document.cookie 直接设置
  document.cookie = 'user_id=; max-age=0; path=/;'
}
