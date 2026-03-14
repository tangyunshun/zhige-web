import { db } from './db';

interface PermissionLogData {
  action: string;
  userId: string;
  roleId?: string;
  permissionId?: string;
  ipAddress?: string;
  userAgent?: string;
  description?: string;
}

export async function logPermissionAction(data: PermissionLogData) {
  try {
    await db.permissionLog.create({
      data: {
        action: data.action,
        userId: data.userId,
        roleId: data.roleId,
        permissionId: data.permissionId,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        description: data.description,
      },
    });
  } catch (error) {
    console.error('记录权限日志失败:', error);
  }
}

export async function getPermissionLogs(options?: {
  limit?: number;
  offset?: number;
  userId?: string;
  roleId?: string;
  permissionId?: string;
  action?: string;
  startDate?: Date;
  endDate?: Date;
}) {
  const { limit = 100, offset = 0, ...filters } = options || {};

  const where: any = {};

  if (filters.userId) {
    where.userId = filters.userId;
  }

  if (filters.roleId) {
    where.roleId = filters.roleId;
  }

  if (filters.permissionId) {
    where.permissionId = filters.permissionId;
  }

  if (filters.action) {
    where.action = filters.action;
  }

  if (filters.startDate) {
    where.createdAt = {
      ...where.createdAt,
      gte: filters.startDate,
    };
  }

  if (filters.endDate) {
    where.createdAt = {
      ...where.createdAt,
      lte: filters.endDate,
    };
  }

  const [logs, total] = await Promise.all([
    db.permissionLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    db.permissionLog.count({ where }),
  ]);

  return {
    logs,
    total,
    limit,
    offset,
    totalPages: Math.ceil(total / limit),
  };
}
