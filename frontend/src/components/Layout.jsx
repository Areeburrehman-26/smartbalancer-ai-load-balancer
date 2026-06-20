import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useSocket from '../hooks/useSocket';

export default function Layout({ children }) {
  const location = useLocation();
  const { metrics, isConnected } = useSocket();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: 'dashboard' },
    { name: 'Traffic Flow', path: '/traffic-flow', icon: 'router' },
    { name: 'Simulations', path: '/simulations', icon: 'analytics' },
    { name: 'Comparison', path: '/comparison', icon: 'balance' },
    { name: 'System Logs', path: '/system-logs', icon: 'receipt_long' },
    { name: 'AI Insights', path: '/ai-insights', icon: 'psychology' },
    { name: 'Instructions', path: '/instructions', icon: 'menu_book' },
  ];

  const activeLoad = Math.min(100, Math.round(((metrics?.servers?.reduce((acc, s) => acc + s.activeConnections, 0) || 0) / 75) * 100));

  return (
    <div className="bg-background text-on-background font-body-base min-h-screen">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 sm:px-6 h-14 sm:h-16 bg-neutral-950/80 backdrop-blur-xl border-b border-cyan-500/20 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile hamburger */}
          <button
            className="lg:hidden text-neutral-400 hover:text-cyan-400 transition-colors p-1"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <span className="material-symbols-outlined text-2xl">{sidebarOpen ? 'close' : 'menu'}</span>
          </button>
          <span className="text-lg sm:text-2xl font-black tracking-widest text-cyan-400 drop-shadow-[0_0_8px_rgba(0,242,255,0.4)] font-space-grotesk uppercase">
            <span className="hidden sm:inline">SMARTBALANCER_OS</span>
            <span className="sm:hidden">SB_OS</span>
          </span>
          <div className="px-2 py-1 rounded border border-surface-tint/30 bg-surface-tint/10 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-surface-tint animate-pulse' : 'bg-error'}`}></span>
            <span className="font-label-caps text-label-caps text-surface-tint">{isConnected ? 'LIVE' : 'OFFLINE'}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2 sm:gap-4 text-neutral-500">
            <span className="material-symbols-outlined hover:text-cyan-300 transition-all cursor-pointer hidden sm:inline">notifications</span>
            <span className="material-symbols-outlined hover:text-cyan-300 transition-all cursor-pointer hidden sm:inline">settings</span>
            <span className="material-symbols-outlined hover:text-cyan-300 transition-all cursor-pointer">terminal</span>
          </div>
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SideNavBar & Main Content Wrapper */}
      <div className="flex h-screen pt-14 sm:pt-16">
        {/* SideNavBar */}
        <aside className={`
          fixed top-14 sm:top-16 bottom-0 flex flex-col pt-8 pb-4 z-40
          bg-neutral-950/95 backdrop-blur-2xl border-r border-cyan-500/20
          w-64 shadow-[10px_0_30px_rgba(0,0,0,0.4)]
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}>
          <div className="px-6 mb-8">
            <h2 className="text-cyan-400 font-black font-space-grotesk text-xs uppercase tracking-widest">NODE_ARCHITECT</h2>
            <p className="font-data-mono text-data-mono text-outline mt-1">V2.4-STABLE</p>
          </div>

          <nav className="flex-1 flex flex-col gap-2 px-3">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-4 px-3 py-2.5 rounded font-space-grotesk text-xs font-bold uppercase tracking-widest group transition-colors ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border-r-2 border-cyan-400 shadow-[inset_0_0_15px_rgba(0,242,255,0.1)]'
                      : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/5'
                  }`}
                >
                  <span className="material-symbols-outlined group-hover:translate-x-1 duration-200">{item.icon}</span>
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="px-6 mt-auto">
            <div className="p-3 rounded bg-surface border border-outline-variant mb-4">
              <p className="font-label-caps text-label-caps text-on-surface-variant">Active Load: {activeLoad}%</p>
              <div className="w-full h-1 bg-surface-container-high mt-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${activeLoad > 80 ? 'bg-error' : activeLoad > 50 ? 'bg-yellow-500' : 'bg-surface-tint'}`}
                  style={{ width: `${activeLoad}%` }}
                ></div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <a className="flex items-center gap-3 text-neutral-500 hover:text-neutral-300 font-label-caps text-label-caps" href="#">
                <span className="material-symbols-outlined text-sm">shield</span> Security
              </a>
              <a className="flex items-center gap-3 text-neutral-500 hover:text-neutral-300 font-label-caps text-label-caps" href="#">
                <span className="material-symbols-outlined text-sm">help_center</span> Support
              </a>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 p-4 sm:p-margin overflow-y-auto pb-16">
          {children}
        </main>
      </div>

      {/* Terminal Floor (Footer Terminal) — hidden on mobile */}
      <footer className="fixed bottom-0 left-0 lg:left-64 right-0 bg-neutral-950 border-t border-cyan-500/20 px-4 sm:px-6 py-2 flex items-center justify-between z-30 hidden sm:flex">
        <div className="flex items-center gap-4 text-data-mono">
          <span className="text-cyan-500 font-bold">TERMINAL_CMD:</span>
          <span className="text-neutral-500 hidden md:inline">root@smartbalancer:~/simulations$ tail -f last_run.log</span>
          <span className="w-2 h-4 bg-cyan-400 animate-pulse"></span>
        </div>
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-cyan-500' : 'bg-error'}`}></div>
            <span className="text-label-caps text-neutral-500">{isConnected ? 'CORE_SYNC_OK' : 'DISCONNECTED'}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary-container"></div>
            <span className="text-label-caps text-neutral-500">AI_ACTIVE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
