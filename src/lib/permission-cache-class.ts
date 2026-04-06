// 权限缓存工具类
export class PermissionCache {
  private cache: Map<string, { permissions: string[]; timestamp: number }> = new Map();
  private ttl: number = 5 * 60 * 1000; // 5 分钟

  constructor(ttl?: number) {
    if (ttl) {
      this.ttl = ttl;
    }
  }

  set(userId: string, permissions: string[]): void {
    this.cache.set(userId, {
      permissions,
      timestamp: Date.now(),
    });
  }

  get(userId: string): string[] | null {
    const cached = this.cache.get(userId);
    if (!cached) {
      return null;
    }

    if (Date.now() - cached.timestamp > this.ttl) {
      this.cache.delete(userId);
      return null;
    }

    return cached.permissions;
  }

  delete(userId: string): void {
    this.cache.delete(userId);
  }

  clear(): void {
    this.cache.clear();
  }
}

export const permissionCache = new PermissionCache();
