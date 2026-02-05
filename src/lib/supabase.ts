import { createClient, SupabaseClient } from '@supabase/supabase-js'

// 1. 读取环境变量 (去掉感叹号，因为我们需要允许它们为空，以便进入 mock 逻辑)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// 2. 声明一个变量来存储客户端
let client: SupabaseClient | any;

// 3. 判断逻辑：如果有 Key 就创建真实例，否则创建模拟实例
if (supabaseUrl && supabaseAnonKey) {
  // --- 真实环境 ---
  client = createClient(supabaseUrl, supabaseAnonKey)
} else {
  // --- 开发环境/模拟数据 ---
  console.warn('⚠️ 未检测到 Supabase 配置，正在使用模拟数据 (Mock Data)')
  
  // 模拟文件数据
  const mockFiles = [
    { id: 1, title: 'JavaScript 高级编程指南', size: 10485760, price: 99.99, download_count: 1250, is_hot: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 2, title: 'React 实战教程', size: 8388608, price: 79.99, download_count: 890, is_hot: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 3, title: 'TypeScript 入门到精通', size: 6291456, price: 69.99, download_count: 560, is_hot: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 4, title: 'Node.js 后端开发', size: 9437184, price: 89.99, download_count: 720, is_hot: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 5, title: 'Next.js 全栈开发', size: 7340032, price: 84.99, download_count: 480, is_hot: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ]
  
  // 模拟帖子数据
  const mockPosts = [
    { id: 1, title: '如何优化 React 应用性能', author_name: '张三', tags: ['React', '性能优化', '前端'], view_count: 1500, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 2, title: 'TypeScript 类型系统深度解析', author_name: '李四', tags: ['TypeScript', '类型系统', '前端'], view_count: 1200, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 3, title: 'Node.js 微服务架构实践', author_name: '王五', tags: ['Node.js', '微服务', '后端'], view_count: 950, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 4, title: 'Next.js 13 新特性详解', author_name: '赵六', tags: ['Next.js', '前端框架', '全栈'], view_count: 1100, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 5, title: 'JavaScript 异步编程最佳实践', author_name: '钱七', tags: ['JavaScript', '异步编程', '前端'], view_count: 850, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ]
  
  // 构建模拟对象
  // 使用 'as any' 是为了绕过 TS 类型检查，因为手动模拟完整的 SupabaseClient 太复杂了
  client = {
    from: (table: string) => {
      return {
        select: () => {
          return {
            order: (column: string, options: { ascending: boolean }) => {
              // 模拟 Files 表排序
              if (table === 'files') {
                const sortedFiles = [...mockFiles].sort((a: any, b: any) => {
                  return options.ascending ? a[column] - b[column] : b[column] - a[column]
                })
                return Promise.resolve({ data: sortedFiles, error: null }) // 注意：Supabase 返回的是 Promise
              } 
              // 模拟 Posts 表排序
              else if (table === 'posts') {
                const sortedPosts = [...mockPosts].sort((a: any, b: any) => {
                  return options.ascending ? a[column] - b[column] : b[column] - a[column]
                })
                return Promise.resolve({ data: sortedPosts, error: null })
              }
              return Promise.resolve({ data: [], error: null })
            }
          }
        }
      }
    }
  } as any
}

// 4. 统一导出
export const supabase = client