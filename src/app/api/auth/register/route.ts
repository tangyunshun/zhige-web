import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import prisma from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { username, email, password } = await request.json()

    // 验证输入
    if (!username || !email || !password) {
      return NextResponse.json(
        { error: '请提供用户名、邮箱和密码' },
        { status: 400 }
      )
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: '请提供有效的邮箱地址' },
        { status: 400 }
      )
    }

    // 验证密码强度
    if (password.length < 6) {
      return NextResponse.json(
        { error: '密码长度至少为 6 位' },
        { status: 400 }
      )
    }

    // 检查邮箱是否已注册
    const existingUserByEmail = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUserByEmail) {
      return NextResponse.json(
        { error: '该邮箱已注册' },
        { status: 400 }
      )
    }

    // 检查用户名是否已注册
    const existingUserByUsername = await prisma.user.findUnique({
      where: { username }
    })

    if (existingUserByUsername) {
      return NextResponse.json(
        { error: '该用户名已被使用' },
        { status: 400 }
      )
    }

    // 密码加密
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // 创建用户
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password_hash: passwordHash
      }
    })

    // 检查是否存在 user 角色
    let userRole = await prisma.role.findUnique({
      where: { code: 'user' }
    })

    // 如果不存在，创建默认角色
    if (!userRole) {
      userRole = await prisma.role.create({
        data: {
          name: '普通用户',
          code: 'user',
          description: '默认用户角色'
        }
      })
    }

    // 创建用户角色关联
    await prisma.userRole.create({
      data: {
        userId: user.id,
        roleId: userRole.id
      }
    })

    // 返回注册成功
    return NextResponse.json(
      {
        message: '注册成功',
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        }
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('注册错误:', error)
    return NextResponse.json(
      { error: '注册失败，请稍后重试' },
      { status: 500 }
    )
  }
}
