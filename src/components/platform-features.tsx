import { Cloud, MessageCircle, Shield, Sparkles } from "lucide-react"

export function PlatformFeatures() {
  const features = [
    {
      icon: Cloud,
      title: "简单高效",
      description: "直观的界面设计，让知识管理变得轻松简单",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      icon: Sparkles,
      title: "知识变现",
      description: "通过积分交易系统，将您的知识转化为价值",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      icon: Shield,
      title: "安全可靠",
      description: "多重安全保障机制，保护您的知识产权和隐私",
      iconBg: "bg-cyan-100",
      iconColor: "text-cyan-600",
    },
    {
      icon: MessageCircle,
      title: "社区互动",
      description: "活跃的知识社区，与志同道合的人交流成长",
      iconBg: "bg-pink-100",
      iconColor: "text-pink-600",
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">平台特色</h2>
          <p className="text-muted-foreground">为什么选择知阁?</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl p-6 text-center border border-border hover:shadow-lg transition-shadow"
            >
              <div
                className={`w-16 h-16 ${feature.iconBg} rounded-2xl flex items-center justify-center mx-auto mb-4`}
              >
                <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
              </div>
              <h3 className="font-semibold text-card-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
