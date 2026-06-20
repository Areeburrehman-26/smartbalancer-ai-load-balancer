// DESIGN PATTERN: Singleton
// ServerPool is a Singleton — only one instance manages all virtual servers.
// The module exports a single shared instance so every part of the app
// references the same pool of servers.

class ServerPool {
  constructor() {
    if (ServerPool._instance) {
      return ServerPool._instance;
    }

    this.servers = [
      { id: 1, name: 'Server-Alpha',   activeConnections: 0, totalHandled: 0, avgResponseTime: 0, status: 'healthy' },
      { id: 2, name: 'Server-Beta',    activeConnections: 0, totalHandled: 0, avgResponseTime: 0, status: 'healthy' },
      { id: 3, name: 'Server-Gamma',   activeConnections: 0, totalHandled: 0, avgResponseTime: 0, status: 'healthy' },
      { id: 4, name: 'Server-Delta',   activeConnections: 0, totalHandled: 0, avgResponseTime: 0, status: 'healthy' },
      { id: 5, name: 'Server-Epsilon', activeConnections: 0, totalHandled: 0, avgResponseTime: 0, status: 'healthy' },
    ];

    // Running totals used for computing rolling avgResponseTime per server
    this._totalResponseTime = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    ServerPool._instance = this;
  }

  /** Return a deep copy of every server's current state. */
  getServers() {
    return this.servers.map((s) => ({ ...s }));
  }

  /** Return a single server by id (reference — internal use). */
  getServer(id) {
    return this.servers.find((s) => s.id === id) || null;
  }

  /** Increment active connections for a server; update status. */
  incrementLoad(id) {
    const server = this.getServer(id);
    if (!server) return;
    server.activeConnections += 1;
    server.status = server.activeConnections > 10 ? 'overloaded' : 'healthy';
  }

  /** Decrement active connections for a server; update status and stats. */
  decrementLoad(id, responseTime = 0) {
    const server = this.getServer(id);
    if (!server) return;
    server.activeConnections = Math.max(0, server.activeConnections - 1);
    server.totalHandled += 1;

    // Rolling average response time
    this._totalResponseTime[id] += responseTime;
    server.avgResponseTime = Math.round(this._totalResponseTime[id] / server.totalHandled);

    server.status = server.activeConnections > 10 ? 'overloaded' : 'healthy';
  }

  /** Reset every server back to zero state. */
  resetAll() {
    this.servers.forEach((s) => {
      s.activeConnections = 0;
      s.totalHandled = 0;
      s.avgResponseTime = 0;
      s.status = 'healthy';
    });
    this._totalResponseTime = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  }
}

// Export the singleton instance
const pool = new ServerPool();
module.exports = pool;
