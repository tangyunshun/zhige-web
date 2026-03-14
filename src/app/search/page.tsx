"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Search, FileText, Video, Code, Image, Music, ChevronRight, ArrowLeft } from "lucide-react";
import { getResourcesAction } from "@/actions/market";

interface SearchResult {
  id: number;
  title: string;
  description: string;
  price: number;
  views: number;
  downloads: number;
  authorName: string;
  authorAvatar: string;
  fileType: string;
  createdAt: string;
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 搜索资源
  useEffect(() => {
    if (query) {
      const fetchSearchResults = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await getResourcesAction(query);
          if (response.success) {
            setResults(response.data);
          } else {
            setError(response.message);
          }
        } catch (err) {
          setError('搜索失败，请稍后重试');
          console.error('搜索失败:', err);
        } finally {
          setIsLoading(false);
        }
      };

      fetchSearchResults();
    }
  }, [query]);

  // 获取文件类型图标
  const getFileTypeIcon = (fileType: string) => {
    const lowerType = fileType.toLowerCase();
    if (lowerType.includes('pdf') || lowerType.includes('doc') || lowerType.includes('txt')) {
      return <FileText size={16} className="text-indigo-500" />;
    } else if (lowerType.includes('mp4') || lowerType.includes('avi') || lowerType.includes('mov')) {
      return <Video size={16} className="text-rose-500" />;
    } else if (lowerType.includes('js') || lowerType.includes('ts') || lowerType.includes('html') || lowerType.includes('css')) {
      return <Code size={16} className="text-emerald-500" />;
    } else if (lowerType.includes('jpg') || lowerType.includes('jpeg') || lowerType.includes('png') || lowerType.includes('gif')) {
      return <Image size={16} className="text-amber-500" />;
    } else if (lowerType.includes('mp3') || lowerType.includes('wav') || lowerType.includes('flac')) {
      return <Music size={16} className="text-purple-500" />;
    }
    return <FileText size={16} className="text-slate-400" />;
  };

  // 格式化日期（本地时间）
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm shadow-sm border-b border-slate-100">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.back()}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft size={20} className="text-slate-700" />
            </button>
            <h1 className="text-xl font-bold text-slate-800">知阁</h1>
          </div>
          <div className="flex items-center gap-4 flex-1 max-w-2xl mx-4">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const searchInput = e.target as HTMLFormElement;
                const searchTerm = searchInput.querySelector('input')?.value;
                if (searchTerm) {
                  router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
                }
              }}
              className="relative w-full"
            >
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="搜索资源、用户..." 
                defaultValue={query}
                className="w-full pl-10 pr-4 py-2 rounded-md border border-slate-200 bg-white text-sm text-slate-700 outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </form>
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-indigo-800 mb-2">搜索结果</h2>
          <p className="text-sm text-indigo-600">为 "{query}" 找到 {results.length} 个结果</p>
        </div>

        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {Array(5).fill(0).map((_, index) => (
              <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="h-4 bg-slate-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-3/4 mb-3"></div>
                <div className="flex items-center justify-between">
                  <div className="h-3 bg-slate-200 rounded w-1/4"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/6"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={() => router.push('/')}
              className="px-4 py-2 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
            >
              返回首页
            </button>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-12">
            <Search size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 mb-4">未找到与 "{query}" 相关的结果</p>
            <button 
              onClick={() => router.push('/')}
              className="px-4 py-2 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
            >
              浏览资源
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((result) => (
              <Link 
                key={result.id} 
                href={`/resource/${result.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    {getFileTypeIcon(result.fileType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-indigo-800 mb-1 line-clamp-2">
                      {result.title}
                    </h3>
                    <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                      {result.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <img 
                            src={result.authorAvatar} 
                            alt={result.authorName} 
                            className="h-4 w-4 rounded-full object-cover"
                          />
                          {result.authorName}
                        </span>
                        <span>{formatDate(result.createdAt)}</span>
                        <span className="flex items-center gap-1">
                          👁 {result.views}
                        </span>
                        <span className="flex items-center gap-1">
                          📥 {result.downloads}
                        </span>
                      </div>
                      <span className={`font-bold ${result.price === 0 ? 'text-emerald-600' : 'text-indigo-600'}`}>
                        {result.price === 0 ? '免费' : `${result.price} 积分`}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
