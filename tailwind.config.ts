import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  safelist: [
    // 角色渐变色
    'bg-gradient-to-r',
    'from-red-500', 'to-pink-600',
    'from-orange-500', 'to-red-600',
    'from-yellow-500', 'to-orange-600',
    'from-purple-500', 'to-indigo-600',
    'from-blue-500', 'to-cyan-600',
    'from-green-500', 'to-emerald-600',
    'from-slate-500', 'to-gray-600',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'Arial', 'Helvetica', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      // 统一配色系统 (只定义，不强制替换，安全！)
      colors: {
        // 主色：智阁蓝 (对应 Indigo-600)
        primary: {
          DEFAULT: '#4F46E5',
          50: '#EEF2FF',
          100: '#E0E7FF',
          600: '#4F46E5',
          foreground: '#FFFFFF',
        },
        // 辅助色：紫罗兰 (对应 Violet-500)
        secondary: {
          DEFAULT: '#8B5CF6',
          foreground: '#FFFFFF',
        },
        // 中性色：高级灰 (对应 Slate)
        slate: {
          50: '#F8FAFC', // 页面大背景
          100: '#F1F5F9',
          200: '#E2E8F0', // 边框线
          800: '#1E293B', // 主标题
        },
        // 语义化颜色
        destructive: {
          DEFAULT: '#EF4444',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: '#8B5CF6',
          foreground: '#FFFFFF',
        },
        background: {
          DEFAULT: '#F8FAFC',
        },
        foreground: {
          DEFAULT: '#1E293B',
        },
        input: {
          DEFAULT: '#E2E8F0',
        },
        ring: {
          DEFAULT: '#4F46E5',
        },
      },
      // 统一动画 (保留您喜欢的淡入效果)
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'zoom-in': 'zoomIn 0.3s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'blob': 'blob 7s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        zoomIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        }
      }
    },
  },
  plugins: [],
};
export default config;