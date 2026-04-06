// 权限日志工具

export interface PermissionLogEntry {
  userId: string;
  action: string;
  permission: string;
  granted: boolean;
  timestamp: string;
  ip?: string;
  userAgent?: string;
}

const logs: PermissionLogEntry[] = [];

/**
 * 记录权限操作
 */
export function logPermissionAction(entry: Omit<PermissionLogEntry, 'timestamp'>): void {
  logs.push({
    ...entry,
    timestamp: new Date().toISOString(),
  });

  // 只保留最近 1000 条日志
  if (logs.length > 1000) {
    logs.shift();
  }
}

/**
 * 获取权限日志
 */
export function getPermissionLogs(): PermissionLogEntry[] {
  return [...logs];
}

/**
 * 清除权限日志
 */
export function clearPermissionLogs(): void {
  logs.length = 0;
}
