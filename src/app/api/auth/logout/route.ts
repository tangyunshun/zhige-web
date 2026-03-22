import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth-utils'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    // 获取当前登录用户
    const user = await getAuthUser()
    
    // 如果用户已登录，更新其lastActive字段
    if (user) {
      await prisma.loginDevice.updateMany({
        where: {
          userId: user.id,
          isActive: true
        },
        data: {
          lastActive: new Date(),
          isActive: false
        }
      })
    }

    // 创建响应
    const response = NextResponse.json(
      {
        message: '退出登录成功'
      },
      {
        status: 200
      }
    )

    // 清除用户 cookie
    response.cookies.delete('user_id')
    response.cookies.delete('zhige_token')

    return response
  } catch (error) {
    console.error('退出登录错误:', error)
    return NextResponse.json(
      { error: '退出登录失败，请稍后重试' },
      { status: 500 }
    )
  }
}
