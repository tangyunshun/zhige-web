import { Star } from "lucide-react"

export function Testimonials() {
  const reviews = [
    {
      rating: 4,
      content:
        "这个平台真的很有用，文件管理功能非常强大，社区讨论也很活跃。我在这里学到了很多知识和经验分享。",
      avatar: "张",
      avatarBg: "bg-blue-500",
      name: "张小明",
      role: "软件工程师",
    },
    {
      rating: 5,
      content:
        "作为学生，这个平台让我能够与更多的同领域爱好者交流分享知识资源，刷新也很活跃。",
      avatar: "李",
      avatarBg: "bg-pink-500",
      name: "李芳芳",
      role: "大学生",
    },
    {
      rating: 5,
      content:
        "知阁让我的知识经验得到了分享，大家都能从中学习，也能让他们更好地理解我分享的内容和想法。",
      avatar: "王",
      avatarBg: "bg-amber-500",
      name: "王大伟",
      role: "自由职业者",
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">用户评价</h2>
          <p className="text-muted-foreground">来自真实用户的使用反馈</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl p-6 border border-border hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < review.rating ? "fill-amber-400 text-amber-400" : "text-muted"
                    }`}
                  />
                ))}
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                "{review.content}"
              </p>
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 ${review.avatarBg} rounded-full flex items-center justify-center`}
                >
                  <span className="text-white font-medium">{review.avatar}</span>
                </div>
                <div>
                  <p className="font-medium text-card-foreground text-sm">{review.name}</p>
                  <p className="text-xs text-muted-foreground">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
