import { ArrowRight, Clock, Download, Eye, FileText, MessageSquare } from "lucide-react"

interface File {
  id: number
  title: string
  size: number
  price: number
  download_count: number
  is_hot: boolean
  created_at: string
  updated_at: string
}

interface Post {
  id: number
  title: string
  author_name: string
  tags: string[]
  view_count: number
  created_at: string
  updated_at: string
}

interface FeaturedContentProps {
  files: File[]
  posts: Post[]
}

export function FeaturedContent({ files, posts }: FeaturedContentProps) {
  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // 格式化时间
  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return `${diffInSeconds}秒`
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}分钟`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}小时`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}天`
    return `${Math.floor(diffInSeconds / 604800)}周`
  }

  // 获取热门文件（最多5个）
  const hotFiles = files
    .sort((a, b) => b.download_count - a.download_count)
    .slice(0, 5)

  // 获取最新帖子（最多5个）
  const latestPosts = posts
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  return (
    <section className="py-16 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">精彩内容</h2>
          <p className="text-muted-foreground">探索热门文件，发现精彩讨论</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Hot Files */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-header" />
                <span className="font-semibold text-card-foreground">热门文件</span>
              </div>
              <button className="text-header text-sm font-medium flex items-center gap-1 hover:underline">
                查看更多 <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-border">
              {hotFiles.map((file) => (
                <div key={file.id} className="p-4 hover:bg-muted/50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-card-foreground text-sm truncate">
                          {file.title}
                        </span>
                        {file.is_hot && (
                          <span
                            className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded"
                          >
                            热门
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Download className="w-3 h-3" /> {file.download_count}
                        </span>
                        <span>{formatFileSize(file.size)}</span>
                        <span>{file.price === 0 ? '免费' : `${file.price} 积分`}</span>
                        <span>{formatTimeAgo(file.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Latest Posts */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-header" />
                <span className="font-semibold text-card-foreground">最新帖子</span>
              </div>
              <button className="text-header text-sm font-medium flex items-center gap-1 hover:underline">
                查看更多 <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-border">
              {latestPosts.map((post) => (
                <div key={post.id} className="p-4 hover:bg-muted/50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center shrink-0">
                      <MessageSquare className="w-5 h-5 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-card-foreground text-sm mb-1 truncate">
                        {post.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                        作者: {post.author_name}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" /> {post.view_count}
                        </span>
                        <span className="flex items-center gap-1 text-header">
                          <Clock className="w-3 h-3" /> {formatTimeAgo(post.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
