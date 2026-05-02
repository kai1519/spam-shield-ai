// In-memory statistics tracker (works without MongoDB)
class StatsTracker {
  constructor() {
    this.predictions = [];
    this.maxHistory = 1000; // Keep last 1000 predictions
  }

  addPrediction(data) {
    this.predictions.push({
      text: data.text,
      prediction: data.prediction,
      label: data.label,
      confidence: data.confidence,
      timestamp: new Date()
    });

    // Keep only last maxHistory predictions
    if (this.predictions.length > this.maxHistory) {
      this.predictions.shift();
    }
  }

  getStats() {
    const total = this.predictions.length;
    const spam = this.predictions.filter(p => p.prediction === 'spam').length;
    const ham = total - spam;
    
    const avgConfidence = total > 0
      ? this.predictions.reduce((sum, p) => sum + p.confidence, 0) / total
      : 0;

    return {
      total,
      spam,
      ham,
      averageConfidence: avgConfidence,
      recentPredictions: this.predictions.slice(-10).reverse()
    };
  }

  getRecentPredictions(limit = 10) {
    return this.predictions.slice(-limit).reverse();
  }

  clear() {
    this.predictions = [];
  }
}

// Singleton instance
const statsTracker = new StatsTracker();

export default statsTracker;
