// 用户头像工具函数

/**
 * 获取用户头像 URL
 * @param user - 用户对象
 * @param size - 头像尺寸
 * @returns 头像 URL
 */
export function getUserAvatar(user: any, size: number = 40): string {
  if (user?.avatar) {
    return user.avatar;
  }
  
  // 使用默认头像服务
  const email = user?.email || '';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || email)}&size=${size}&background=random`;
}

/**
 * 获取头像占位符
 * @param name - 用户名
 * @returns 占位符 URL
 */
export function getAvatarPlaceholder(name?: string): string {
  if (!name) {
    return 'https://ui-avatars.com/api/?name=User&size=40&background=random';
  }
  
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&size=40&background=random`;
}
