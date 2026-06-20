// DESIGN PATTERN: Strategy (Concrete Strategy — Least Connections)
// Picks the healthy server with the fewest active connections.
// More adaptive under uneven load than Round Robin.

class LeastConnections {
  constructor() {
    this.name = 'leastconnections';
  }

  /**
   * Returns the healthy server with the lowest activeConnections count.
   * If all servers are overloaded, picks the one with the fewest connections anyway.
   *
   * @param {Array} servers — array of server objects from ServerPool
   * @returns {Object} chosen server
   */
  getNextServer(servers) {
    const healthy = servers.filter((s) => s.status === 'healthy');

    const pool = healthy.length > 0 ? healthy : servers;

    return pool.reduce((min, s) =>
      s.activeConnections < min.activeConnections ? s : min
    , pool[0]);
  }

  /** No internal state to reset, but kept for interface parity. */
  reset() {}
}

module.exports = LeastConnections;
