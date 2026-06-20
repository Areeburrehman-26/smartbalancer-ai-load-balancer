// SocketContext — Provides a single shared Socket.io connection to all components.
// This prevents the issue of multiple socket connections (one per useSocket() call)
// which caused logs and metrics to be fragmented across separate instances.

import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = '/'; // proxied through Vite dev server

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  const [servers, setServers] = useState([]);
  const [metricsData, setMetricsData] = useState({
    totalRequests: 0,
    avgResponseTime: 0,
    requestsPerSecond: 0,
    distribution: {},
  });
  const [prediction, setPrediction] = useState({
    current: 0,
    predicted: 0,
    trend: 'stable',
    spikeWarning: false,
    chartData: { history: [], predictions: [] },
  });
  const [logs, setLogs] = useState([]);
  const [algoSwitchEvent, setAlgoSwitchEvent] = useState(null);
  const [simulationHistory, setSimulationHistory] = useState([]);

  // Fetch initial simulation history from the REST API
  useEffect(() => {
    fetch('/api/history')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setSimulationHistory(data.map(run => ({
            timestamp: run.createdAt || run.created_at || run.timestamp || new Date().toISOString(),
            requestCount: run.requestCount ?? run.request_count ?? 0,
            algorithm: run.algorithm || 'roundrobin',
            avgLatency: run.avgResponseTime ?? run.avg_response_time ?? 0,
          })));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[SmartBalancer] Socket connected:', socket.id);
      setIsConnected(true);
    });
    socket.on('disconnect', () => {
      console.log('[SmartBalancer] Socket disconnected');
      setIsConnected(false);
    });

    socket.on('metrics:update', (data) => {
      setServers(data.servers || []);
      setMetricsData({
        totalRequests: data.totalRequests,
        avgResponseTime: data.avgResponseTime,
        requestsPerSecond: data.requestsPerSecond,
        distribution: data.distribution || {},
      });
    });

    socket.on('prediction:update', (data) => {
      setPrediction(data);
    });

    socket.on('request:log', (entry) => {
      const normalized = {
        id: entry.id || entry.requestId,
        server: entry.serverName || entry.serverId || 'unknown',
        latency: entry.responseTime ?? entry.latency ?? 0,
        clientId: entry.id || entry.requestId || '',
        type: (entry.responseTime ?? entry.latency ?? 0) > 150 ? 'error' : 'success',
        algorithm: entry.algorithm || 'unknown',
        timestamp: entry.timestamp || new Date().toISOString(),
      };

      setLogs((prev) => {
        const next = [...prev, normalized];
        return next.length > 500 ? next.slice(-500) : next;
      });
    });

    socket.on('algo:switched', (event) => {
      setAlgoSwitchEvent(event);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const clearLogs = useCallback(() => setLogs([]), []);

  const refreshHistory = useCallback(() => {
    fetch('/api/history')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setSimulationHistory(data.map(run => ({
            timestamp: run.createdAt || run.created_at || run.timestamp || new Date().toISOString(),
            requestCount: run.requestCount ?? run.request_count ?? 0,
            algorithm: run.algorithm || 'roundrobin',
            avgLatency: run.avgResponseTime ?? run.avg_response_time ?? 0,
          })));
        }
      })
      .catch(() => {});
  }, []);

  const metrics = {
    servers,
    totalRequests: metricsData.totalRequests,
    avgResponseTime: metricsData.avgResponseTime,
    requestsPerSecond: metricsData.requestsPerSecond,
    distribution: metricsData.distribution,
    requestLogs: logs,
    simulationHistory,
    aiPrediction: {
      predictedLoad: prediction.predicted || 0,
      isSpike: prediction.spikeWarning || false,
      trend: prediction.trend || 'stable',
      current: prediction.current || 0,
    },
  };

  const value = {
    metrics,
    servers,
    prediction,
    logs,
    algoSwitchEvent,
    isConnected,
    clearLogs,
    refreshHistory,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export default function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}
