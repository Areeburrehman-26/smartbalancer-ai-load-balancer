import { useState, useRef, useEffect } from 'react';
import useSocket from '../hooks/useSocket';

export default function SystemLogs() {
  const { logs } = useSocket();
  const logContainerRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden relative" style={{ minHeight: 'calc(100vh - 8rem)' }}>
      {/* Log Header & Filters */}
      <div className="px-4 sm:px-margin py-4 sm:py-stack-loose border-b border-outline-variant/30 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 bg-surface-container-lowest/50 backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-headline-xl font-headline-xl text-on-surface uppercase mb-2">System_Logs</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-surface-container border border-outline-variant text-on-surface-variant text-label-caps">
              <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(0,242,255,0.8)] animate-pulse"></span>
              LIVE TELEMETRY
            </div>
            <span className="text-data-mono text-neutral-500 text-xs hidden sm:inline">{logs.length} entries</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-label-caps text-neutral-500">Auto_Scroll</label>
            <div className="flex items-center h-[38px] cursor-pointer" onClick={() => setAutoScroll(!autoScroll)}>
              <div className={`w-12 h-6 rounded-sm p-1 relative border transition-colors ${autoScroll ? 'bg-secondary-container/20 border-secondary-container' : 'bg-surface-container-high border-outline-variant'}`}>
                <div className={`w-4 h-4 bg-secondary-container absolute transition-all duration-200 ${autoScroll ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Terminal Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,242,255,0.05),transparent)] pointer-events-none"></div>
        <div ref={logContainerRef} className="flex-1 overflow-y-auto px-4 sm:px-margin py-gutter font-data-mono text-data-mono space-y-1">
          {logs.length === 0 ? (
            <div className="flex items-center justify-center h-full text-neutral-600 text-sm">
              <div className="text-center">
                <span className="material-symbols-outlined text-4xl text-cyan-500/30 mb-2 block">terminal</span>
                <span className="font-data-mono">AWAITING_INPUT...</span>
              </div>
            </div>
          ) : (
            logs.map((log, i) => {
              let typeColor = 'text-cyan-400';
              let bgHover = 'hover:bg-cyan-500/5 hover:border-cyan-500/30';
              let typeText = 'INFO';

              if (log.type === 'error' || (log.latency || 0) > 150) {
                typeColor = 'text-error';
                bgHover = 'hover:bg-error-container/20 hover:border-error/30';
                typeText = 'FAIL';
              } else if ((log.latency || 0) > 50) {
                typeColor = 'text-yellow-500';
                bgHover = 'hover:bg-yellow-500/5 hover:border-yellow-500/30';
                typeText = 'WARN';
              }

              return (
                <div key={i} className={`flex flex-wrap sm:flex-nowrap gap-2 sm:gap-4 group transition-colors p-1 border-l border-transparent ${bgHover}`}>
                  <span className="text-neutral-500 min-w-[100px] sm:min-w-[140px] shrink-0 text-xs sm:text-data-mono">
                    [{new Date(log.timestamp).toLocaleTimeString()}]
                  </span>
                  <span className={`${typeColor} shrink-0 font-bold min-w-[35px] sm:min-w-[40px] text-xs sm:text-data-mono`}>{typeText}</span>
                  <span className="text-neutral-400 shrink-0 text-xs sm:text-data-mono">[{log.server || 'N/A'}]</span>
                  <span className={`text-xs sm:text-data-mono ${typeText === 'FAIL' ? 'text-error' : typeText === 'WARN' ? 'text-yellow-400' : 'text-primary-container'}`}>
                    latency={log.latency || 0}ms id={String(log.clientId || '').substring(0, 8)}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Terminal Input Line */}
        <div className="flex gap-2 sm:gap-4 py-3 sm:py-4 px-4 sm:px-margin items-center border-t border-outline-variant/20 bg-neutral-950/50">
          <span className="text-cyan-400 font-bold font-data-mono">$</span>
          <div className="flex-1 flex items-center gap-1 font-data-mono text-xs sm:text-data-mono">
            <span className="text-on-surface">tail -f /var/log/smartbalancer.log</span>
            <span className="w-2 h-4 sm:h-5 bg-cyan-400 animate-pulse"></span>
          </div>
        </div>
      </div>
    </div>
  );
}
