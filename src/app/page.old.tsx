"use client"
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react"
import { HeroSection } from "@/components/hero-section"
import { CoreFeatures } from "@/components/core-features"
import { FeaturedContent } from "@/components/featured-content"
import { StatsSection } from "@/components/stats-section"
import { PlatformFeatures } from "@/components/platform-features"
import { Testimonials } from "@/components/testimonials"
import { supabase } from "@/lib/supabase"

export default function Home() {
  const [currentPage, setCurrentPage] = useState<"home" | "help"> ("home")
  const [files, setFiles] = useState<any[]>([])
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 从 Supabase 读取数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)

        // 从 Supabase 读取文件数据
        const { data: filesData, error: filesError } = await supabase
          .from('files')
          .select('*')
          .order('download_count', { ascending: false })

        if (filesError) {
          throw new Error(`Error fetching files: ${filesError.message}`)
        }

        // 从 Supabase 读取帖子数据
        const { data: postsData, error: postsError } = await supabase
          .from('posts')
          .select('*')
          .order('view_count', { ascending: false })

        if (postsError) {
          throw new Error(`Error fetching posts: ${postsError.message}`)
        }

        // 更新状态
        setFiles(filesData || [])
        setPosts(postsData || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred')
        console.error('Error fetching data:', err)

        // 在发生错误时，使用模拟数据
        const mockFiles = [
          { id: 1, title: 'JavaScript 高级编程指南', size: 10485760, price: 99.99, download_count: 1250, is_hot: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: 2, title: 'React 实战教程', size: 8388608, price: 79.99, download_count: 890, is_hot: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: 3, title: 'TypeScript 入门到精通', size: 6291456, price: 69.99, download_count: 560, is_hot: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: 4, title: 'Node.js 后端开发', size: 9437184, price: 89.99, download_count: 720, is_hot: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: 5, title: 'Next.js 全栈开发', size: 7340032, price: 84.99, download_count: 480, is_hot: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        ]
        
        const mockPosts = [
          { id: 1, title: '如何优化 React 应用性能', author_name: '张三', tags: ['React', '性能优化', '前端'], view_count: 1500, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: 2, title: 'TypeScript 类型系统深度解析', author_name: '李四', tags: ['TypeScript', '类型系统', '前端'], view_count: 1200, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: 3, title: 'Node.js 微服务架构实践', author_name: '王五', tags: ['Node.js', '微服务', '后端'], view_count: 950, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: 4, title: 'Next.js 13 新特性详解', author_name: '赵六', tags: ['Next.js', '前端框架', '全栈'], view_count: 1100, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: 5, title: 'JavaScript 异步编程最佳实践', author_name: '钱七', tags: ['JavaScript', '异步编程', '前端'], view_count: 850, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        ]

        setFiles(mockFiles)
        setPosts(mockPosts)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Page Toggle */}
      <div className="fixed bottom-6 left-6 z-50 bg-card shadow-lg rounded-full p-1 border border-border">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentPage("home")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              currentPage === "home"
                ? "bg-header text-header-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            首页
          </button>
        </div>
      </div>

      <main>
        {loading ? (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-header mx-auto mb-4"></div>
              <p className="text-muted-foreground">加载中...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <p className="text-destructive mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-header text-header-foreground px-4 py-2 rounded-full"
              >
                重试
              </button>
            </div>
          </div>
        ) : (
          <>
            <HeroSection />
            <CoreFeatures />
            <FeaturedContent files={files} posts={posts} />
            <StatsSection />
            <PlatformFeatures />
            <Testimonials />
          </>
        )}
      </main>
    </div>
  )
}
