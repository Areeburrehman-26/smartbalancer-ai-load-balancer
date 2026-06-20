// REST API routes for SmartBalancer.

const express = require('express');
const router = express.Router();

const serverPool = require('../core/ServerPool');
const loadBalancer = require('../core/LoadBalancer');
const trafficGenerator = require('../simulation/TrafficGenerator');
const trafficPredictor = require('../ai/TrafficPredictor');
const metricsCollector = require('../metrics/MetricsCollector');
const db = require('../db/database');

// ────────────────────────────────────────────
// POST /api/simulate — start a traffic burst (legacy)
// ────────────────────────────────────────────
router.post('/simulate', async (req, res) => {
  try {
    const { algorithm = 'roundrobin', requestCount = 100 } = req.body;
    const count = Math.min(Math.max(Number(requestCount) || 100, 1), 500);

    // Record a traffic reading before the burst
    const rps = metricsCollector.requestsPerSecond || count;
    trafficPredictor.addReading(rps);

    const prediction = trafficPredictor.predict();

    // Emit prediction update
    if (metricsCollector.io) {
      metricsCollector.io.emit('prediction:update', {
        current: rps,
        predicted: prediction.predictedValue,
        trend: prediction.trend,
        spikeWarning: prediction.spikeWarning,
        chartData: {
          history: trafficPredictor.getHistory(),
          predictions: trafficPredictor.getSmoothPredictions(5),
        },
      });
    }

    // Save traffic reading to DB
    db.saveTrafficReading({
      requestsPerSecond: rps,
      predictedValue: prediction.predictedValue,
    });

    // Run the simulation burst
    const result = await trafficGenerator.generateBurst(count, algorithm);

    // Gather final snapshot & save run
    const snapshot = metricsCollector.getSnapshot();
    db.saveRun({
      algorithm: result.algorithm,
      requestCount: count,
      avgResponseTime: snapshot.avgResponseTime,
      distribution: snapshot.distribution,
    });

    res.json({
      success: true,
      algorithm: result.algorithm,
      requestCount: count,
      snapshot,
      prediction,
    });
  } catch (err) {
    console.error('Simulate error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────
// POST /api/simulate/burst — new endpoint used by Stitch UI
// ────────────────────────────────────────────
router.post('/simulate/burst', async (req, res) => {
  try {
    const { count = 100 } = req.body;
    const requestCount = Math.min(Math.max(Number(count) || 100, 1), 500);

    // Record a traffic reading before the burst
    const rps = metricsCollector.requestsPerSecond || requestCount;
    trafficPredictor.addReading(rps);

    const prediction = trafficPredictor.predict();

    // Emit prediction update
    if (metricsCollector.io) {
      metricsCollector.io.emit('prediction:update', {
        current: rps,
        predicted: prediction.predictedValue,
        trend: prediction.trend,
        spikeWarning: prediction.spikeWarning,
        chartData: {
          history: trafficPredictor.getHistory(),
          predictions: trafficPredictor.getSmoothPredictions(5),
        },
      });
    }

    // Save traffic reading to DB
    db.saveTrafficReading({
      requestsPerSecond: rps,
      predictedValue: prediction.predictedValue,
    });

    // Run the simulation burst using current algorithm
    const result = await trafficGenerator.generateBurst(requestCount, loadBalancer.getMode());

    // Gather final snapshot & save run
    const snapshot = metricsCollector.getSnapshot();
    db.saveRun({
      algorithm: result.algorithm,
      requestCount,
      avgResponseTime: snapshot.avgResponseTime,
      distribution: snapshot.distribution,
    });

    res.json({
      success: true,
      algorithm: result.algorithm,
      requestCount,
      snapshot,
      prediction,
    });
  } catch (err) {
    console.error('Simulate burst error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────
// POST /api/algorithm — switch algorithm live (legacy)
// ────────────────────────────────────────────
router.post('/algorithm', (req, res) => {
  const { algorithm } = req.body;
  if (!['roundrobin', 'leastconnections', 'auto'].includes(algorithm)) {
    return res.status(400).json({ error: 'Invalid algorithm. Use roundrobin, leastconnections, or auto.' });
  }

  const result = loadBalancer.setAlgorithm(algorithm);

  // Broadcast algo switch
  if (metricsCollector.io) {
    metricsCollector.io.emit('algo:switched', {
      from: result.previous,
      to: result.current,
      reason: 'manual',
    });
  }

  res.json({ success: true, ...result });
});

// ────────────────────────────────────────────
// POST /api/balancer/strategy/:algo — new endpoint for Stitch UI
// ────────────────────────────────────────────
router.post('/balancer/strategy/:algo', (req, res) => {
  const { algo } = req.params;
  const algoMap = {
    'RoundRobin': 'roundrobin',
    'LeastConnections': 'leastconnections',
    'auto': 'auto',
    'roundrobin': 'roundrobin',
    'leastconnections': 'leastconnections',
  };

  const mapped = algoMap[algo];
  if (!mapped) {
    return res.status(400).json({ error: `Invalid algorithm: ${algo}` });
  }

  const result = loadBalancer.setAlgorithm(mapped);

  if (metricsCollector.io) {
    metricsCollector.io.emit('algo:switched', {
      from: result.previous,
      to: result.current,
      reason: 'manual',
    });
  }

  res.json({ success: true, ...result });
});

// ────────────────────────────────────────────
// POST /api/balancer/mode/:mode — toggle auto/manual
// ────────────────────────────────────────────
router.post('/balancer/mode/:mode', (req, res) => {
  const { mode } = req.params;

  let algo;
  if (mode === 'auto') {
    algo = 'auto';
  } else {
    // manual — revert to roundrobin
    algo = 'roundrobin';
  }

  const result = loadBalancer.setAlgorithm(algo);

  if (metricsCollector.io) {
    metricsCollector.io.emit('algo:switched', {
      from: result.previous,
      to: result.current,
      reason: mode === 'auto' ? 'auto-enabled' : 'manual-override',
    });
  }

  res.json({ success: true, mode, ...result });
});

// ────────────────────────────────────────────
// GET /api/servers — current server states
// ────────────────────────────────────────────
router.get('/servers', (_req, res) => {
  res.json(serverPool.getServers());
});

// ────────────────────────────────────────────
// GET /api/metrics — current metrics snapshot
// ────────────────────────────────────────────
router.get('/metrics', (_req, res) => {
  res.json(metricsCollector.getSnapshot());
});

// ────────────────────────────────────────────
// GET /api/history — last 20 simulation runs
// ────────────────────────────────────────────
router.get('/history', (_req, res) => {
  res.json(db.getRuns(20));
});

// ────────────────────────────────────────────
// GET /api/prediction — current prediction + next 5 values
// ────────────────────────────────────────────
router.get('/prediction', (_req, res) => {
  const prediction = trafficPredictor.predict();
  const futureValues = trafficPredictor.getSmoothPredictions(5);
  const history = trafficPredictor.getHistory();

  res.json({
    ...prediction,
    futureValues,
    history,
  });
});

// ────────────────────────────────────────────
// POST /api/reset — reset all servers to 0
// ────────────────────────────────────────────
router.post('/reset', (_req, res) => {
  serverPool.resetAll();
  loadBalancer.resetStrategies();
  metricsCollector.reset();
  trafficPredictor.reset();

  // Broadcast updated state
  if (metricsCollector.io) {
    metricsCollector.io.emit('metrics:update', metricsCollector.getSnapshot());
  }

  res.json({ success: true, message: 'All servers and metrics reset.' });
});

// ────────────────────────────────────────────
// GET /api/comparison — compare RR vs LC
// ────────────────────────────────────────────
router.get('/comparison', (_req, res) => {
  res.json(metricsCollector.compareAlgos());
});

module.exports = router;
