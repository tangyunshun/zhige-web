import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 获取当前本地时间
 * @returns 本地时间的 Date 对象
 */
export function getLocalTime(): Date {
  return new Date()
}

/**
 * 获取当前本地时间的年、月、日
 * @returns { year, month, day }
 */
export function getLocalDateParts(): { year: number; month: number; day: number } {
  const localTime = getLocalTime()
  return {
    year: localTime.getFullYear(),
    month: localTime.getMonth() + 1,
    day: localTime.getDate(),
  }
}

/**
 * 获取当前本地时间的日期字符串（YYYY-MM-DD）
 * @returns 日期字符串
 */
export function getLocalDateString(): string {
  const { year, month, day } = getLocalDateParts()
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/**
 * 获取当前本地时间的时间字符串（HH:mm:ss）
 * @returns 时间字符串
 */
export function getLocalTimeString(): string {
  const localTime = getLocalTime()
  const hours = localTime.getHours()
  const minutes = localTime.getMinutes()
  const seconds = localTime.getSeconds()
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}