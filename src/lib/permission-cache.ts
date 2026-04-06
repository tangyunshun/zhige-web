// 权限缓存工具
import { PERMISSIONS } from "@/config/permissions";

interface PermissionCacheData {
  permissions: string[];
  timestamp: number;
  userId: string;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 分钟
const cacheKey = "permission_cache";

/**
 * 获取缓存的权限
 */
export function getCachedPermissions(): string[] | null {
  try {
    const cached = localStorage.getItem(cacheKey);
    if (!cached) {
      return null;
    }

    const cache: PermissionCacheData = JSON.parse(cached);
    const now = Date.now();

    // 检查缓存是否过期
    if (now - cache.timestamp > CACHE_DURATION) {
      localStorage.removeItem(cacheKey);
      return null;
    }

    return cache.permissions;
  } catch (error) {
    console.error("Failed to get cached permissions:", error);
    return null;
  }
}

/**
 * 缓存权限
 */
export function cachePermissions(permissions: string[], userId: string): void {
  try {
    const cache: PermissionCacheData = {
      permissions,
      timestamp: Date.now(),
      userId,
    };
    localStorage.setItem(cacheKey, JSON.stringify(cache));
  } catch (error) {
    console.error("Failed to cache permissions:", error);
  }
}

/**
 * 清除权限缓存
 */
export function clearPermissionCache(): void {
  localStorage.removeItem(cacheKey);
}

/**
 * 检查权限是否在缓存中
 */
export function hasCachedPermission(permission: string): boolean {
  const permissions = getCachedPermissions();
  return permissions?.includes(permission) || false;
}

/**
 * 权限缓存类
 */
export class PermissionCache {
  private cache: Map<string, { permissions: string[]; timestamp: number }> =
    new Map();
  private ttl: number = 5 * 60 * 1000; // 5 分钟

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

  clearPermissionCache(): void {
    this.cache.clear();
  }
}

export const permissionCache = new PermissionCache();
