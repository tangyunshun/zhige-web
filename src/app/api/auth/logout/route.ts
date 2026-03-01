import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // 创建响应
    const response = NextResponse.json(
      {
        message: '退出登录成功'
      },
      { status: 200 }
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
