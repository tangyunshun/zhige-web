export default function AdminDashboard() {
  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800">管理控制台</h1>
      <p className="mt-2 text-slate-600">欢迎使用知阁管理后台</p>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">系统概览</h2>
          <p className="mt-2 text-slate-600">这里将显示系统的关键统计数据</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">快捷操作</h2>
          <p className="mt-2 text-slate-600">常用管理功能的快速入口</p>
        </div>
      </div>
    </div>
  );
}
