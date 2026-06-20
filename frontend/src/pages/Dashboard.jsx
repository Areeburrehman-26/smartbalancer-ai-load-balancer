import useSocket from '../hooks/useSocket';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';

export default function Dashboard() {
  const { metrics, prediction } = useSocket();

  const servers = metrics?.servers || Array.from({ length: 5 }, (_, i) => ({
    id: `server-${i + 1}`,
    activeConnections: 0,
    status: 'idle'
  }));

  const maxCapacity = 15;

  // Build chart data from prediction
  const history = prediction?.chartData?.history || [];
  const predictions = prediction?.chartData?.predictions || [];
  const chartData = [];
  history.forEach((val, i) => {
    chartData.push({ index: i, actual: val, predicted: null });
  });
  predictions.forEach((val, i) => {
    const idx = history.length + i;
    if (i === 0 && history.length > 0) {
      chartData.push({ index: idx, actual: history[history.length - 1], predicted: val });
    } else {
      chartData.push({ index: idx, actual: null, predicted: val });
    }
  });

  return (
    <div className="space-y-gutter">
      {/* Server Orchestration */}
      <section>
        <h3 className="font-label-caps text-label-caps text-on-surface-variant mb-stack-compact uppercase tracking-widest">SERVER_ORCHESTRATION</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-gutter">
          {servers.map((server, index) => {
            const loadPercent = Math.min(100, Math.round((server.activeConnections / maxCapacity) * 100));
            let borderColorClass = 'border-t-surface-tint';
            let glowClass = 'glow-cyan';
            let bgClass = 'bg-surface-tint';
            let textClass = 'text-surface-tint';

            if (server.status === 'overloaded' || loadPercent > 85) {
              borderColorClass = 'border-t-error';
              glowClass = 'glow-red';
              bgClass = 'bg-error';
              textClass = 'text-error';
            } else if (loadPercent === 0) {
              glowClass = '';
              borderColorClass = 'border-t-outline';
              bgClass = 'bg-outline';
              textClass = 'text-outline';
            }

            return (
              <div key={server.id} className={`glass-panel border-t ${borderColorClass} ${glowClass} rounded p-3 sm:p-panel-padding flex flex-col gap-2`}>
                <div className="flex justify-between items-center">
                  <span className="font-data-mono text-data-mono text-on-surface">NODE_0{index + 1}</span>
                  <span className={`w-2 h-2 rounded-full ${bgClass} ${loadPercent > 85 ? 'animate-pulse' : ''}`}></span>
                </div>
                <div className="flex justify-between items-end mt-2">
                  <div>
                    <p className="font-label-caps text-label-caps text-outline">CONN</p>
                    <p className={`font-headline-md text-headline-md ${textClass}`}>{server.activeConnections}</p>
                  </div>
                  <span className={`font-data-mono text-data-mono ${textClass} text-xs`}>{loadPercent}%</span>
                </div>
                <div className="w-full h-1 bg-surface-container-high rounded-full mt-1 overflow-hidden">
                  <div className={`h-full ${bgClass} transition-all duration-300`} style={{ width: `${loadPercent}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Metrics & Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Stats Cards */}
        <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-gutter">
          <div className="glass-panel p-3 sm:p-panel-padding flex flex-col">
            <span className="text-label-caps text-neutral-500 uppercase mb-2">Total_Reqs</span>
            <span className="text-headline-md font-headline-md text-cyan-400">{metrics?.totalRequests || 0}</span>
            <div className="mt-auto pt-2 border-t border-cyan-500/10">
              <span className="text-[10px] font-data-mono text-cyan-600">LIFETIME</span>
            </div>
          </div>
          <div className="glass-panel p-3 sm:p-panel-padding flex flex-col">
            <span className="text-label-caps text-neutral-500 uppercase mb-2">Avg_Latency</span>
            <span className="text-headline-md font-headline-md text-secondary-fixed-dim">{metrics?.avgResponseTime || 0}ms</span>
            <div className="mt-auto pt-2 border-t border-cyan-500/10">
              <span className="text-[10px] font-data-mono text-secondary-container">AVG</span>
            </div>
          </div>
          <div className="glass-panel p-3 sm:p-panel-padding flex flex-col">
            <span className="text-label-caps text-neutral-500 uppercase mb-2">Req/Sec</span>
            <span className="text-headline-md font-headline-md text-on-surface">{metrics?.requestsPerSecond || 0}</span>
            <div className="mt-auto pt-2 border-t border-cyan-500/10">
              <span className="text-[10px] font-data-mono text-neutral-500">RPS</span>
            </div>
          </div>
          <div className="glass-panel p-3 sm:p-panel-padding flex flex-col">
            <span className="text-label-caps text-neutral-500 uppercase mb-2">AI_Status</span>
            <span className={`text-headline-md font-headline-md ${metrics?.aiPrediction?.isSpike ? 'text-error' : 'text-surface-tint'}`}>
              {metrics?.aiPrediction?.isSpike ? 'SPIKE' : 'NOMINAL'}
            </span>
            <div className="mt-auto pt-2 border-t border-cyan-500/10">
              <span className={`text-[10px] font-data-mono ${metrics?.aiPrediction?.isSpike ? 'text-error' : 'text-surface-tint'}`}>
                {(prediction?.trend || 'stable').toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Prediction Chart */}
        <div className="lg:col-span-8 glass-panel p-3 sm:p-panel-padding">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-headline-md text-headline-md text-on-surface">TRAFFIC_TELEMETRY</h3>
            <div className="flex gap-4 text-label-caps">
              <div className="flex items-center gap-2">
                <span className="w-3 h-1 bg-cyan-400"></span>
                <span className="text-outline hidden sm:inline">ACTUAL</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-1 bg-secondary-container"></span>
                <span className="text-outline hidden sm:inline">PREDICTED</span>
              </div>
            </div>
          </div>
          <div className="w-full h-[200px] sm:h-[260px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="index" stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(19,19,21,0.9)', border: '1px solid rgba(0,242,255,0.2)', borderRadius: '4px' }}
                    labelStyle={{ color: '#849495' }}
                  />
                  <Line type="monotone" dataKey="actual" stroke="#00dbe7" strokeWidth={2} dot={{ r: 2, fill: '#00dbe7' }} connectNulls={false} name="Actual" />
                  <Line type="monotone" dataKey="predicted" stroke="#b600f8" strokeWidth={2} strokeDasharray="6 4" dot={{ r: 2, fill: '#b600f8', strokeDasharray: '0' }} connectNulls={false} name="Predicted" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-neutral-600 text-sm font-data-mono">
                <div className="text-center">
                  <span className="material-symbols-outlined text-4xl text-cyan-500/30 mb-2 block">monitoring</span>
                  WAITING_FOR_DATA
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
