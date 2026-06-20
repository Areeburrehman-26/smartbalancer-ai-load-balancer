import { useState } from 'react';
import useSocket from '../hooks/useSocket';

export default function TrafficFlow() {
  const { metrics, logs, isConnected, refreshHistory } = useSocket();
  const [burstCount, setBurstCount] = useState(50);
  const [isBursting, setIsBursting] = useState(false);

  // Stats from actual data
  const totalRequests = metrics?.totalRequests || 0;
  const avgLatency = metrics?.avgResponseTime || 0;
  const activeConnections = metrics?.servers?.reduce((acc, s) => acc + s.activeConnections, 0) || 0;
  const cpuUtilization = Math.min(100, Math.round((activeConnections / 75) * 100));

  const servers = metrics?.servers || Array.from({ length: 5 }, (_, i) => ({ id: `S${i + 1}`, activeConnections: 0, status: 'idle' }));

  // Get the last 8 logs for terminal
  const recentLogs = logs.slice(-8);

  const nodeNames = ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO'];

  const handleBurst = async () => {
    if (isBursting) return;
    setIsBursting(true);
    try {
      await fetch('/api/simulate/burst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: burstCount }),
      });
      setTimeout(() => refreshHistory(), 500);
    } catch (e) {
      console.error(e);
    } finally {
      setIsBursting(false);
    }
  };

  return (
    <div className="space-y-gutter">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl sm:text-headline-xl font-headline-xl text-primary leading-none">TRAFFIC_FLOW</h1>
          <p className="font-data-mono text-cyan-500/60 mt-2 text-xs sm:text-sm">SESSIONS: {activeConnections} | LATENCY: {avgLatency}ms | RPS: {metrics?.requestsPerSecond || 0}</p>
        </div>
        <div className="flex gap-3 sm:gap-4 items-end">
          {/* Burst Controls */}
          <div className="glass-panel px-3 sm:px-4 py-2 flex items-center gap-3">
            <div className="flex flex-col">
              <span className="font-label-caps text-neutral-500 uppercase text-[9px] mb-1">BURST_COUNT</span>
              <input
                type="range" min="10" max="200" value={burstCount}
                onChange={(e) => setBurstCount(Number(e.target.value))}
                className="w-20 sm:w-28 h-1 bg-outline-variant rounded appearance-none cursor-pointer accent-cyan-400"
              />
              <span className="font-data-mono text-cyan-400 text-xs mt-0.5">{burstCount}_REQ</span>
            </div>
            <button
              onClick={handleBurst}
              disabled={isBursting}
              className={`px-3 sm:px-4 py-2 font-black font-space-grotesk text-xs tracking-widest transition-all ${
                isBursting
                  ? 'bg-cyan-700 text-neutral-400 cursor-wait'
                  : 'bg-cyan-500 text-neutral-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(0,242,255,0.3)]'
              }`}
            >
              {isBursting ? '...' : 'BURST'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Server Nodes Grid */}
        <div className="lg:col-span-8 glass-panel p-4 sm:p-panel-padding relative overflow-hidden">
          {/* Grid background */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#00f2ff 1px, transparent 1px), linear-gradient(90deg, #00f2ff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

          <div className="relative z-10">
            {/* Core Balancer */}
            <div className="flex justify-center mb-6 sm:mb-8">
              <div className={`w-24 h-24 sm:w-32 sm:h-32 glass-panel flex flex-col items-center justify-center gap-2 ${isConnected ? 'border-cyan-500 shadow-[0_0_30px_rgba(0,242,255,0.2)]' : 'border-error shadow-[0_0_30px_rgba(255,0,0,0.2)]'}`}>
                <span className={`material-symbols-outlined text-3xl sm:text-4xl ${isConnected ? 'text-cyan-400' : 'text-error'}`} style={{ fontVariationSettings: "'FILL' 1" }}>lan</span>
                <span className={`font-label-caps text-[9px] sm:text-label-caps ${isConnected ? 'text-cyan-400' : 'text-error'}`}>CORE_BALANCER</span>
              </div>
            </div>

            {/* Flow indicators */}
            <div className="flex justify-center mb-4 sm:mb-6">
              <div className="flex gap-2 sm:gap-4 items-center">
                {servers.map((_, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className={`w-0.5 sm:w-1 h-8 sm:h-12 ${servers[i]?.activeConnections > 0 ? 'data-flow-line' : 'bg-outline-variant/30'}`}></div>
                    <span className="material-symbols-outlined text-cyan-500/60 text-sm sm:text-base">south</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Server Nodes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
              {servers.map((server, index) => {
                const isOverloaded = server.status === 'overloaded' || server.activeConnections >= 13;
                const isAI = server.status === 'ai-active';
                const isIdle = server.activeConnections === 0;

                let borderColor = 'border-t-cyan-500';
                let dotColor = 'bg-cyan-400 shadow-[0_0_5px_#00f2ff]';
                let textColor = 'text-cyan-400';

                if (isOverloaded) {
                  borderColor = 'border-t-error';
                  dotColor = 'bg-error animate-pulse shadow-[0_0_5px_#ffb4ab]';
                  textColor = 'text-error';
                } else if (isAI) {
                  borderColor = 'border-t-secondary-container';
                  dotColor = 'bg-secondary-container shadow-[0_0_5px_#b600f8]';
                  textColor = 'text-secondary-container';
                } else if (isIdle) {
                  borderColor = 'border-t-outline';
                  dotColor = 'bg-outline';
                  textColor = 'text-outline';
                }

                return (
                  <div key={server.id} className={`glass-panel p-3 sm:p-4 flex flex-col justify-between ${borderColor} border-t-2 min-h-[80px]`}>
                    <div className="flex justify-between items-center">
                      <span className="font-label-caps text-neutral-400 uppercase text-[9px] sm:text-label-caps">
                        {nodeNames[index] || `NODE_${index + 1}`}
                      </span>
                      <span className={`w-2 h-2 rounded-full ${dotColor}`}></span>
                    </div>
                    <div className={`font-data-mono ${textColor} text-sm sm:text-lg mt-2`}>
                      {isOverloaded ? 'OVERLOAD' : `${server.activeConnections} conn`}
                    </div>
                    <div className="w-full h-0.5 bg-outline-variant/20 mt-2 overflow-hidden">
                      <div className={`h-full transition-all duration-300 ${isOverloaded ? 'bg-error' : isAI ? 'bg-secondary-container' : 'bg-cyan-400'}`}
                           style={{ width: `${Math.min(100, Math.round((server.activeConnections / 15) * 100))}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Telemetry Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-gutter">
          {/* Performance Statistics */}
          <div className="glass-panel p-4 sm:p-panel-padding">
            <h3 className="font-label-caps text-neutral-500 mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">analytics</span> LIVE_METRICS
            </h3>
            <div className="space-y-4 sm:space-y-6">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-data-mono">
                  <span className="text-neutral-400">TOTAL_REQUESTS</span>
                  <span className="text-cyan-400">{totalRequests}</span>
                </div>
                <div className="h-1 bg-neutral-900 overflow-hidden">
                  <div className="h-full bg-cyan-400 transition-all" style={{ width: `${Math.min(100, (totalRequests % 1000) / 10)}%` }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-data-mono">
                  <span className="text-neutral-400">AVG_LATENCY</span>
                  <span className="text-cyan-400">{avgLatency}ms</span>
                </div>
                <div className="h-1 bg-neutral-900 overflow-hidden">
                  <div className="h-full bg-cyan-400 transition-all" style={{ width: `${Math.min(100, avgLatency / 2)}%` }}></div>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-data-mono">
                  <span className="text-neutral-400">CPU_UTILIZATION</span>
                  <span className="text-secondary-container">{cpuUtilization}%</span>
                </div>
                <div className="h-1 bg-neutral-900 overflow-hidden">
                  <div className="h-full bg-secondary-container transition-all" style={{ width: `${cpuUtilization}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Log Terminal */}
          <div className="glass-panel flex-1 bg-neutral-950/90 p-3 sm:p-4 border-neutral-800 min-h-[200px]">
            <div className="flex items-center justify-between mb-3">
              <span className="font-label-caps text-neutral-600">TERMINAL_FLOOR</span>
              <div className="flex gap-1">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-cyan-500' : 'bg-error'}`}></div>
                <div className="w-2 h-2 rounded-full bg-neutral-800"></div>
              </div>
            </div>
            <div className="font-data-mono text-[10px] sm:text-[11px] space-y-1 text-neutral-500 overflow-y-auto h-40 sm:h-48 flex flex-col justify-end">
              {recentLogs.length === 0 ? (
                <p className="text-neutral-600">Hit BURST to generate traffic...</p>
              ) : (
                recentLogs.map((log, i) => (
                  <p key={i} className="truncate">
                    <span className={(log.type === 'error' || (log.latency || 0) > 150) ? 'text-error' : 'text-cyan-600'}>
                      [{new Date(log.timestamp).toLocaleTimeString()}]
                    </span>{' '}
                    {(log.type === 'error' || (log.latency || 0) > 150) ? 'ERR' : 'OK'}: {log.server} {log.latency}ms
                  </p>
                ))
              )}
              <div className="flex items-center gap-2 mt-2">
                <span className="text-cyan-400">&gt;</span>
                <span className="w-2 h-4 bg-cyan-400 animate-pulse"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
