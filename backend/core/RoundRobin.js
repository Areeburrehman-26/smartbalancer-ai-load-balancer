// DESIGN PATTERN: Strategy (Concrete Strategy — Round Robin)
// Implements the Round Robin load-balancing algorithm.
// The LoadBalancer can swap this strategy at runtime.

class RoundRobin {
  constructor() {
    this.currentIndex = 0;
    this.name = 'roundrobin';
  }

  /**
   * Returns the next healthy server in rotation.
   * Skips servers that are marked 'overloaded'.
   * If every server is overloaded, falls back to the one with the fewest connections.
   *
   * @param {Array} servers — array of server objects from ServerPool
   * @returns {Object} chosen server
   */
  getNextServer(servers) {
    const healthy = servers.filter((s) => s.status === 'healthy');

    if (healthy.length === 0) {
      // Fallback: pick the server with the fewest active connections
      return servers.reduce((min, s) =>
        s.activeConnections < min.activeConnections ? s : min
      , servers[0]);
    }

    // Ensure index wraps around
    this.currentIndex = this.currentIndex % healthy.length;
    const chosen = healthy[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % healthy.length;
    return chosen;
  }

  /** Reset internal index (useful when pool is reset). */
  reset() {
    this.currentIndex = 0;
  }
}

module.exports = RoundRobin;
