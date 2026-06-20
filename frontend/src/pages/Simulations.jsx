import { useState } from 'react';
import useSocket from '../hooks/useSocket';

export default function Simulations() {
  const { metrics, refreshHistory } = useSocket();
  const [requestCount, setRequestCount] = useState(250);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('RoundRobin');
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [isBursting, setIsBursting] = useState(false);

  const handleInitBurst = async () => {
    if (isBursting) return;
    setIsBursting(true);
    try {
      await fetch('/api/simulate/burst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: requestCount })
      });
      // Refresh history after burst completes
      setTimeout(() => refreshHistory(), 500);
    } catch (e) {
      console.error(e);
    } finally {
      setIsBursting(false);
    }
  };

  const handleToggleAuto = async () => {
    try {
      const mode = !isAutoMode ? 'auto' : 'manual';
      await fetch(`/api/balancer/mode/${mode}`, { method: 'POST' });
      setIsAutoMode(!isAutoMode);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectAlgorithm = async (algo) => {
    setSelectedAlgorithm(algo);
    try {
      await fetch(`/api/balancer/strategy/${algo}`, { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
  };

  const history = metrics?.simulationHistory || [];

  // Calculate stats from history
  const totalBursts = history.length;
  const avgLatency = history.length
    ? (history.reduce((acc, curr) => acc + (curr.avgLatency || 0), 0) / history.length).toFixed(2)
    : '0.00';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
      {/* Page Header */}
      <div className="lg:col-span-12 mb-2 sm:mb-4">
        <h1 className="text-2xl sm:text-headline-xl font-headline-xl text-primary-fixed-dim uppercase">SIMULATION_ENV</h1>
        <p className="text-neutral-500 font-data-mono text-xs sm:text-sm mt-1">ACTIVE NODE: [REGION-7A-SIMULATOR]</p>
      </div>

      {/* Configuration Panel */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <section className="glass-panel backdrop-blur-xl p-4 sm:p-panel-padding glow-cyan relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500/50"></div>
          <header className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-label-caps font-label-caps text-on-surface-variant uppercase">Config_Panel</h2>
            <span className="material-symbols-outlined text-cyan-400 text-lg">tune</span>
          </header>

          <div className="flex flex-col gap-4 sm:gap-6">
            {/* Request Count Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <label className="text-label-caps text-neutral-400 uppercase">Request_Count</label>
                <span className="text-data-mono text-cyan-400">{requestCount}_REQ</span>
              </div>
              <input
                className="w-full h-1 bg-outline-variant rounded-lg appearance-none cursor-pointer accent-cyan-400"
                max="500" min="10" type="range"
                value={requestCount}
                onChange={(e) => setRequestCount(Number(e.target.value))}
              />
              <div className="flex justify-between text-[10px] font-data-mono text-neutral-500">
                <span>10</span>
                <span>500</span>
              </div>
            </div>

            {/* Algorithm Selection */}
            <div className="space-y-3">
              <label className="text-label-caps text-neutral-400 uppercase">Algorithm_Selector</label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => handleSelectAlgorithm('RoundRobin')}
                  className={`flex items-center justify-between p-3 border text-left transition-all ${selectedAlgorithm === 'RoundRobin' ? 'border-cyan-500/40 bg-cyan-500/5 text-cyan-400' : 'border-outline-variant hover:border-cyan-500/40 text-neutral-400'}`}
                >
                  <span className="font-data-mono text-xs sm:text-data-mono">ROUND_ROBIN</span>
                  {selectedAlgorithm === 'RoundRobin' && <span className="material-symbols-outlined text-sm">check_circle</span>}
                </button>
                <button
                  onClick={() => handleSelectAlgorithm('LeastConnections')}
                  className={`flex items-center justify-between p-3 border text-left transition-all ${selectedAlgorithm === 'LeastConnections' ? 'border-cyan-500/40 bg-cyan-500/5 text-cyan-400' : 'border-outline-variant hover:border-cyan-500/40 text-neutral-400'}`}
                >
                  <span className="font-data-mono text-xs sm:text-data-mono">LEAST_CONN</span>
                  {selectedAlgorithm === 'LeastConnections' && <span className="material-symbols-outlined text-sm">check_circle</span>}
                </button>
              </div>
            </div>

            {/* Advanced Toggles */}
            <div className="flex items-center justify-between pt-4 border-t border-cyan-500/10">
              <span className="text-label-caps text-neutral-400 uppercase">AI_AUTO_PILOT</span>
              <button
                onClick={handleToggleAuto}
                className={`w-10 h-5 rounded-sm relative flex items-center px-1 transition-colors ${isAutoMode ? 'bg-secondary-container' : 'bg-outline-variant'}`}
              >
                <div className={`w-3 h-3 bg-white rounded-sm transition-all duration-200 ${isAutoMode ? 'ml-auto' : 'mr-auto'}`}></div>
              </button>
            </div>

            {/* Big CTA */}
            <button
              onClick={handleInitBurst}
              disabled={isBursting}
              className={`mt-2 w-full py-3 sm:py-4 font-black font-space-grotesk tracking-[0.2em] transition-all active:scale-[0.98] ${
                isBursting
                  ? 'bg-cyan-700 text-neutral-400 cursor-wait'
                  : 'bg-cyan-500 text-neutral-950 hover:bg-cyan-400 shadow-[0_0_20px_rgba(0,242,255,0.3)]'
              }`}
            >
              {isBursting ? 'EXECUTING...' : 'INIT_BURST'}
            </button>
          </div>
        </section>

        {/* Status Card */}
        <div className={`glass-panel backdrop-blur-xl p-4 sm:p-panel-padding ${isAutoMode ? 'glow-purple' : 'glow-cyan'} relative overflow-hidden`}>
          <div className={`absolute top-0 left-0 w-full h-1 ${isAutoMode ? 'bg-secondary-container' : 'bg-cyan-500/50'}`}></div>
          <div className="flex items-center gap-4">
            <div className={`w-2 h-2 rounded-full ${isAutoMode ? 'bg-secondary-container shadow-[0_0_8px_#bc13fe]' : 'bg-cyan-500 shadow-[0_0_8px_rgba(0,242,255,0.8)]'}`}></div>
            <span className="text-label-caps font-label-caps text-on-surface-variant uppercase">Optimizer_Status</span>
          </div>
          <p className="mt-3 text-data-mono text-neutral-400 leading-tight text-xs">
            {isAutoMode
              ? "Neural core calibrated. Predictive caching enabled."
              : "Manual mode engaged. Predictive algorithms suspended."}
          </p>
        </div>
      </div>

      {/* Simulation Runs List */}
      <div className="lg:col-span-8 flex flex-col gap-gutter">
        {/* Performance Overview */}
        <div className="grid grid-cols-3 gap-3 sm:gap-gutter">
          <div className="glass-panel p-3 sm:p-panel-padding flex flex-col">
            <span className="text-label-caps text-neutral-500 uppercase mb-2 text-[9px] sm:text-label-caps">Avg_Latency</span>
            <span className="text-lg sm:text-headline-md font-headline-md text-cyan-400">{avgLatency}ms</span>
            <div className="mt-auto pt-2 border-t border-cyan-500/10">
              <span className="text-[10px] font-data-mono text-cyan-600">OVERALL</span>
            </div>
          </div>
          <div className="glass-panel p-3 sm:p-panel-padding flex flex-col">
            <span className="text-label-caps text-neutral-500 uppercase mb-2 text-[9px] sm:text-label-caps">Success_Rate</span>
            <span className="text-lg sm:text-headline-md font-headline-md text-secondary-fixed-dim">99.98%</span>
            <div className="mt-auto pt-2 border-t border-cyan-500/10">
              <span className="text-[10px] font-data-mono text-secondary-container">NOMINAL</span>
            </div>
          </div>
          <div className="glass-panel p-3 sm:p-panel-padding flex flex-col">
            <span className="text-label-caps text-neutral-500 uppercase mb-2 text-[9px] sm:text-label-caps">Total_Bursts</span>
            <span className="text-lg sm:text-headline-md font-headline-md text-on-surface">{totalBursts}</span>
            <div className="mt-auto pt-2 border-t border-cyan-500/10">
              <span className="text-[10px] font-data-mono text-neutral-500">LIFETIME</span>
            </div>
          </div>
        </div>

        {/* Simulation History Table */}
        <div className="glass-panel backdrop-blur-xl overflow-hidden flex-1 flex flex-col min-h-[300px] sm:min-h-[400px]">
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-cyan-500/10 flex justify-between items-center bg-cyan-500/5">
            <h2 className="text-label-caps font-label-caps text-on-surface-variant uppercase">SIM_HISTORY</h2>
            <button className="text-[10px] font-data-mono text-cyan-400 flex items-center gap-1 hover:underline">
              <span className="material-symbols-outlined text-xs">download</span>
              <span className="hidden sm:inline">EXPORT_LOGS</span>
            </button>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead className="sticky top-0 bg-surface-container-lowest/80 backdrop-blur z-10 border-b border-outline-variant/30">
                <tr className="text-label-caps text-neutral-500">
                  <th className="px-4 sm:px-6 py-3 font-medium uppercase">Time</th>
                  <th className="px-4 sm:px-6 py-3 font-medium uppercase">Reqs</th>
                  <th className="px-4 sm:px-6 py-3 font-medium uppercase">Algo</th>
                  <th className="px-4 sm:px-6 py-3 font-medium uppercase text-right">Avg Resp</th>
                  <th className="px-4 sm:px-6 py-3 font-medium uppercase text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10 text-data-mono text-neutral-300">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-neutral-600 text-sm">
                      No simulation runs yet. Hit INIT_BURST to start.
                    </td>
                  </tr>
                ) : (
                  history.slice().reverse().map((run, idx) => (
                    <tr key={idx} className="hover:bg-cyan-500/5 transition-colors group">
                      <td className="px-4 sm:px-6 py-3 text-xs">{new Date(run.timestamp).toLocaleTimeString()}</td>
                      <td className="px-4 sm:px-6 py-3">{run.requestCount}</td>
                      <td className={`px-4 sm:px-6 py-3 ${run.algorithm === 'auto' ? 'text-secondary-container' : 'text-cyan-400'}`}>
                        {(run.algorithm || '').toUpperCase()}
                      </td>
                      <td className="px-4 sm:px-6 py-3 text-right">{(run.avgLatency || 0).toFixed(2)}ms</td>
                      <td className="px-4 sm:px-6 py-3">
                        <div className="flex justify-center">
                          <span className={`px-2 py-0.5 border text-[10px] uppercase ${(run.avgLatency || 0) > 50 ? 'border-error-container/30 text-error' : 'border-cyan-500/30 text-cyan-400'}`}>
                            {(run.avgLatency || 0) > 50 ? 'Warning' : 'Stable'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
