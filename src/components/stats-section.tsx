import { Cloud, FileType, Shield, Zap } from "lucide-react"

export function StatsSection() {
  const stats = [
    {
      icon: Cloud,
      value: "10GB+",
      label: "免费存储空间",
    },
    {
      icon: FileType,
      value: "多种",
      label: "文件格式支持",
    },
    {
      icon: Shield,
      value: "安全",
      label: "强效保护机制",
    },
    {
      icon: Zap,
      value: "高效",
      label: "智能审核系统",
    },
  ]

  return (
    <section className="py-12 bg-background border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 bg-header/10 rounded-xl flex items-center justify-center">
                <stat.icon className="w-6 h-6 text-header" />
              </div>
              <div className="text-2xl md:text-3xl font-bold text-foreground mb-1">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
