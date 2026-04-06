// 权限时间管理工具

export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export interface RecurrenceRule {
  type: RecurrenceType;
  interval?: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  month?: number;
  customPattern?: string;
}

export function createRecurrenceRule(options: {
  type: RecurrenceType;
  interval?: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  month?: number;
  customPattern?: string;
}): RecurrenceRule {
  return {
    type: options.type,
    interval: options.interval || 1,
    daysOfWeek: options.daysOfWeek,
    dayOfMonth: options.dayOfMonth,
    month: options.month,
    customPattern: options.customPattern,
  };
}

export function generateRecurrenceDescription(rule: RecurrenceRule): string {
  const { type, interval = 1 } = rule;
  
  switch (type) {
    case 'daily':
      return interval === 1 ? '每天' : `每${interval}天`;
    case 'weekly':
      return interval === 1 ? '每周' : `每${interval}周`;
    case 'monthly':
      return interval === 1 ? '每月' : `每${interval}月`;
    case 'yearly':
      return interval === 1 ? '每年' : `每${interval}年`;
    case 'custom':
      return rule.customPattern || '自定义';
    default:
      return '未设置';
  }
}

export function stringifyRecurrenceRule(rule: RecurrenceRule): string {
  return JSON.stringify(rule);
}

export function parseRecurrenceRule(str: string): RecurrenceRule {
  try {
    return JSON.parse(str);
  } catch {
    return { type: 'daily' };
  }
}

export function clearRecurrenceRule(): null {
  return null;
}
