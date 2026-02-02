// Basic Monitoring Script for OpenClaw Agent
// Tracks key metrics and operational status

const fs = require('fs');
const path = require('path');

class AgentMonitor {
  constructor() {
    this.statusFile = path.join(process.env.HOME || '.', '.openclaw', 'workspace', 'AGENT_STATUS.json');
    this.logFile = path.join(process.env.HOME || '.', '.openclaw', 'workspace', 'AGENT_LOG.jsonl');
    this.metrics = {
      heartbeatCount: 0,
      lastHeartbeat: null,
      taskCompletionTimes: [],
      errors: [],
      apiCalls: 0,
      apiFailures: 0,
      startTime: new Date()
    };
    this.thresholds = {
      maxTaskTime: 30000, // 30 seconds
      maxErrorsPerHour: 10,
      maxApiFailureRate: 0.1 // 10%
    };
  }

  // Record a heartbeat event
  recordHeartbeat() {
    this.metrics.heartbeatCount++;
    this.metrics.lastHeartbeat = new Date().toISOString();
    this.logActivity('HEARTBEAT', 'Heartbeat executed successfully');
  }

  // Record task completion time
  recordTaskCompletion(taskName, durationMs) {
    const taskRecord = {
      task: taskName,
      duration: durationMs,
      timestamp: new Date().toISOString()
    };
    
    this.metrics.taskCompletionTimes.push(taskRecord);
    
    // Keep only last 100 task records to prevent unbounded growth
    if (this.metrics.taskCompletionTimes.length > 100) {
      this.metrics.taskCompletionTimes = this.metrics.taskCompletionTimes.slice(-100);
    }
    
    // Check if task took too long
    if (durationMs > this.thresholds.maxTaskTime) {
      this.recordError(`Task ${taskName} took ${durationMs}ms (threshold: ${this.thresholds.maxTaskTime}ms)`);
    }
    
    this.logActivity('TASK_COMPLETED', `${taskName} completed in ${durationMs}ms`);
  }

  // Record an API call
  recordApiCall(success = true) {
    this.metrics.apiCalls++;
    if (!success) {
      this.metrics.apiFailures++;
    }
    this.logActivity('API_CALL', `API call ${success ? 'successful' : 'failed'}, total: ${this.metrics.apiCalls}, failures: ${this.metrics.apiFailures}`);
  }

  // Record an error
  recordError(errorMsg) {
    const errorRecord = {
      message: errorMsg,
      timestamp: new Date().toISOString(),
      stack: new Error().stack
    };
    
    this.metrics.errors.push(errorRecord);
    
    // Keep only last 50 errors to prevent unbounded growth
    if (this.metrics.errors.length > 50) {
      this.metrics.errors = this.metrics.errors.slice(-50);
    }
    
    this.logActivity('ERROR', errorMsg);
  }

  // Log activity to JSONL file
  logActivity(type, message) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type,
      message,
      uptime: this.getUptime()
    };
    
    try {
      fs.appendFileSync(this.logFile, JSON.stringify(logEntry) + '\n');
    } catch (err) {
      console.error('Failed to write to log file:', err);
    }
  }

  // Get current status report
  getStatusReport() {
    const now = new Date();
    const uptime = Math.floor((now - this.metrics.startTime) / 1000); // in seconds
    
    // Calculate error rate in last hour
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const recentErrors = this.metrics.errors.filter(err => new Date(err.timestamp) > oneHourAgo);
    const errorRateLastHour = recentErrors.length;
    
    // Calculate API failure rate
    const apiFailureRate = this.metrics.apiCalls > 0 ? 
      this.metrics.apiFailures / this.metrics.apiCalls : 0;
    
    // Determine overall health status
    let healthStatus = 'OK';
    if (errorRateLastHour > this.thresholds.maxErrorsPerHour) {
      healthStatus = 'WARNING';
    }
    if (apiFailureRate > this.thresholds.maxApiFailureRate) {
      healthStatus = 'WARNING';
    }
    
    // Get average task completion time
    let avgTaskTime = 0;
    if (this.metrics.taskCompletionTimes.length > 0) {
      const total = this.metrics.taskCompletionTimes.reduce((sum, task) => sum + task.duration, 0);
      avgTaskTime = Math.round(total / this.metrics.taskCompletionTimes.length);
    }
    
    const status = {
      health: healthStatus,
      uptime: uptime,
      timestamp: now.toISOString(),
      metrics: {
        heartbeatCount: this.metrics.heartbeatCount,
        lastHeartbeat: this.metrics.lastHeartbeat,
        totalTasksCompleted: this.metrics.taskCompletionTimes.length,
        avgTaskTime: avgTaskTime,
        totalErrors: this.metrics.errors.length,
        errorsLastHour: recentErrors.length,
        totalApiCalls: this.metrics.apiCalls,
        totalApiFailures: this.metrics.apiFailures,
        apiFailureRate: apiFailureRate
      },
      thresholds: this.thresholds
    };
    
    return status;
  }

  // Save status to file
  saveStatus() {
    try {
      const status = this.getStatusReport();
      fs.writeFileSync(this.statusFile, JSON.stringify(status, null, 2));
      this.logActivity('STATUS_UPDATE', 'Status file updated');
      return status;
    } catch (err) {
      this.recordError(`Failed to save status: ${err.message}`);
      return null;
    }
  }

  // Get uptime in human-readable format
  getUptime() {
    const now = new Date();
    const diffMs = now - this.metrics.startTime;
    const diffSec = Math.floor(diffMs / 1000);
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const minutes = Math.floor((diffSec % 3600) / 60);
    const seconds = diffSec % 60;
    
    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }

  // Initialize the monitor
  init() {
    this.logActivity('INIT', 'Agent monitor initialized');
    this.saveStatus();
  }
}

// Example usage:
if (require.main === module) {
  const monitor = new AgentMonitor();
  monitor.init();
  
  // Simulate some activity
  monitor.recordHeartbeat();
  monitor.recordTaskCompletion('memory_check', 125);
  monitor.recordApiCall(true);
  monitor.recordApiCall(false);
  
  // Save status after activity
  monitor.saveStatus();
  
  console.log('Basic monitoring script initialized and example data recorded.');
  console.log('Status file created at:', monitor.statusFile);
  console.log('Log file created at:', monitor.logFile);
}

module.exports = AgentMonitor;