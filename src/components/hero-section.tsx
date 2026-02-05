import Link from 'next/link'

export function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-header via-header-secondary to-header-accent relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            知阁 ZhiGe
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10">
            集个人/组织数字文件管理、有偿知识分享、垂直兴趣讨论于一体的综合性平台
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="bg-white text-header hover:bg-white/90 rounded-full px-8 py-3 font-medium transition-colors"
            >
              上传文件
            </Link>
            <Link
              href="/auth/login"
              className="border border-white text-white hover:bg-white/10 rounded-full px-8 py-3 font-medium bg-transparent transition-colors"
            >
              进入社区
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
