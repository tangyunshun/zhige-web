import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 合并 className 工具函数
 * @param inputs - className 列表
 * @returns 合并后的 className 字符串
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 获取本地日期组件（年、月）
 * @returns { year: number, month: number }
 */
export function getLocalDateParts() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // getMonth() 返回 0-11
  const day = now.getDate();
  return { year, month, day };
}

/**
 * 获取本地日期字符串（YYYY-MM-DD 格式）
 * @returns {string} 本地日期字符串
 */
export function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * 获取本地时间字符串（HH:mm:ss 格式）
 * @returns {string} 本地时间字符串
 */
export function getLocalTimeString() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

/**
 * 获取本地日期时间字符串（YYYY-MM-DD HH:mm:ss 格式）
 * @returns {string} 本地日期时间字符串
 */
export function getLocalDateTimeString() {
  return `${getLocalDateString()} ${getLocalTimeString()}`;
}

/**
 * 获取本地时间
 * @param date - 日期对象或字符串
 * @returns {string} 本地时间字符串
 */
export function getLocalTime(date?: Date | string): string {
  if (!date) {
    return new Date().toLocaleString("zh-CN");
  }

  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("zh-CN");
}
