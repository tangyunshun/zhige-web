// 权限时间管理工具函数

// 周期性规则类型
export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RecurrenceRule {
  type: RecurrenceType;
  interval: number; // 间隔（如：每2天、每3周）
  daysOfWeek?: number[]; // 每周的哪几天（0-6，0是周日）
  daysOfMonth?: number[]; // 每月的哪几天（1-31）
  monthsOfYear?: number[]; // 每年的哪几个月（1-12）
  endDate?: Date; // 结束日期
  maxOccurrences?: number; // 最大重复次数
}

// 解析周期性规则字符串
export function parseRecurrenceRule(ruleString: string): RecurrenceRule | null {
  try {
    return JSON.parse(ruleString) as RecurrenceRule;
  } catch {
    return null;
  }
}

// 将周期性规则转换为字符串
export function stringifyRecurrenceRule(rule: RecurrenceRule): string {
  return JSON.stringify(rule);
}

// 检查权限是否在生效期内
export function isPermissionEffective(
  effectiveAt: Date | null,
  expiresAt: Date | null,
  now: Date = new Date()
): boolean {
  // 如果设置了生效时间，检查是否已到生效时间
  if (effectiveAt && now < effectiveAt) {
    return false;
  }

  // 如果设置了过期时间，检查是否已过期
  if (expiresAt && now > expiresAt) {
    return false;
  }

  return true;
}

// 检查周期性权限在指定日期是否有效
export function isRecurringPermissionEffective(
  rule: RecurrenceRule,
  date: Date = new Date()
): boolean {
  const dayOfWeek = date.getDay();
  const dayOfMonth = date.getDate();
  const monthOfYear = date.getMonth() + 1;

  // 检查是否在结束日期之前
  if (rule.endDate && date > rule.endDate) {
    return false;
  }

  switch (rule.type) {
    case 'daily':
      // 每日：检查间隔
      return true;

    case 'weekly':
      // 每周：检查是否是指定的星期几
      if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
        return rule.daysOfWeek.includes(dayOfWeek);
      }
      return true;

    case 'monthly':
      // 每月：检查是否是指定的日期
      if (rule.daysOfMonth && rule.daysOfMonth.length > 0) {
        return rule.daysOfMonth.includes(dayOfMonth);
      }
      return true;

    case 'yearly':
      // 每年：检查是否是指定的月份和日期
      if (rule.monthsOfYear && rule.monthsOfYear.length > 0) {
        if (!rule.monthsOfYear.includes(monthOfYear)) {
          return false;
        }
      }
      if (rule.daysOfMonth && rule.daysOfMonth.length > 0) {
        return rule.daysOfMonth.includes(dayOfMonth);
      }
      return true;

    default:
      return false;
  }
}

// 获取下一次生效时间
export function getNextEffectiveDate(
  rule: RecurrenceRule,
  fromDate: Date = new Date()
): Date | null {
  const nextDate = new Date(fromDate);
  nextDate.setDate(nextDate.getDate() + 1);

  // 最多查找365天
  for (let i = 0; i < 365; i++) {
    if (isRecurringPermissionEffective(rule, nextDate)) {
      return nextDate;
    }
    nextDate.setDate(nextDate.getDate() + 1);
  }

  return null;
}

// 生成周期性规则描述文本
export function generateRecurrenceDescription(rule: RecurrenceRule): string {
  const { type, interval, daysOfWeek, daysOfMonth, monthsOfYear } = rule;

  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

  let description = '';

  switch (type) {
    case 'daily':
      description = interval > 1 ? `每${interval}天` : '每天';
      break;

    case 'weekly':
      description = interval > 1 ? `每${interval}周` : '每周';
      if (daysOfWeek && daysOfWeek.length > 0) {
        const days = daysOfWeek.map(d => weekDays[d]).join('、');
        description += `的${days}`;
      }
      break;

    case 'monthly':
      description = interval > 1 ? `每${interval}个月` : '每月';
      if (daysOfMonth && daysOfMonth.length > 0) {
        const days = daysOfMonth.join('、');
        description += `${days}日`;
      }
      break;

    case 'yearly':
      description = interval > 1 ? `每${interval}年` : '每年';
      if (monthsOfYear && monthsOfYear.length > 0) {
        const months = monthsOfYear.map(m => monthNames[m - 1]).join('、');
        description += `的${months}`;
        if (daysOfMonth && daysOfMonth.length > 0) {
          const days = daysOfMonth.join('、');
          description += `${days}日`;
        }
      }
      break;
  }

  if (rule.endDate) {
    description += `，截止到${rule.endDate.toLocaleDateString()}`;
  }

  return description;
}

// 创建周期性规则
export function createRecurrenceRule(options: {
  type: RecurrenceType;
  interval?: number;
  daysOfWeek?: number[];
  daysOfMonth?: number[];
  monthsOfYear?: number[];
  endDate?: Date;
  maxOccurrences?: number;
}): RecurrenceRule {
  return {
    type: options.type,
    interval: options.interval || 1,
    daysOfWeek: options.daysOfWeek,
    daysOfMonth: options.daysOfMonth,
    monthsOfYear: options.monthsOfYear,
    endDate: options.endDate,
    maxOccurrences: options.maxOccurrences,
  };
}

// 计算权限剩余时间
export function getPermissionTimeRemaining(
  expiresAt: Date | null,
  now: Date = new Date()
): { days: number; hours: number; minutes: number; isExpired: boolean } | null {
  if (!expiresAt) {
    return null; // 永久权限
  }

  const diff = expiresAt.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, isExpired: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return { days, hours, minutes, isExpired: false };
}

// 格式化剩余时间
export function formatTimeRemaining(
  remaining: { days: number; hours: number; minutes: number; isExpired: boolean } | null
): string {
  if (!remaining) {
    return '永久有效';
  }

  if (remaining.isExpired) {
    return '已过期';
  }

  if (remaining.days > 0) {
    return `${remaining.days}天${remaining.hours}小时`;
  } else if (remaining.hours > 0) {
    return `${remaining.hours}小时${remaining.minutes}分钟`;
  } else {
    return `${remaining.minutes}分钟`;
  }
}

// 检查权限是否即将过期（默认7天内）
export function isPermissionExpiringSoon(
  expiresAt: Date | null,
  daysThreshold: number = 7,
  now: Date = new Date()
): boolean {
  if (!expiresAt) {
    return false; // 永久权限不会过期
  }

  const diff = expiresAt.getTime() - now.getTime();
  const daysRemaining = diff / (1000 * 60 * 60 * 24);

  return daysRemaining > 0 && daysRemaining <= daysThreshold;
}

// 获取权限状态
export type PermissionTimeStatus = 'active' | 'pending' | 'expired' | 'expiring_soon';

export function getPermissionTimeStatus(
  effectiveAt: Date | null,
  expiresAt: Date | null,
  isActive: boolean,
  now: Date = new Date()
): PermissionTimeStatus {
  if (!isActive) {
    return 'expired';
  }

  if (effectiveAt && now < effectiveAt) {
    return 'pending';
  }

  if (expiresAt) {
    if (now > expiresAt) {
      return 'expired';
    }
    if (isPermissionExpiringSoon(expiresAt, 7, now)) {
      return 'expiring_soon';
    }
  }

  return 'active';
}

// 权限时间状态配置
export const PERMISSION_TIME_STATUS_CONFIG: Record<
  PermissionTimeStatus,
  { label: string; color: string; bgColor: string }
> = {
  active: {
    label: '生效中',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
  },
  pending: {
    label: '待生效',
    color: 'text-blue-700',
    bgColor: 'bg-blue-100',
  },
  expired: {
    label: '已过期',
    color: 'text-red-700',
    bgColor: 'bg-red-100',
  },
  expiring_soon: {
    label: '即将过期',
    color: 'text-amber-700',
    bgColor: 'bg-amber-100',
  },
};
