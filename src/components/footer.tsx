import { Clock, Mail, Phone } from "lucide-react"
import Link from 'next/link'

export function Footer() {
  return (
    <footer>
      {/* Contact Section */}
      <section className="bg-[#1a1f36] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div>
              <h3 className="text-2xl font-bold mb-2">有疑问？联系我们</h3>
              <p className="text-white/70 mb-6 text-sm">
                如果您有任何问题或建议，欢迎通过以下方式与我们联系。我们会在24小时内回复您。
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-white/60">客服热线</p>
                    <p className="font-medium">028-123-4567</p>
                  </div>
                  <Link
                    href="/contact"
                    className="ml-auto bg-header hover:bg-header/90 text-white rounded-full px-4 py-2 text-sm font-medium transition-colors"
                  >
                    在线联系
                  </Link>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-white/60">电子邮箱</p>
                    <p className="font-medium">service@zhige.com</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-white/60">工作时间</p>
                    <p className="font-medium">周一至周五 9:00-21:00</p>
                  </div>
                </div>
              </div>
            </div>

            {/* QR Codes */}
            <div className="lg:text-right">
              <h4 className="font-semibold mb-4">关注我们</h4>
              <div className="flex gap-4 lg:justify-end">
                <div className="text-center">
                  <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center mb-2">
                    <div className="w-20 h-20 bg-muted rounded grid grid-cols-5 grid-rows-5 gap-0.5 p-1">
                      {[...Array(25)].map((_, i) => (
                        <div
                          key={i}
                          className={`${Math.random() > 0.5 ? "bg-foreground" : "bg-white"}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-white/70">微信公众号</p>
                </div>
                <div className="text-center">
                  <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center mb-2">
                    <div className="w-20 h-20 bg-muted rounded grid grid-cols-5 grid-rows-5 gap-0.5 p-1">
                      {[...Array(25)].map((_, i) => (
                        <div
                          key={i}
                          className={`${Math.random() > 0.5 ? "bg-foreground" : "bg-white"}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-white/70">微信小程序</p>
                </div>
                <div className="text-center">
                  <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center mb-2">
                    <div className="w-20 h-20 bg-muted rounded grid grid-cols-5 grid-rows-5 gap-0.5 p-1">
                      {[...Array(25)].map((_, i) => (
                        <div
                          key={i}
                          className={`${Math.random() > 0.5 ? "bg-foreground" : "bg-white"}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-white/70">新浪微博</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Footer */}
      <div className="bg-[#12162a] text-white/60 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm">© 2026 知阁 ZhiGe. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">
                服务条款
              </a>
              <a href="#" className="hover:text-white transition-colors">
                隐私政策
              </a>
              <a href="#" className="hover:text-white transition-colors">
                帮助中心
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
