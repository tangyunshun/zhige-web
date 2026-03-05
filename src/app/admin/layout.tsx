'use client';

import { ReactNode, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  Landmark,
  Settings,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  LogOut,
} from 'lucide-react';

interface AdminLayoutProps {
  children: ReactNode;
}

// 侧边栏导航数据结构
const adminNavGroups = [
  {
    title: "全站大盘",
    icon: LayoutDashboard,
    path: "/admin",
    children: [] // 无子菜单，直接跳转
  },
  {
    title: "用户与权限",
    icon: Users,
    children: [
      { title: "用户列表", path: "/admin/users/list" },
      { title: "角色管理", path: "/admin/users/roles" },
      { title: "权限配置", path: "/admin/users/permissions" }
    ]
  },
  {
    title: "内容与风控",
    icon: ShieldAlert,
    children: [
      { title: "文件审核", path: "/admin/content/audit" },
      { title: "下架审核", path: "/admin/content/takedown" },
      { title: "帖子管理", path: "/admin/content/posts" },
      { title: "举报与申诉", path: "/admin/content/appeals" },
      { title: "敏感词库", path: "/admin/content/sensitive-words" }
    ]
  },
  {
    title: "财务中心",
    icon: Landmark,
    children: [
      { title: "提现审批", path: "/admin/finance/withdrawals" },
      { title: "全局流水", path: "/admin/finance/ledger" }
    ]
  },
  {
    title: "系统与运营",
    icon: Settings,
    children: [
      { title: "系统全局设置", path: "/admin/system/config" },
      { title: "文件类型管理", path: "/admin/system/file-types" },
      { title: "盲盒与积分规则", path: "/admin/system/points-rule" },
      { title: "协议与帮助维护", path: "/admin/system/agreements" }
    ]
  }
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<number[]>([]);
  const pathname = usePathname();

  // 检查当前路径是否匹配某个菜单项
  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(path + '/');
  };

  // 检查某个分组是否有激活的子菜单
  const hasActiveChild = (groupIndex: number) => {
    const group = adminNavGroups[groupIndex];
    return group.children.some(child => isActive(child.path));
  };

  // 切换分组展开/收起
  const toggleGroup = (groupIndex: number) => {
    setExpandedGroups(prev => {
      if (prev.includes(groupIndex)) {
        return prev.filter(index => index !== groupIndex);
      } else {
        return [...prev, groupIndex];
      }
    });
  };

  // 初始化时自动展开包含激活路由的分组
  useEffect(() => {
    const activeGroups = adminNavGroups
      .map((group, index) => (hasActiveChild(index) ? index : -1))
      .filter(index => index !== -1);
    
    if (activeGroups.length > 0) {
      setExpandedGroups(activeGroups);
    }
  }, [pathname]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <button
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link href="/admin" className="text-lg font-bold text-indigo-800">
              知阁管理后台
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <button className="rounded-lg p-2 hover:bg-slate-100" aria-label="Logout">
              <LogOut size={18} className="text-slate-600" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* 侧边导航 */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-white border-r border-slate-200 shadow-lg transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
            isMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-full overflow-y-auto py-6">
            <nav className="space-y-1 px-3">
              {adminNavGroups.map((group, groupIndex) => {
                const Icon = group.icon;
                const isGroupExpanded = expandedGroups.includes(groupIndex);
                const isGroupActive = isActive(group.path) || hasActiveChild(groupIndex);

                return (
                  <div key={groupIndex} className="space-y-1">
                    {/* 父菜单 */}
                    {group.path ? (
                      // 有直接路径的父菜单
                      <div className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors">
                        <Link 
                          href={group.path} 
                          className={`flex items-center gap-3 flex-1 ${
                            isGroupActive
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Icon size={16} />
                          <span>{group.title}</span>
                        </Link>
                        {group.children.length > 0 && (
                          <button
                            onClick={() => toggleGroup(groupIndex)}
                            className="p-1"
                            aria-label={isGroupExpanded ? 'Collapse' : 'Expand'}
                          >
                            {isGroupExpanded ? (
                              <ChevronDown size={14} />
                            ) : (
                              <ChevronRight size={14} />
                            )}
                          </button>
                        )}
                      </div>
                    ) : (
                      // 无直接路径的父菜单
                      <button
                        onClick={() => toggleGroup(groupIndex)}
                        className={`flex items-center justify-between w-full rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          isGroupActive
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon size={16} />
                          <span>{group.title}</span>
                        </div>
                        <span className="p-1 cursor-pointer" aria-label={isGroupExpanded ? 'Collapse' : 'Expand'}>
                          {isGroupExpanded ? (
                            <ChevronDown size={14} />
                          ) : (
                            <ChevronRight size={14} />
                          )}
                        </span>
                      </button>
                    )}

                    {/* 子菜单 */}
                    {group.children.length > 0 && isGroupExpanded && (
                      <div className="pl-8 space-y-1">
                        {group.children.map((child, childIndex) => (
                          <Link
                            key={childIndex}
                            href={child.path}
                            className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                              isActive(child.path)
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {child.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* 主内容 */}
        <main className="flex-1 md:ml-64 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}