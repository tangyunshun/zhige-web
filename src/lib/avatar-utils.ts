// 系统内置默认头像列表
const DEFAULT_AVATARS = [
  "https://neeko-copilot.bytedance.net/api/text2image?prompt=friendly%20user%20avatar%20illustration%20style&size=128x128",
  "https://neeko-copilot.bytedance.net/api/text2image?prompt=happy%20person%20avatar%20cartoon%20style&size=128x128",
  "https://neeko-copilot.bytedance.net/api/text2image?prompt=professional%20user%20avatar%20minimal%20style&size=128x128",
  "https://neeko-copilot.bytedance.net/api/text2image?prompt=creative%20person%20avatar%20artistic%20style&size=128x128",
  "https://neeko-copilot.bytedance.net/api/text2image?prompt=smart%20user%20avatar%20modern%20style&size=128x128",
];

// 根据用户ID或用户名生成一致的默认头像
export function getDefaultAvatar(
  userId: string | undefined,
  username: string | undefined,
): string {
  if (!userId && !username) {
    return DEFAULT_AVATARS[0];
  }

  // 使用用户ID或用户名生成一个一致的索引
  const identifier = userId || username;
  let hash = 0;
  for (let i = 0; i < identifier!.length; i++) {
    hash = identifier!.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % DEFAULT_AVATARS.length;
  return DEFAULT_AVATARS[index];
}

// 获取用户头像，优先使用自定义头像，否则使用默认头像
export function getUserAvatar(
  avatar: string | undefined,
  userId: string | undefined,
  username: string | undefined,
): string {
  if (avatar && avatar.trim()) {
    return avatar;
  }
  return getDefaultAvatar(userId, username);
}
