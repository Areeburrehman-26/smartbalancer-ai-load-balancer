import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

export default function Comparison() {
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [runningTest, setRunningTest] = useState(false);
  const [testCount, setTestCount] = useState(100);

  const fetchComparison = () => {
    fetch('/api/comparison')
      .then(r => r.json())
      .then(data => setComparison(data))
      .catch(() => {});
  };

  useEffect(() => {
    fetchComparison();
  }, []);

  const runComparisonTest = async () => {
    if (runningTest) return;
    setRunningTest(true);
    setLoading(true);
    try {
      // Run Round Robin burst
      await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ algorithm: 'roundrobin', requestCount: testCount }),
      });
      // Run Least Connections burst
      await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ algorithm: 'leastconnections', requestCount: testCount }),
      });
      // Reset servers between tests
      await fetch('/api/reset', { method: 'POST' });
      // Fetch updated comparison
      fetchComparison();
    } catch (e) {
      console.error(e);
    } finally {
      setRunningTest(false);
      setLoading(false);
    }
  };

  const rr = comparison?.roundrobin || {};
  const lc = comparison?.leastconnections || {};
  const winner = comparison?.winner || 'none';

  // Build bar chart data
  const barData = [
    { name: 'Avg Response Time (ms)', RoundRobin: rr.avgResponseTime || 0, LeastConn: lc.avgResponseTime || 0 },
    { name: 'Total Requests', RoundRobin: rr.totalRequests || 0, LeastConn: lc.totalRequests || 0 },
    { name: 'Max Server Load', RoundRobin: rr.maxServerLoad || 0, LeastConn: lc.maxServerLoad || 0 },
  ];

  // Build radar chart data
  const radarData = [
    { metric: 'Speed', RoundRobin: rr.avgResponseTime ? Math.max(0, 100 - rr.avgResponseTime / 3) : 0, LeastConn: lc.avgResponseTime ? Math.max(0, 100 - lc.avgResponseTime / 3) : 0 },
    { metric: 'Distribution', RoundRobin: (rr.distributionScore || 0) * 100, LeastConn: (lc.distributionScore || 0) * 100 },
    { metric: 'Load Balance', RoundRobin: rr.maxServerLoad ? Math.max(0, 100 - rr.maxServerLoad) : 0, LeastConn: lc.maxServerLoad ? Math.max(0, 100 - lc.maxServerLoad) : 0 },
    { metric: 'Throughput', RoundRobin: Math.min(100, (rr.totalRequests || 0) / 2), LeastConn: Math.min(100, (lc.totalRequests || 0) / 2) },
    { metric: 'Evenness', RoundRobin: (rr.distributionScore || 0) * 100, LeastConn: (lc.distributionScore || 0) * 100 },
  ];

  const hasData = (rr.totalRequests || 0) > 0 || (lc.totalRequests || 0) > 0;

  return (
    <div className="space-y-gutter max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-label-caps text-primary uppercase">Performance Analysis</span>
            <span className="h-px w-8 bg-outline-variant hidden sm:block"></span>
            <span className="text-label-caps text-outline-variant">ALGO_BENCH</span>
          </div>
          <h1 className="text-2xl sm:text-headline-xl font-headline-xl text-primary leading-none">RR_vs_LC_COMPARISON</h1>
        </div>
        <div className="flex gap-3 items-end">
          <div className="flex flex-col gap-1">
            <span className="font-label-caps text-neutral-500 text-[9px]">TEST_SIZE</span>
            <input
              type="range" min="50" max="500" step="50" value={testCount}
              onChange={(e) => setTestCount(Number(e.target.value))}
              className="w-24 h-1 bg-outline-variant rounded appearance-none cursor-pointer accent-cyan-400"
            />
            <span className="font-data-mono text-cyan-400 text-xs">{testCount}_REQ</span>
          </div>
          <button
            onClick={runComparisonTest}
            disabled={runningTest}
            className={`px-4 py-3 font-black font-space-grotesk text-xs tracking-widest transition-all ${
              runningTest
                ? 'bg-cyan-700 text-neutral-400 cursor-wait'
                : 'bg-cyan-500 text-neutral-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(0,242,255,0.3)]'
            }`}
          >
            {runningTest ? 'TESTING...' : 'RUN_BENCHMARK'}
          </button>
        </div>
      </div>

      {/* Winner Banner */}
      {hasData && (
        <div className={`glass-panel p-4 sm:p-panel-padding flex items-center gap-4 ${winner === 'roundrobin' ? 'glow-cyan border-l-4 border-l-cyan-500' : winner === 'leastconnections' ? 'glow-purple border-l-4 border-l-secondary-container' : ''}`}>
          <span className="material-symbols-outlined text-3xl text-cyan-400">emoji_events</span>
          <div>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              {winner === 'none' ? 'NO_DATA' : `WINNER: ${winner === 'roundrobin' ? 'ROUND_ROBIN' : 'LEAST_CONNECTIONS'}`}
            </h3>
            <p className="text-data-mono text-neutral-400 text-xs mt-1">
              {winner === 'roundrobin' 
                ? 'Round Robin achieved better overall performance with more even distribution.'
                : winner === 'leastconnections'
                ? 'Least Connections achieved better performance by routing to least-loaded servers.'
                : 'Run a benchmark to compare algorithms.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Stats Cards Row */}
        <div className="lg:col-span-12 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-gutter">
          <div className="glass-panel p-3 sm:p-panel-padding border-t-2 border-t-cyan-500">
            <span className="text-label-caps text-neutral-500 uppercase block mb-1">RR_AVG_TIME</span>
            <span className="text-lg sm:text-headline-md font-headline-md text-cyan-400">{rr.avgResponseTime || 0}ms</span>
          </div>
          <div className="glass-panel p-3 sm:p-panel-padding border-t-2 border-t-secondary-container">
            <span className="text-label-caps text-neutral-500 uppercase block mb-1">LC_AVG_TIME</span>
            <span className="text-lg sm:text-headline-md font-headline-md text-secondary-container">{lc.avgResponseTime || 0}ms</span>
          </div>
          <div className="glass-panel p-3 sm:p-panel-padding border-t-2 border-t-cyan-500">
            <span className="text-label-caps text-neutral-500 uppercase block mb-1">RR_EVENNESS</span>
            <span className="text-lg sm:text-headline-md font-headline-md text-cyan-400">{((rr.distributionScore || 0) * 100).toFixed(0)}%</span>
          </div>
          <div className="glass-panel p-3 sm:p-panel-padding border-t-2 border-t-secondary-container">
            <span className="text-label-caps text-neutral-500 uppercase block mb-1">LC_EVENNESS</span>
            <span className="text-lg sm:text-headline-md font-headline-md text-secondary-container">{((lc.distributionScore || 0) * 100).toFixed(0)}%</span>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="lg:col-span-7 glass-panel p-4 sm:p-panel-padding">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-4">PERFORMANCE_METRICS</h3>
          <div className="w-full h-[250px] sm:h-[300px]">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="#475569" tick={{ fill: '#64748b', fontSize: 9 }} />
                  <YAxis stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: 'rgba(19,19,21,0.9)', border: '1px solid rgba(0,242,255,0.2)', borderRadius: '4px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="RoundRobin" fill="#00dbe7" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="LeastConn" fill="#b600f8" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-neutral-600 font-data-mono text-sm">
                <div className="text-center">
                  <span className="material-symbols-outlined text-4xl text-cyan-500/30 mb-2 block">bar_chart</span>
                  RUN_BENCHMARK_TO_SEE_DATA
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Radar Chart */}
        <div className="lg:col-span-5 glass-panel p-4 sm:p-panel-padding">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-4">CAPABILITY_RADAR</h3>
          <div className="w-full h-[250px] sm:h-[300px]">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: '#849495', fontSize: 10 }} />
                  <PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 9 }} domain={[0, 100]} />
                  <Radar name="RoundRobin" dataKey="RoundRobin" stroke="#00dbe7" fill="#00dbe7" fillOpacity={0.15} />
                  <Radar name="LeastConn" dataKey="LeastConn" stroke="#b600f8" fill="#b600f8" fillOpacity={0.15} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-neutral-600 font-data-mono text-sm">
                AWAITING_DATA
              </div>
            )}
          </div>
        </div>

        {/* Distribution Comparison */}
        <div className="lg:col-span-12 glass-panel p-4 sm:p-panel-padding">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-4">SERVER_DISTRIBUTION_COMPARISON</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* RR Distribution */}
            <div>
              <h4 className="text-label-caps text-cyan-400 uppercase mb-3 flex items-center gap-2">
                <span className="w-3 h-1 bg-cyan-400"></span> ROUND_ROBIN
              </h4>
              <div className="space-y-2">
                {Object.entries(rr.distribution || {}).map(([serverId, count]) => (
                  <div key={serverId} className="flex items-center gap-3">
                    <span className="text-data-mono text-neutral-400 min-w-[60px] text-xs">{serverId}</span>
                    <div className="flex-1 h-2 bg-surface-container-high rounded overflow-hidden">
                      <div className="h-full bg-cyan-400 transition-all" style={{ width: `${Math.min(100, (count / Math.max(1, rr.totalRequests)) * 100 * 5)}%` }}></div>
                    </div>
                    <span className="text-data-mono text-cyan-400 text-xs min-w-[30px] text-right">{count}</span>
                  </div>
                ))}
                {Object.keys(rr.distribution || {}).length === 0 && (
                  <p className="text-neutral-600 text-xs font-data-mono">No data yet</p>
                )}
              </div>
            </div>
            {/* LC Distribution */}
            <div>
              <h4 className="text-label-caps text-secondary-container uppercase mb-3 flex items-center gap-2">
                <span className="w-3 h-1 bg-secondary-container"></span> LEAST_CONNECTIONS
              </h4>
              <div className="space-y-2">
                {Object.entries(lc.distribution || {}).map(([serverId, count]) => (
                  <div key={serverId} className="flex items-center gap-3">
                    <span className="text-data-mono text-neutral-400 min-w-[60px] text-xs">{serverId}</span>
                    <div className="flex-1 h-2 bg-surface-container-high rounded overflow-hidden">
                      <div className="h-full bg-secondary-container transition-all" style={{ width: `${Math.min(100, (count / Math.max(1, lc.totalRequests)) * 100 * 5)}%` }}></div>
                    </div>
                    <span className="text-data-mono text-secondary-container text-xs min-w-[30px] text-right">{count}</span>
                  </div>
                ))}
                {Object.keys(lc.distribution || {}).length === 0 && (
                  <p className="text-neutral-600 text-xs font-data-mono">No data yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
