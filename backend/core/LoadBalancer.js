// DESIGN PATTERN: Strategy (Context)
// LoadBalancer acts as the Strategy Context — it holds a reference to the
// current algorithm (RoundRobin or LeastConnections) and can swap it at runtime.
//
// DESIGN PATTERN: Adaptive Strategy
// In 'auto' mode the LoadBalancer consults the TrafficPredictor AI module.
// If a spike is predicted it automatically switches to Least Connections;
// otherwise it uses Round Robin.

const RoundRobin = require('./RoundRobin');
const LeastConnections = require('./LeastConnections');
const serverPool = require('./ServerPool');

class LoadBalancer {
  constructor() {
    this.strategies = {
      roundrobin: new RoundRobin(),
      leastconnections: new LeastConnections(),
    };
    this.currentAlgorithm = 'roundrobin';
    this.mode = 'roundrobin'; // 'roundrobin' | 'leastconnections' | 'auto'
    this.predictor = null; // injected later to avoid circular deps
    this._onAlgoSwitch = null; // callback for notifying algo switches
  }

  /** Inject the TrafficPredictor instance (called once at startup). */
  setPredictor(predictor) {
    this.predictor = predictor;
  }

  /** Register a callback that fires whenever the algorithm switches. */
  onAlgorithmSwitch(cb) {
    this._onAlgoSwitch = cb;
  }

  /**
   * Set the active algorithm.
   * @param {'roundrobin'|'leastconnections'|'auto'} algo
   */
  setAlgorithm(algo) {
    const previous = this.mode;
    this.mode = algo;

    if (algo === 'auto') {
      // Let distribute() decide per-request
      return { previous, current: 'auto' };
    }

    this.currentAlgorithm = algo;
    return { previous, current: algo };
  }

  /**
   * Pick a server for an incoming request using the active strategy.
   * In 'auto' mode, consult the predictor first.
   * @returns {Object} chosen server reference from the pool
   */
  distribute() {
    const servers = serverPool.getServers();

    if (this.mode === 'auto' && this.predictor) {
      const prediction = this.predictor.predict();
      const shouldUseLc = prediction.spikeWarning || prediction.trend === 'rising';
      const desiredAlgo = shouldUseLc ? 'leastconnections' : 'roundrobin';

      if (desiredAlgo !== this.currentAlgorithm) {
        const from = this.currentAlgorithm;
        this.currentAlgorithm = desiredAlgo;

        if (this._onAlgoSwitch) {
          this._onAlgoSwitch({
            from,
            to: desiredAlgo,
            reason: 'auto-spike-detected',
          });
        }
      }
    }

    const strategy = this.strategies[this.currentAlgorithm];
    return strategy.getNextServer(servers);
  }

  /** Return the human-readable name of the currently active algorithm. */
  getCurrentAlgorithm() {
    return this.mode === 'auto' ? `auto (${this.currentAlgorithm})` : this.currentAlgorithm;
  }

  /** Return the raw mode string. */
  getMode() {
    return this.mode;
  }

  /** Reset strategies' internal state. */
  resetStrategies() {
    Object.values(this.strategies).forEach((s) => s.reset());
  }
}

module.exports = new LoadBalancer();
