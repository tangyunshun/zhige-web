import { Clock, Mail, Phone } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer>
      {/* Contact Section */}
      <section className="bg-[#1a1f36] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            {/* Contact Info */}
            <div>
              <h3 className="mb-2 text-2xl font-bold">有疑问？联系我们</h3>
              <p className="mb-6 text-sm text-white/70">
                如果您有任何问题或建议，欢迎通过以下方式与我们联系。我们会在24小时内回复您。
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-white/60">客服热线</p>
                    <p className="font-medium">028-123-4567</p>
                  </div>
                  <Link
                    href="/contact"
                    className="bg-header hover:bg-header/90 ml-auto rounded-full px-4 py-2 text-sm font-medium text-white transition-colors"
                  >
                    在线联系
                  </Link>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-white/60">电子邮箱</p>
                    <p className="font-medium">service@zhige.com</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                    <Clock className="h-5 w-5" />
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
              <h4 className="mb-4 font-semibold">关注我们</h4>
              <div className="flex gap-4 lg:justify-end">
                <div className="text-center">
                  <div className="mb-2 flex h-24 w-24 items-center justify-center rounded-lg bg-white">
                    <div className="bg-muted grid h-20 w-20 grid-cols-5 grid-rows-5 gap-0.5 rounded p-1">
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
                  <div className="mb-2 flex h-24 w-24 items-center justify-center rounded-lg bg-white">
                    <div className="bg-muted grid h-20 w-20 grid-cols-5 grid-rows-5 gap-0.5 rounded p-1">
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
                  <div className="mb-2 flex h-24 w-24 items-center justify-center rounded-lg bg-white">
                    <div className="bg-muted grid h-20 w-20 grid-cols-5 grid-rows-5 gap-0.5 rounded p-1">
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
      <div className="bg-[#12162a] py-4 text-white/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm">© 2026 知阁 ZhiGe. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm">
              <Link
                href="/agreement?type=terms"
                className="transition-colors hover:text-white"
              >
                服务条款
              </Link>
              <Link
                href="/agreement?type=privacy"
                className="transition-colors hover:text-white"
              >
                隐私政策
              </Link>
              <Link href="/help" className="transition-colors hover:text-white">
                帮助中心
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
