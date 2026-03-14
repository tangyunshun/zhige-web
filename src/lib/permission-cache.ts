// 权限缓存服务
// 使用内存缓存来存储权限检查结果，减少数据库查询次数

interface PermissionCacheItem {
  hasPermission: boolean;
  timestamp: number;
}

interface UserPermissionsCache {
  [userId: string]: {
    [permissionId: string]: PermissionCacheItem;
  };
}

class PermissionCache {
  private cache: UserPermissionsCache = {};
  private readonly TTL = 5 * 60 * 1000; // 5分钟过期时间

  /**
   * 获取缓存的权限检查结果
   * @param userId 用户ID
   * @param permissionId 权限ID
   * @returns 权限检查结果，如果缓存不存在或已过期则返回undefined
   */
  get(userId: string, permissionId: string): boolean | undefined {
    const userCache = this.cache[userId];
    if (!userCache) {
      return undefined;
    }

    const cacheItem = userCache[permissionId];
    if (!cacheItem) {
      return undefined;
    }

    // 检查缓存是否过期
    if (Date.now() - cacheItem.timestamp > this.TTL) {
      delete userCache[permissionId];
      return undefined;
    }

    return cacheItem.hasPermission;
  }

  /**
   * 设置权限检查结果到缓存
   * @param userId 用户ID
   * @param permissionId 权限ID
   * @param hasPermission 权限检查结果
   */
  set(userId: string, permissionId: string, hasPermission: boolean): void {
    if (!this.cache[userId]) {
      this.cache[userId] = {};
    }

    this.cache[userId][permissionId] = {
      hasPermission,
      timestamp: Date.now(),
    };
  }

  /**
   * 清除指定用户的所有权限缓存
   * @param userId 用户ID
   */
  clearUserCache(userId: string): void {
    delete this.cache[userId];
  }

  /**
   * 清除所有权限缓存
   */
  clearAllCache(): void {
    this.cache = {};
  }

  /**
   * 清除指定权限的所有用户缓存
   * @param permissionId 权限ID
   */
  clearPermissionCache(permissionId: string): void {
    Object.keys(this.cache).forEach((userId) => {
      delete this.cache[userId][permissionId];
    });
  }

  /**
   * 清除指定角色的所有用户缓存
   * @param roleId 角色ID
   */
  clearRoleCache(roleId: string): void {
    // 当角色权限变更时，清除所有用户的缓存
    this.clearAllCache();
  }

  /**
   * 获取缓存大小
   */
  getCacheSize(): number {
    return Object.keys(this.cache).reduce((total, userId) => {
      return total + Object.keys(this.cache[userId]).length;
    }, 0);
  }
}

// 导出单例实例
export const permissionCache = new PermissionCache();
