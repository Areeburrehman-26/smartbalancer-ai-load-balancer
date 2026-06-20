import { useState } from 'react';

const sections = [
  {
    id: 'overview',
    icon: 'info',
    title: 'PROJECT_OVERVIEW',
    content: `SmartBalancer is a full-stack Load Balancer Simulator with AI-based Traffic Prediction.
It demonstrates core Software Engineering principles including Design Patterns (Strategy, Observer, Singleton, Factory), dynamic load balancing, and real-time telemetry.

The system simulates a pool of 5 backend servers receiving traffic bursts. The Load Balancer distributes requests using configurable algorithms, while an AI module (linear regression) predicts traffic spikes and triggers auto-switching.`,
    details: [
      { label: 'Frontend', value: 'React (Vite) + TailwindCSS + Recharts + Socket.io-client' },
      { label: 'Backend', value: 'Node.js + Express + Socket.io' },
      { label: 'AI Module', value: 'Pure JavaScript Linear Regression (no libraries)' },
      { label: 'Database', value: 'SQLite (better-sqlite3) for metrics persistence' },
      { label: 'Real-Time', value: 'WebSocket via Socket.io (500ms broadcast interval)' },
    ],
  },
  {
    id: 'setup',
    icon: 'terminal',
    title: 'HOW_TO_RUN',
    content: 'Follow these steps to run SmartBalancer locally:',
    steps: [
      { cmd: 'cd smartbalancer/backend', desc: 'Navigate to backend directory' },
      { cmd: 'npm install', desc: 'Install backend dependencies' },
      { cmd: 'npm run dev', desc: 'Start backend server on port 3001' },
      { cmd: 'cd smartbalancer/frontend', desc: 'In a new terminal, navigate to frontend' },
      { cmd: 'npm install', desc: 'Install frontend dependencies' },
      { cmd: 'npm run dev', desc: 'Start frontend dev server on port 5173' },
      { cmd: 'Open http://localhost:5173', desc: 'Access the application in your browser' },
    ],
  },
  {
    id: 'pages',
    icon: 'menu_book',
    title: 'PAGE_GUIDE',
    content: 'Each page serves a specific purpose in the simulation workflow:',
    pages: [
      {
        name: 'Dashboard',
        icon: 'dashboard',
        desc: 'Main overview showing all 5 server nodes with real-time connection counts, load percentages, and a live traffic telemetry chart. The chart displays actual vs. AI-predicted traffic values.',
      },
      {
        name: 'Traffic Flow',
        icon: 'router',
        desc: 'Visual representation of how the Core Load Balancer distributes requests to each server node. Includes a built-in burst button to fire traffic and watch distribution in real-time.',
      },
      {
        name: 'Simulations',
        icon: 'analytics',
        desc: 'Control center for configuring and running traffic bursts. Set request count (10–500), choose algorithm (Round Robin or Least Connections), toggle AI Auto-Pilot, and view simulation history.',
      },
      {
        name: 'Comparison',
        icon: 'balance',
        desc: 'Side-by-side performance benchmark of Round Robin vs Least Connections. Runs both algorithms with the same load and compares avg response time, distribution evenness, and determines a winner.',
      },
      {
        name: 'System Logs',
        icon: 'receipt_long',
        desc: 'Real-time terminal-style log viewer showing every processed request with timestamps, server assignments, latency values, and status indicators (INFO/WARN/FAIL).',
      },
      {
        name: 'AI Insights',
        icon: 'psychology',
        desc: 'Deep dive into the AI prediction engine. Shows the linear regression telemetry chart, spike detection threshold, model logic flow, and explanation of how predictions work.',
      },
    ],
  },
  {
    id: 'algorithms',
    icon: 'account_tree',
    title: 'ALGORITHMS_EXPLAINED',
    content: 'SmartBalancer implements two load balancing strategies using the Strategy Design Pattern:',
    algos: [
      {
        name: 'Round Robin',
        pattern: 'Strategy Pattern',
        desc: 'Distributes requests sequentially across all servers in circular order. Each server gets an equal share of requests regardless of its current load. Best for uniform workloads where all servers have similar capacity.',
        pros: ['Simple & predictable', 'Even distribution', 'Low overhead'],
        cons: ['Ignores server load', 'Poor for variable workloads'],
      },
      {
        name: 'Least Connections',
        pattern: 'Strategy Pattern',
        desc: 'Routes each request to the server with the fewest active connections. Adapts dynamically to varying server loads and response times. Best for workloads where request processing times vary significantly.',
        pros: ['Load-aware routing', 'Better under variable load', 'Prevents overloading'],
        cons: ['Slightly more overhead', 'Requires connection tracking'],
      },
    ],
  },
  {
    id: 'patterns',
    icon: 'architecture',
    title: 'DESIGN_PATTERNS',
    content: 'The project implements several classic software design patterns:',
    patterns: [
      { name: 'Strategy', file: 'LoadBalancer.js', desc: 'LoadBalancer acts as the Context, holding references to interchangeable RoundRobin and LeastConnections strategy objects. Algorithms can be swapped at runtime.' },
      { name: 'Observer', file: 'MetricsCollector.js', desc: 'MetricsCollector observes every completed request and broadcasts aggregated snapshots via Socket.io. Frontend components subscribe by listening to emitted events.' },
      { name: 'Singleton', file: 'ServerPool.js', desc: 'ServerPool, LoadBalancer, MetricsCollector, and TrafficPredictor are all exported as singleton instances to ensure a single shared state across the application.' },
      { name: 'Adaptive Strategy', file: 'LoadBalancer.js (auto mode)', desc: 'In auto mode, the LoadBalancer consults the TrafficPredictor AI before each request. If a spike is predicted, it auto-switches to Least Connections.' },
      { name: 'MVC', file: 'Overall Architecture', desc: 'Model = Backend data/logic, View = React frontend components, Controller = Express routes + Socket.io events handling user actions.' },
    ],
  },
  {
    id: 'architecture',
    icon: 'dns',
    title: 'SYSTEM_ARCHITECTURE',
    content: 'The application follows a layered architecture with clear separation of concerns:',
    layers: [
      { name: 'Presentation Layer', color: 'text-cyan-400', items: ['React Pages', 'Recharts Visualizations', 'TailwindCSS Styling', 'Socket.io Client'] },
      { name: 'Communication Layer', color: 'text-secondary-container', items: ['REST API (Express Routes)', 'WebSocket (Socket.io)', 'Vite Dev Proxy'] },
      { name: 'Business Logic Layer', color: 'text-primary', items: ['LoadBalancer (Strategy Context)', 'TrafficGenerator (Simulation)', 'TrafficPredictor (AI/ML)', 'MetricsCollector (Observer)'] },
      { name: 'Data Layer', color: 'text-error', items: ['SQLite Database', 'ServerPool (In-Memory)', 'Traffic History', 'Simulation Runs'] },
    ],
  },
];

function SectionPanel({ section }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="glass-panel overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 sm:p-panel-padding hover:bg-white/5 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-cyan-400">{section.icon}</span>
          <h2 className="font-headline-md text-lg sm:text-headline-md text-on-surface">{section.title}</h2>
        </div>
        <span className={`material-symbols-outlined text-neutral-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      {isOpen && (
        <div className="px-4 sm:px-panel-padding pb-4 sm:pb-panel-padding border-t border-outline-variant/20">
          <p className="text-neutral-400 text-sm mt-4 mb-4 leading-relaxed whitespace-pre-line">{section.content}</p>

          {/* Tech stack details */}
          {section.details && (
            <div className="space-y-2 mt-4">
              {section.details.map((d, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 p-2 bg-white/5">
                  <span className="font-label-caps text-cyan-400 min-w-[100px] uppercase">{d.label}</span>
                  <span className="font-data-mono text-neutral-300 text-xs">{d.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Setup steps */}
          {section.steps && (
            <div className="space-y-2 mt-4">
              {section.steps.map((step, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-neutral-950/50 border-l-2 border-cyan-500/40">
                  <span className="font-data-mono text-cyan-400 font-bold shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <div className="flex-1 min-w-0">
                    <code className="text-cyan-300 font-data-mono text-xs block bg-neutral-900 px-2 py-1 rounded mb-1 overflow-x-auto">{step.cmd}</code>
                    <span className="text-neutral-500 text-xs">{step.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Page descriptions */}
          {section.pages && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {section.pages.map((page, i) => (
                <div key={i} className="p-3 bg-white/5 border-l-2 border-cyan-500/30 flex gap-3">
                  <span className="material-symbols-outlined text-cyan-400 shrink-0">{page.icon}</span>
                  <div>
                    <h4 className="font-label-caps font-bold text-on-surface text-sm mb-1">{page.name}</h4>
                    <p className="text-neutral-400 text-xs leading-relaxed">{page.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Algorithm details */}
          {section.algos && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              {section.algos.map((algo, i) => (
                <div key={i} className={`p-4 bg-white/5 border-t-2 ${i === 0 ? 'border-t-cyan-500' : 'border-t-secondary-container'}`}>
                  <h4 className={`font-headline-md text-lg ${i === 0 ? 'text-cyan-400' : 'text-secondary-container'} mb-1`}>{algo.name}</h4>
                  <span className="text-label-caps text-neutral-500 text-[10px]">{algo.pattern}</span>
                  <p className="text-neutral-400 text-xs mt-2 mb-3 leading-relaxed">{algo.desc}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-label-caps text-surface-tint block mb-1">PROS</span>
                      {algo.pros.map((p, j) => (
                        <p key={j} className="text-neutral-400 text-xs flex items-center gap-1">
                          <span className="text-surface-tint">+</span> {p}
                        </p>
                      ))}
                    </div>
                    <div>
                      <span className="text-label-caps text-error block mb-1">CONS</span>
                      {algo.cons.map((c, j) => (
                        <p key={j} className="text-neutral-400 text-xs flex items-center gap-1">
                          <span className="text-error">−</span> {c}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Design patterns */}
          {section.patterns && (
            <div className="space-y-3 mt-4">
              {section.patterns.map((p, i) => (
                <div key={i} className="flex gap-4 p-3 bg-white/5 border-l-2 border-secondary-container/50">
                  <div className="font-data-mono text-secondary-container text-lg font-bold shrink-0">{String(i + 1).padStart(2, '0')}</div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-label-caps font-bold text-on-surface">{p.name}</h4>
                      <span className="text-[10px] text-neutral-500 font-data-mono bg-neutral-900 px-2 py-0.5 rounded">{p.file}</span>
                    </div>
                    <p className="text-neutral-400 text-xs mt-1 leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Architecture layers */}
          {section.layers && (
            <div className="space-y-3 mt-4">
              {section.layers.map((layer, i) => (
                <div key={i} className="p-3 bg-white/5">
                  <h4 className={`font-label-caps font-bold ${layer.color} mb-2`}>{layer.name}</h4>
                  <div className="flex flex-wrap gap-2">
                    {layer.items.map((item, j) => (
                      <span key={j} className="text-xs font-data-mono text-neutral-400 bg-neutral-900/80 px-2 py-1 rounded border border-outline-variant/20">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Instructions() {
  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-label-caps text-primary uppercase">Documentation</span>
          <span className="h-px w-8 bg-outline-variant"></span>
          <span className="text-label-caps text-outline-variant">v2.4</span>
        </div>
        <h1 className="text-2xl sm:text-headline-xl font-headline-xl text-primary leading-none">SMARTBALANCER_GUIDE</h1>
        <p className="text-neutral-500 font-data-mono text-xs mt-2">Complete project documentation, setup instructions, and architecture reference.</p>
      </div>

      {sections.map((section) => (
        <SectionPanel key={section.id} section={section} />
      ))}
    </div>
  );
}
