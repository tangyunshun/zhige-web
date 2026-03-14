import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { permissionModules } from '@/config/permission-modules';
import { notificationService } from '@/lib/notification-service';

// 获取用户权限申请历史
export async function GET(request: NextRequest) {
  try {
    // 从请求中获取用户信息
    const token = request.cookies.get('zhige_token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    // 解析token获取用户ID
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(':');
    const userId = parts[0];

    // 获取用户的权限申请记录
    const requests = await db.permissionRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    // 为每个申请添加权限名称
    const requestsWithPermissionName = requests.map(request => {
      const permissionName = getPermissionName(request.permissionId);
      return {
        ...request,
        permissionName,
      };
    });

    return NextResponse.json({
      requests: requestsWithPermissionName,
    });
  } catch (error) {
    console.error('获取权限申请记录失败:', error);
    return NextResponse.json(
      { error: '获取权限申请记录失败' },
      { status: 500 }
    );
  }
}

// 提交权限申请
export async function POST(request: NextRequest) {
  try {
    // 从请求中获取用户信息
    const token = request.cookies.get('zhige_token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    // 解析token获取用户ID
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(':');
    const userId = parts[0];

    // 解析请求体
    const { permissionId, reason } = await request.json();

    if (!permissionId || !reason) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 检查权限是否存在
    const permission = await db.permission.findUnique({
      where: { permissionId },
    });

    if (!permission) {
      return NextResponse.json(
        { error: '权限不存在' },
        { status: 404 }
      );
    }

    // 检查用户是否已经拥有该权限
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      );
    }

    // 检查用户角色是否已经拥有该权限
    if (user.role === 'super_admin' || user.role === 'admin') {
      return NextResponse.json(
        { error: '您已经拥有该权限' },
        { status: 400 }
      );
    }

    const allowedRoles = JSON.parse(permission.roles || '[]');
    if (allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { error: '您已经拥有该权限' },
        { status: 400 }
      );
    }

    // 检查是否已经有相同的待处理申请
    const existingRequest = await db.permissionRequest.findFirst({
      where: {
        userId,
        permissionId,
        status: 'pending',
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: '您已经提交过该权限的申请，正在审核中' },
        { status: 400 }
      );
    }

    // 创建新的权限申请
    const newRequest = await db.permissionRequest.create({
      data: {
        userId,
        permissionId,
        reason,
        status: 'pending',
      },
    });

    // 发送通知给管理员
    const permissionName = getPermissionName(permissionId);
    await notificationService.sendPermissionRequestNotification(userId, permissionName);

    return NextResponse.json({
      success: true,
      request: newRequest,
    });
  } catch (error) {
    console.error('提交权限申请失败:', error);
    return NextResponse.json(
      { error: '提交权限申请失败' },
      { status: 500 }
    );
  }
}

// 获取权限名称
function getPermissionName(permissionId: string): string {
  for (const module of permissionModules) {
    for (const permission of module.permissions) {
      if (permission.id === permissionId) {
        return permission.name;
      }
    }
  }
  return permissionId;
}
