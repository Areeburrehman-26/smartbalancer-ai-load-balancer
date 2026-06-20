// DESIGN PATTERN: Observer
// MetricsCollector observes every completed request and broadcasts
// aggregated snapshots to all connected Socket.io clients every 500 ms.
// Components subscribe by listening to the emitted socket events.

const serverPool = require('../core/ServerPool');

class MetricsCollector {
  constructor() {
    this.io = null; // Socket.io server instance, injected at startup
    this.totalRequests = 0;
    this.totalResponseTime = 0;
    this.requestsInWindow = 0; // requests received in the current 1-second window
    this.requestsPerSecond = 0;
    this.requestLog = []; // last 100 request log entries
    this.maxLog = 100;

    // Per-algorithm stats for comparison
    this.algoStats = {
      roundrobin: { totalRequests: 0, totalResponseTime: 0, distribution: {} },
      leastconnections: { totalRequests: 0, totalResponseTime: 0, distribution: {} },
    };

    // RPS tracker — reset every second
    this._startRpsTracker();
  }

  /** Inject the Socket.io server so we can emit events. */
  setIO(io) {
    this.io = io;
  }

  /**
   * Record a completed request.
   * Called by TrafficGenerator after each simulated request finishes.
   */
  recordRequest({ requestId, serverId, serverName, responseTime, requestSize, algorithm }) {
    this.totalRequests += 1;
    this.totalResponseTime += responseTime;
    this.requestsInWindow += 1;

    // Identify base algo name for stats bucketing
    const algoKey = algorithm.includes('leastconnections') ? 'leastconnections' : 'roundrobin';
    const stats = this.algoStats[algoKey];
    if (stats) {
      stats.totalRequests += 1;
      stats.totalResponseTime += responseTime;
      stats.distribution[serverId] = (stats.distribution[serverId] || 0) + 1;
    }

    // Build log entry
    const entry = {
      id: requestId,
      serverId,
      serverName,
      responseTime,
      requestSize,
      algorithm,
      timestamp: new Date().toISOString(),
    };

    this.requestLog.push(entry);
    if (this.requestLog.length > this.maxLog) {
      this.requestLog.shift();
    }

    // Emit individual request log event
    if (this.io) {
      this.io.emit('request:log', entry);
    }
  }

  /** Build a full metrics snapshot. */
  getSnapshot() {
    const servers = serverPool.getServers();
    const distribution = {};
    servers.forEach((s) => {
      distribution[s.id] = s.totalHandled;
    });

    return {
      servers,
      totalRequests: this.totalRequests,
      avgResponseTime: this.totalRequests > 0
        ? Math.round(this.totalResponseTime / this.totalRequests)
        : 0,
      requestsPerSecond: this.requestsPerSecond,
      distribution,
    };
  }

  /**
   * Compare Round Robin vs Least Connections stats.
   * Returns an analysis object with winner determination.
   */
  compareAlgos() {
    const rr = this.algoStats.roundrobin;
    const lc = this.algoStats.leastconnections;

    const rrAvg = rr.totalRequests > 0 ? Math.round(rr.totalResponseTime / rr.totalRequests) : 0;
    const lcAvg = lc.totalRequests > 0 ? Math.round(lc.totalResponseTime / lc.totalRequests) : 0;

    const rrEvenness = this._distributionEvenness(rr.distribution);
    const lcEvenness = this._distributionEvenness(lc.distribution);

    const rrMax = Math.max(0, ...Object.values(rr.distribution));
    const lcMax = Math.max(0, ...Object.values(lc.distribution));

    // Higher score = worse
    const rrScore = rrAvg + (1 - rrEvenness) * 100 + rrMax * 0.1;
    const lcScore = lcAvg + (1 - lcEvenness) * 100 + lcMax * 0.1;

    const winner = rr.totalRequests === 0 && lc.totalRequests === 0
      ? 'none'
      : rrScore <= lcScore ? 'roundrobin' : 'leastconnections';

    return {
      roundrobin: {
        totalRequests: rr.totalRequests,
        avgResponseTime: rrAvg,
        maxServerLoad: rrMax,
        distributionScore: rrEvenness,
        distribution: { ...rr.distribution },
      },
      leastconnections: {
        totalRequests: lc.totalRequests,
        avgResponseTime: lcAvg,
        maxServerLoad: lcMax,
        distributionScore: lcEvenness,
        distribution: { ...lc.distribution },
      },
      winner,
    };
  }

  /** Compute distribution evenness (0 = uneven, 1 = perfectly even). */
  _distributionEvenness(dist) {
    const values = Object.values(dist);
    if (values.length === 0) return 1;
    const total = values.reduce((a, b) => a + b, 0);
    if (total === 0) return 1;
    const ideal = total / 5; // 5 servers
    const deviation = values.reduce((sum, v) => sum + Math.abs(v - ideal), 0);
    return Math.max(0, Math.round((1 - deviation / (2 * total)) * 100) / 100);
  }

  /** Start emitting snapshots every 500ms. */
  startBroadcasting() {
    this._broadcastInterval = setInterval(() => {
      if (this.io) {
        this.io.emit('metrics:update', this.getSnapshot());
      }
    }, 500);
  }

  /** Track requests-per-second: count requests in 1-second windows. */
  _startRpsTracker() {
    setInterval(() => {
      this.requestsPerSecond = this.requestsInWindow;
      this.requestsInWindow = 0;
    }, 1000);
  }

  /** Reset all collected metrics. */
  reset() {
    this.totalRequests = 0;
    this.totalResponseTime = 0;
    this.requestsPerSecond = 0;
    this.requestsInWindow = 0;
    this.requestLog = [];
    this.algoStats = {
      roundrobin: { totalRequests: 0, totalResponseTime: 0, distribution: {} },
      leastconnections: { totalRequests: 0, totalResponseTime: 0, distribution: {} },
    };
  }
}

module.exports = new MetricsCollector();
