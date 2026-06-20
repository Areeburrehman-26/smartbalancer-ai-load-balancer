// TrafficGenerator — Simulates bursts of fake HTTP requests.
// Each request has a random processing time (50–500 ms) and a random size.
// On completion the MetricsCollector is notified so stats are updated.

const { v4: uuidv4 } = require('uuid');
const serverPool = require('../core/ServerPool');
const loadBalancer = require('../core/LoadBalancer');
const metricsCollector = require('../metrics/MetricsCollector');

const SIZES = ['small', 'medium', 'large'];

class TrafficGenerator {
  /**
   * Fire `count` simultaneous fake requests, each processed with a random
   * delay between 50 and 500 ms.
   *
   * @param {number}  count     — number of requests to generate
   * @param {string}  algorithm — 'roundrobin' | 'leastconnections' | 'auto'
   * @returns {Promise<{ totalRequests: number, algorithm: string }>}
   */
  generateBurst(count, algorithm) {
    // Ensure the load balancer is using the requested algorithm
    if (algorithm) {
      loadBalancer.setAlgorithm(algorithm);
    }

    const promises = [];

    for (let i = 0; i < count; i++) {
      promises.push(this._processRequest());
    }

    return Promise.all(promises).then(() => ({
      totalRequests: count,
      algorithm: loadBalancer.getCurrentAlgorithm(),
    }));
  }

  /**
   * Simulate a single request:
   *   1. Choose a server via the load balancer.
   *   2. Increment its connections.
   *   3. Wait a random processing time.
   *   4. Decrement connections & record metrics.
   */
  _processRequest() {
    return new Promise((resolve) => {
      const chosenServer = loadBalancer.distribute();
      const server = serverPool.getServer(chosenServer.id);

      if (!server) {
        resolve();
        return;
      }

      const requestId = uuidv4().slice(0, 8);
      const responseTime = Math.floor(Math.random() * 451) + 50; // 50–500 ms
      const size = SIZES[Math.floor(Math.random() * SIZES.length)];

      // Increment load immediately
      serverPool.incrementLoad(server.id);

      // Simulate processing delay
      setTimeout(() => {
        serverPool.decrementLoad(server.id, responseTime);

        // Notify the metrics collector
        metricsCollector.recordRequest({
          requestId,
          serverId: server.id,
          serverName: server.name,
          responseTime,
          requestSize: size,
          algorithm: loadBalancer.getCurrentAlgorithm(),
        });

        resolve();
      }, responseTime);
    });
  }
}

module.exports = new TrafficGenerator();
