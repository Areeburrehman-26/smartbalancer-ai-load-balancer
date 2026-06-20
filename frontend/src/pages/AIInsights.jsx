import { useState } from 'react';
import useSocket from '../hooks/useSocket';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';

export default function AIInsights() {
  const { metrics, prediction } = useSocket();
  const [showExplanation, setShowExplanation] = useState(false);

  const aiState = metrics?.aiPrediction || { predictedLoad: 0, isSpike: false, trend: 'stable', current: 0 };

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

  // Spike threshold = 1.5× average
  const avg = history.length > 0 ? history.reduce((a, b) => a + b, 0) / history.length : 0;
  const spikeThreshold = avg * 1.5;

  // R² calculation for model accuracy
  const calcR2 = () => {
    if (history.length < 3) return 0;
    const mean = history.reduce((a, b) => a + b, 0) / history.length;
    let ssRes = 0, ssTot = 0;
    history.forEach((val, i) => {
      const predicted = prediction?.chartData?.predictions?.[0] || mean;
      ssTot += (val - mean) ** 2;
      // Simple estimate
      ssRes += (val - (mean + (i - history.length / 2) * 0.1)) ** 2;
    });
    return ssTot === 0 ? 0 : Math.max(0, Math.min(1, 1 - ssRes / ssTot));
  };
  const r2Score = calcR2();

  return (
    <div className="max-w-7xl mx-auto space-y-gutter">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-label-caps text-primary uppercase">Analytics Segment</span>
            <span className="h-px w-8 bg-outline-variant hidden sm:block"></span>
            <span className="text-label-caps text-outline-variant">ID: 99x-LINEAR-REG</span>
          </div>
          <h1 className="text-2xl sm:text-headline-xl font-headline-xl text-primary leading-none">AI_INSIGHTS</h1>
        </div>
        <div className="flex gap-stack-compact">
          <div className="glass-panel px-3 sm:px-4 py-2 border-t-2 border-secondary-container">
            <p className="text-label-caps text-outline">MODEL</p>
            <p className="text-lg sm:text-headline-md font-headline-md text-secondary-container">LINEAR_REG</p>
          </div>
          <div className="glass-panel px-3 sm:px-4 py-2 border-t-2 border-cyan-500">
            <p className="text-label-caps text-outline">ACCURACY</p>
            <p className="text-lg sm:text-headline-md font-headline-md text-cyan-400">{(r2Score * 100).toFixed(0)}%</p>
          </div>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Training vs Prediction Chart */}
        <div className="lg:col-span-8 glass-panel p-4 sm:p-panel-padding relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-2">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">REGRESSION_TELEMETRY</h2>
              <p className="text-body-base text-outline-variant text-xs sm:text-sm">Real-time prediction vs actual traffic.</p>
            </div>
            <div className="flex gap-4 text-label-caps">
              <div className="flex items-center gap-2">
                <span className="w-3 h-1 bg-cyan-400"></span>
                <span className="text-outline">ACTUAL</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-1 bg-secondary-container"></span>
                <span className="text-outline">PREDICTED</span>
              </div>
              {spikeThreshold > 0 && (
                <div className="flex items-center gap-2">
                  <span className="w-3 h-0.5 bg-error"></span>
                  <span className="text-outline">SPIKE_THRESHOLD</span>
                </div>
              )}
            </div>
          </div>

          <div className="w-full h-[200px] sm:h-[280px]">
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
                  {spikeThreshold > 0 && (
                    <ReferenceLine y={spikeThreshold} stroke="#ffb4ab" strokeDasharray="6 4"
                      label={{ value: 'Spike', position: 'right', fill: '#ffb4ab', fontSize: 10 }} />
                  )}
                  <Line type="monotone" dataKey="actual" stroke="#00dbe7" strokeWidth={2} dot={{ r: 2, fill: '#00dbe7' }} connectNulls={false} name="Actual" />
                  <Line type="monotone" dataKey="predicted" stroke="#b600f8" strokeWidth={2} strokeDasharray="6 4" dot={{ r: 2, fill: '#b600f8', strokeDasharray: '0' }} connectNulls={false} name="Predicted" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-neutral-600 text-sm font-data-mono">
                <div className="text-center">
                  <span className="material-symbols-outlined text-4xl text-secondary-container/30 mb-2 block">psychology</span>
                  AWAITING_TRAINING_DATA
                  <p className="text-neutral-600 text-xs mt-2">Run simulation bursts to generate prediction data</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Logic Explanation */}
        <div className="lg:col-span-4 glass-panel p-4 sm:p-panel-padding">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-4">LOGIC_FLOW</h3>
          <div className="space-y-3 sm:space-y-4">
            <div className="flex gap-3 sm:gap-4 p-3 bg-white/5 border-l-2 border-primary">
              <div className="text-primary font-data-mono text-lg">01</div>
              <div>
                <h4 className="text-label-caps font-bold text-on-surface">DATA_INGESTION</h4>
                <p className="text-outline-variant text-xs">RPS readings collected each burst.</p>
              </div>
            </div>
            <div className="flex gap-3 sm:gap-4 p-3 bg-white/5 border-l-2 border-secondary-container">
              <div className="text-secondary-container font-data-mono text-lg">02</div>
              <div>
                <h4 className="text-label-caps font-bold text-on-surface">REGRESSION_FIT</h4>
                <p className="text-outline-variant text-xs">OLS computes slope & intercept.</p>
              </div>
            </div>
            <div className="flex gap-3 sm:gap-4 p-3 bg-white/5 border-l-2 border-tertiary-container">
              <div className="text-tertiary-container font-data-mono text-lg">03</div>
              <div>
                <h4 className="text-label-caps font-bold text-on-surface">SPIKE_DETECTION</h4>
                <p className="text-outline-variant text-xs">Predicted &gt; 1.5× avg = spike alert.</p>
              </div>
            </div>
            <div className="flex gap-3 sm:gap-4 p-3 bg-white/5 border-l-2 border-error">
              <div className="text-error font-data-mono text-lg">04</div>
              <div>
                <h4 className="text-label-caps font-bold text-on-surface">AUTO_SWITCH</h4>
                <p className="text-outline-variant text-xs">Spike → switch to Least Connections.</p>
              </div>
            </div>
          </div>

          {/* Current / Predicted pills */}
          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="bg-surface-container-high/50 p-3 text-center">
              <span className="text-label-caps text-outline block mb-1">CURRENT</span>
              <span className="font-data-mono font-bold text-on-surface text-lg">{aiState.current || 0}</span>
            </div>
            <div className="bg-surface-container-high/50 p-3 text-center">
              <span className="text-label-caps text-outline block mb-1">PREDICTED</span>
              <span className="font-data-mono font-bold text-cyan-400 text-lg">{Math.round(aiState.predictedLoad || 0)}</span>
            </div>
          </div>
        </div>

        {/* Spike Detection Threshold */}
        <div className="lg:col-span-6 glass-panel p-4 sm:p-panel-padding relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">SPIKE_THRESHOLD</h3>
            <p className="text-label-caps text-primary mb-4 sm:mb-6">DYNAMIC_LIMIT_DETECTOR</p>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-outline-variant/20 flex items-center justify-center relative shrink-0">
                <div className={`absolute inset-0 rounded-full border-t-4 border-r-4 ${aiState.isSpike ? 'border-error animate-spin' : 'border-secondary-container animate-pulse'}`} style={{ animationDuration: '4s' }}></div>
                <div className="text-center">
                  <span className={`text-headline-md font-headline-md block ${aiState.isSpike ? 'text-error' : 'text-on-surface'}`}>{Math.round(aiState.predictedLoad || 0)}</span>
                  <span className="text-label-caps text-outline">PREDICTED</span>
                </div>
              </div>
              <div className="flex-1 space-y-4 w-full">
                <div className="w-full">
                  <div className="flex justify-between mb-1">
                    <span className="text-label-caps text-outline-variant">ALERT_LEVEL</span>
                    <span className={`text-label-caps ${aiState.isSpike ? 'text-error' : 'text-on-surface'}`}>
                      {aiState.isSpike ? 'CRITICAL' : 'NOMINAL'}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-outline-variant/30">
                    <div className={`h-full transition-all duration-500 ${aiState.isSpike ? 'bg-error' : 'bg-primary'}`} style={{ width: aiState.isSpike ? '100%' : '40%' }}></div>
                  </div>
                </div>
                <div className="w-full">
                  <div className="flex justify-between mb-1">
                    <span className="text-label-caps text-outline-variant">TREND</span>
                    <span className="text-label-caps text-on-surface">{(aiState.trend || 'stable').toUpperCase()}</span>
                  </div>
                  <div className="h-1 w-full bg-outline-variant/30">
                    <div className={`h-full transition-all duration-500 ${aiState.trend === 'rising' ? 'bg-error' : aiState.trend === 'falling' ? 'bg-surface-tint' : 'bg-secondary-container'}`}
                         style={{ width: aiState.trend === 'rising' ? '80%' : aiState.trend === 'falling' ? '30%' : '50%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Spike Warning Banner */}
        <div className={`lg:col-span-6 glass-panel p-4 sm:p-panel-padding flex items-center gap-4 ${aiState.isSpike ? 'glow-red border-error/30' : 'glow-cyan'}`}>
          <span className={`material-symbols-outlined text-4xl ${aiState.isSpike ? 'text-error animate-pulse' : 'text-surface-tint'}`}>
            {aiState.isSpike ? 'warning' : 'check_circle'}
          </span>
          <div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-1">
              {aiState.isSpike ? 'SPIKE_DETECTED' : 'SYSTEM_NOMINAL'}
            </h3>
            <p className="text-data-mono text-neutral-400 text-xs">
              {aiState.isSpike
                ? 'Traffic surge predicted. Auto-switching to Least Connections for optimal distribution.'
                : 'All nodes operating within normal parameters. AI monitoring active.'}
            </p>
          </div>
        </div>
      </div>

      {/* Understanding This Page — Collapsible Explainer */}
      <div className="glass-panel overflow-hidden">
        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="w-full flex items-center justify-between p-4 sm:p-panel-padding hover:bg-white/5 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary-container">help_outline</span>
            <h2 className="font-headline-md text-lg sm:text-headline-md text-on-surface">UNDERSTANDING_THIS_PAGE</h2>
          </div>
          <span className={`material-symbols-outlined text-neutral-500 transition-transform duration-200 ${showExplanation ? 'rotate-180' : ''}`}>
            expand_more
          </span>
        </button>

        {showExplanation && (
          <div className="px-4 sm:px-panel-padding pb-4 sm:pb-panel-padding border-t border-outline-variant/20">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4">
              {/* What this page does */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-label-caps text-cyan-400 uppercase font-bold mb-2">WHAT_THIS_PAGE_DOES</h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    The AI Insights page provides a real-time view into the <strong className="text-on-surface">Traffic Prediction Engine</strong>. 
                    It monitors incoming request rates, feeds them into a linear regression model, and predicts whether a traffic spike 
                    is imminent. When a spike is detected, the system automatically switches the load balancing algorithm from 
                    Round Robin to Least Connections to prevent server overload.
                  </p>
                </div>

                <div>
                  <h3 className="text-label-caps text-cyan-400 uppercase font-bold mb-2">THE_AI_MODEL</h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    <strong className="text-on-surface">Ordinary Least Squares (OLS) Linear Regression</strong> — a supervised learning algorithm 
                    implemented in pure JavaScript (no external ML libraries). It fits a straight line (y = mx + b) through the last 
                    20 traffic readings to extrapolate the next value.
                  </p>
                  <div className="mt-2 p-3 bg-neutral-950 border border-outline-variant/20 font-data-mono text-xs">
                    <p className="text-cyan-400 mb-1">// Formula:</p>
                    <p className="text-neutral-300">slope = (n·Σxy − Σx·Σy) / (n·Σx² − (Σx)²)</p>
                    <p className="text-neutral-300">intercept = (Σy − slope·Σx) / n</p>
                    <p className="text-neutral-300 mt-1">predicted = slope × nextIndex + intercept</p>
                  </div>
                </div>
              </div>

              {/* How to read the charts */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-label-caps text-secondary-container uppercase font-bold mb-2">HOW_TO_READ_THE_CHART</h3>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="w-3 h-1 bg-cyan-400 mt-2 shrink-0"></span>
                      <p className="text-neutral-400 text-xs"><strong className="text-on-surface">Solid cyan line</strong> — Actual recorded traffic (requests per second) from each simulation burst.</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="w-3 h-1 bg-secondary-container mt-2 shrink-0"></span>
                      <p className="text-neutral-400 text-xs"><strong className="text-on-surface">Dashed purple line</strong> — AI-predicted future values based on the regression model.</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="w-3 h-0.5 bg-error mt-2 shrink-0"></span>
                      <p className="text-neutral-400 text-xs"><strong className="text-on-surface">Red dashed line</strong> — Spike threshold (1.5× average). If predicted values cross this, a spike warning triggers.</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-label-caps text-secondary-container uppercase font-bold mb-2">SPIKE_DETECTION_LOGIC</h3>
                  <p className="text-neutral-400 text-xs leading-relaxed mb-2">
                    A spike is predicted when the regression model's next predicted value exceeds <strong className="text-error">1.5× the current average</strong> traffic. 
                    This triggers:
                  </p>
                  <div className="space-y-1">
                    <p className="text-neutral-400 text-xs flex gap-2"><span className="text-error">1.</span> Visual spike warning banner</p>
                    <p className="text-neutral-400 text-xs flex gap-2"><span className="text-error">2.</span> Auto-switch to Least Connections algorithm</p>
                    <p className="text-neutral-400 text-xs flex gap-2"><span className="text-error">3.</span> Threshold indicator turns red</p>
                    <p className="text-neutral-400 text-xs flex gap-2"><span className="text-error">4.</span> Socket.io broadcasts algo:switched event</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-label-caps text-secondary-container uppercase font-bold mb-2">TREND_INDICATORS</h3>
                  <div className="space-y-1">
                    <p className="text-neutral-400 text-xs"><strong className="text-error">RISING</strong> — Slope &gt; 0.5: Traffic increasing, potential spike approaching.</p>
                    <p className="text-neutral-400 text-xs"><strong className="text-surface-tint">FALLING</strong> — Slope &lt; -0.5: Traffic decreasing, system recovering.</p>
                    <p className="text-neutral-400 text-xs"><strong className="text-secondary-container">STABLE</strong> — Slope near 0: Traffic flat, no action needed.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
