import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { permissionModules } from '@/config/permission-modules';

// 获取权限申请列表
export async function GET(request: NextRequest) {
  try {
    // 从请求中获取用户信息（管理员）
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

    // 检查用户是否为管理员
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
      return NextResponse.json(
        { error: '权限不足' },
        { status: 403 }
      );
    }

    // 获取所有权限申请记录，包含用户信息
    const requests = await db.permissionRequest.findMany({
      include: {
        user: {
          select: { username: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 为每个申请添加权限名称和用户信息
    const requestsWithDetails = requests.map(request => {
      const permissionName = getPermissionName(request.permissionId);
      return {
        id: request.id,
        userId: request.userId,
        userName: request.user?.username || '未知用户',
        userRole: request.user?.role || '未知角色',
        permissionId: request.permissionId,
        permissionName,
        reason: request.reason,
        status: request.status,
        createdAt: request.createdAt,
        reviewedAt: request.reviewedAt,
        reviewerId: request.reviewerId,
        reviewNote: request.reviewNote,
      };
    });

    return NextResponse.json({
      requests: requestsWithDetails,
    });
  } catch (error) {
    console.error('获取权限申请列表失败:', error);
    return NextResponse.json(
      { error: '获取权限申请列表失败' },
      { status: 500 }
    );
  }
}
