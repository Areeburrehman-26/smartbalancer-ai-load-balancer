// SmartBalancer — Express + Socket.io entry point

require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const apiRoutes = require('./routes/api');
const metricsCollector = require('./metrics/MetricsCollector');
const loadBalancer = require('./core/LoadBalancer');
const trafficPredictor = require('./ai/TrafficPredictor');
const { getDB } = require('./db/database');

const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ──── Express setup ──────────────────────────
const app = express();
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// API routes
app.use('/api', apiRoutes);

// ──── HTTP + Socket.io ───────────────────────
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: FRONTEND_URL,
    methods: ['GET', 'POST'],
  },
});

// Inject Socket.io into the metrics collector (Observer pattern)
metricsCollector.setIO(io);

// Wire the LoadBalancer's auto-switch callback to emit socket events
loadBalancer.setPredictor(trafficPredictor);
loadBalancer.onAlgorithmSwitch((event) => {
  io.emit('algo:switched', event);
});

// Socket.io connection handler
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Send initial state immediately on connect
  socket.emit('metrics:update', metricsCollector.getSnapshot());

  const prediction = trafficPredictor.predict();
  socket.emit('prediction:update', {
    current: 0,
    predicted: prediction.predictedValue,
    trend: prediction.trend,
    spikeWarning: prediction.spikeWarning,
    chartData: {
      history: trafficPredictor.getHistory(),
      predictions: trafficPredictor.getSmoothPredictions(5),
    },
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Start broadcasting metrics every 500ms
metricsCollector.startBroadcasting();

// ──── Initialize DB & start server ───────────
getDB(); // ensures tables are created

server.listen(PORT, () => {
  console.log(`\n  ⚡ SmartBalancer backend running on http://localhost:${PORT}`);
  console.log(`  📡 Socket.io ready`);
  console.log(`  🗄️  SQLite database initialized\n`);
});
