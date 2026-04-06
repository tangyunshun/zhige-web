// 角色工具函数
import { User } from './auth';

/**
 * 获取角色标签
 */
export function getRoleLabel(role?: string): string {
  const labels: Record<string, string> = {
    super_admin: '超级管理员',
    admin: '管理员',
    creator: '创作者',
    user: '用户',
    vip: 'VIP 会员',
  };
  return labels[role || 'user'] || '用户';
}

/**
 * 获取角色图标
 */
export function getRoleIcon(role?: string): string {
  const icons: Record<string, string> = {
    super_admin: 'Crown',
    admin: 'Shield',
    creator: 'PenTool',
    user: 'User',
    vip: 'Award',
  };
  return icons[role || 'user'] || 'User';
}

/**
 * 获取用户的头像
 */
export function getUserAvatar(user: User | null, size: number = 40): string {
  if (!user) {
    return `https://ui-avatars.com/api/?name=User&size=${size}&background=random`;
  }
  
  if (user.avatar) {
    return user.avatar;
  }
  
  const name = user.name || user.email || 'User';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=${size}&background=random`;
}

/**
 * 获取本地时间字符串
 */
export function getLocalTime(date?: Date | string): string {
  if (!date) {
    return new Date().toLocaleString('zh-CN');
  }
  
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('zh-CN');
}
