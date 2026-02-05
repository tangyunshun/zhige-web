import { ArrowRight, FileText, MessageSquare, Share2 } from "lucide-react"

export function CoreFeatures() {
  const features = [
    {
      icon: FileText,
      title: "文件管理",
      description: "支持多种文件格式的上传、存储、预览和分享，提供安全可靠的知识资产管理",
      link: "了解更多",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      icon: Share2,
      title: "知识分享",
      description: "将您的知识资源转化为价值，通过积分交易系统实现知识变现",
      link: "了解更多",
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
    },
    {
      icon: MessageSquare,
      title: "社区互动",
      description: "垂直兴趣讨论社区，与志同道合的人交流分享，获取更多知识见解",
      link: "进入社区",
      iconBg: "bg-pink-100",
      iconColor: "text-pink-600",
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">核心功能</h2>
          <p className="text-muted-foreground text-lg">提供全方位的知识管理与分享体验</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl p-6 border border-border hover:shadow-lg transition-shadow"
            >
              <div
                className={`w-14 h-14 ${feature.iconBg} rounded-xl flex items-center justify-center mb-5`}
              >
                <feature.icon className={`w-7 h-7 ${feature.iconColor}`} />
              </div>
              <h3 className="text-xl font-semibold text-card-foreground mb-3">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                {feature.description}
              </p>
              <button className="text-header font-medium text-sm flex items-center gap-1 hover:gap-2 transition-all">
                {feature.link} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
