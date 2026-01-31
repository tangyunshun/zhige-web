import Image from 'next/image'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-gray-100">
      <div className="container mx-auto px-4 py-16 text-center">
        {/* Logo */}
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto bg-gradient-tech rounded-full flex items-center justify-center shadow-glow-lg mb-6">
            <span className="text-3xl font-bold text-white">知阁</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            <span className="text-gradient">知阁 (ZhiGe)</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            全栈项目演示，使用 Next.js 15 + Tailwind + Shadcn UI
          </p>
        </div>

        {/* Hero Section */}
        <div className="mb-16">
          <Image
            src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20tech%20blue%20abstract%20background%20with%20geometric%20shapes&image_size=landscape_16_9"
            alt="Tech Background"
            width={1200}
            height={600}
            className="w-full max-w-4xl mx-auto rounded-xl shadow-lg mb-8"
          />
        </div>

        {/* CTA Button */}
        <div className="mb-16">
          <button 
            className="px-8 py-4 bg-gradient-tech text-white font-bold rounded-full shadow-glow hover:shadow-glow-lg transition-all duration-300 transform hover:scale-105"
          >
            渐变发光效果演示按钮
          </button>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-glow transition-all duration-300">
            <div className="w-12 h-12 bg-tech-blue-900 rounded-full flex items-center justify-center mb-4 shadow-glow">
              <span className="text-tech-blue-400 text-xl">⚡</span>
            </div>
            <h3 className="text-xl font-bold mb-2 text-tech-blue-400">快速开发</h3>
            <p className="text-gray-400">使用 Next.js 15 和 Shadcn UI 加速开发进程</p>
          </div>
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-glow transition-all duration-300">
            <div className="w-12 h-12 bg-tech-blue-900 rounded-full flex items-center justify-center mb-4 shadow-glow">
              <span className="text-tech-blue-400 text-xl">🎨</span>
            </div>
            <h3 className="text-xl font-bold mb-2 text-tech-blue-400">现代 UI</h3>
            <p className="text-gray-400">Tailwind CSS 实现的响应式设计和深色模式</p>
          </div>
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-glow transition-all duration-300">
            <div className="w-12 h-12 bg-tech-blue-900 rounded-full flex items-center justify-center mb-4 shadow-glow">
              <span className="text-tech-blue-400 text-xl">💾</span>
            </div>
            <h3 className="text-xl font-bold mb-2 text-tech-blue-400">数据库集成</h3>
            <p className="text-gray-400">Prisma 连接到 Supabase 数据库</p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-24 text-gray-500 text-sm">
          <p>© 2026 知阁 (ZhiGe). 保留所有权利。</p>
        </footer>
      </div>
    </div>
  )
}