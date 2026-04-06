// 权限日志工具

export interface PermissionLog {
  userId: string;
  action: string;
  permission: string;
  resource?: string;
  granted: boolean;
  timestamp: string;
  ip?: string;
  userAgent?: string;
  description?: string;
}

const LOG_STORAGE_KEY = "permission_logs";

/**
 * 记录权限检查日志
 */
export function logPermissionCheck(log: PermissionLog): void {
  try {
    const logs = getPermissionLogs();
    logs.unshift({
      ...log,
      timestamp: new Date().toISOString(),
    });

    // 只保留最近 100 条日志
    const trimmedLogs = logs.slice(0, 100);
    localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(trimmedLogs));
  } catch (error) {
    console.error("Failed to log permission check:", error);
  }
}

/**
 * 记录权限操作
 */
export function logPermissionAction(
  entry: Omit<PermissionLog, "timestamp">,
): void {
  logPermissionCheck({
    ...entry,
    timestamp: new Date().toISOString(),
  });
}

/**
 * 获取权限日志
 */
export function getPermissionLogs(): PermissionLog[] {
  try {
    const logsStr = localStorage.getItem(LOG_STORAGE_KEY);
    if (!logsStr) {
      return [];
    }
    return JSON.parse(logsStr);
  } catch (error) {
    console.error("Failed to get permission logs:", error);
    return [];
  }
}

/**
 * 清除权限日志
 */
export function clearPermissionLogs(): void {
  localStorage.removeItem(LOG_STORAGE_KEY);
}

/**
 * 查询权限日志
 */
export function queryPermissionLogs(filter: {
  userId?: string;
  permission?: string;
  granted?: boolean;
  startTime?: string;
  endTime?: string;
}): PermissionLog[] {
  const logs = getPermissionLogs();

  return logs.filter((log) => {
    if (filter.userId && log.userId !== filter.userId) return false;
    if (filter.permission && log.permission !== filter.permission) return false;
    if (filter.granted !== undefined && log.granted !== filter.granted)
      return false;
    if (filter.startTime && log.timestamp < filter.startTime) return false;
    if (filter.endTime && log.timestamp > filter.endTime) return false;
    return true;
  });
}
