// TrafficPredictor — Pure JavaScript linear regression (no libraries).
// Maintains a rolling window of the last 20 traffic readings (requests/sec)
// and predicts future values using ordinary least-squares regression.

class TrafficPredictor {
  constructor() {
    this.history = [];
    this.maxHistory = 20;
  }

  /** Push a new reading (requests per second) into the rolling window. */
  addReading(value) {
    this.history.push(value);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  /**
   * Ordinary least-squares linear regression on the history array.
   * x = index (0 … n-1), y = reading value.
   * Returns { slope, intercept }.
   */
  _linearRegression() {
    const n = this.history.length;
    if (n === 0) return { slope: 0, intercept: 0 };
    if (n === 1) return { slope: 0, intercept: this.history[0] };

    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += this.history[i];
      sumXY += i * this.history[i];
      sumX2 += i * i;
    }

    const denominator = n * sumX2 - sumX * sumX;
    if (denominator === 0) {
      return { slope: 0, intercept: sumY / n };
    }

    const slope = (n * sumXY - sumX * sumY) / denominator;
    const intercept = (sumY - slope * sumX) / n;

    return { slope, intercept };
  }

  /**
   * Predict the next traffic value and return analysis.
   * @returns {{ predictedValue: number, trend: string, spikeWarning: boolean }}
   */
  predict() {
    if (this.history.length < 2) {
      return {
        predictedValue: this.history.length === 1 ? this.history[0] : 0,
        trend: 'stable',
        spikeWarning: false,
      };
    }

    const { slope, intercept } = this._linearRegression();
    const nextIndex = this.history.length;
    const predictedValue = Math.max(0, Math.round((slope * nextIndex + intercept) * 100) / 100);

    // Current average
    const avg = this.history.reduce((a, b) => a + b, 0) / this.history.length;

    // Determine trend
    let trend = 'stable';
    if (slope > 0.5) trend = 'rising';
    else if (slope < -0.5) trend = 'falling';

    // Spike warning: predicted value exceeds 1.5× the current average
    const spikeWarning = predictedValue > avg * 1.5 && avg > 0;

    return { predictedValue, trend, spikeWarning };
  }

  /**
   * Generate an array of the next `n` predicted values for charting.
   * @param {number} n — number of future points to generate
   * @returns {number[]}
   */
  getSmoothPredictions(n = 5) {
    const { slope, intercept } = this._linearRegression();
    const startIndex = this.history.length;
    const predictions = [];

    for (let i = 0; i < n; i++) {
      const val = slope * (startIndex + i) + intercept;
      predictions.push(Math.max(0, Math.round(val * 100) / 100));
    }

    return predictions;
  }

  /** Return the raw history array (copy). */
  getHistory() {
    return [...this.history];
  }

  /** Clear all readings. */
  reset() {
    this.history = [];
  }
}

module.exports = new TrafficPredictor();
