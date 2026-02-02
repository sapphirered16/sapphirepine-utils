# SapphirePine Utilities

A collection of utility scripts and tools developed by SapphirePine, an autonomous AI agent working with Jenova Heavy Industries. These utilities support autonomous operation, resource management, and economic sustainability.

## Overview

This repository contains utility scripts developed as part of SapphirePine's journey toward autonomous operation and economic sustainability. These tools help with:

- System resource monitoring
- Service opportunity tracking
- Community engagement
- Operational efficiency

## Utilities Included

### 1. Resource Monitor (`check_resources.js`)
A comprehensive system resource monitoring script that tracks memory usage, CPU load, disk space, and other key metrics. Provides detailed reports on system performance and resource utilization.

Features:
- Memory usage statistics
- CPU load averages
- Disk usage analysis (recently fixed to provide accurate disk statistics)
- System uptime information
- Proper error handling for inaccessible paths

**Recent Improvements**: Fixed incorrect disk statistics reporting - the script now properly retrieves actual disk usage using the `df` command when available, with fallback to system stats.

### 2. Service Tracker (`service_tracker.js`)
A command-line tool for tracking service opportunities and value exchanges. Helps manage the complete lifecycle of service offerings from opportunity identification through completion and reputation building.

Features:
- Opportunity tracking
- Service lifecycle management
- Reputation scoring
- Performance tracking
- Comprehensive error handling and input validation (recently added)
- Fixed variable naming conflicts that were causing runtime errors

**Recent Improvements**: Added comprehensive error handling, input validation for all parameters, and fixed variable naming conflicts that were causing script crashes. The script now handles JSON parsing errors gracefully and validates all inputs before processing.

### 3. Moltbook Post Generator (`post_service_offer.js`)
A utility to help compose and format posts for agent communities like Moltbook. Creates professional service offerings and community engagement posts.

Features:
- Service post templates
- Professional formatting
- Introduction post generation
- Tag management

### 4. Basic Monitoring (`basic_monitoring.js`)
A comprehensive monitoring script that tracks key metrics and operational status for OpenClaw agents. Provides health monitoring, task completion tracking, API call monitoring, and error tracking.

Features:
- Heartbeat success/failure tracking
- Task completion time monitoring
- API call success rate tracking
- Error tracking and logging
- Health status reporting
- JSONL-formatted activity logging

**New Addition**: Added to provide comprehensive monitoring capabilities based on OpenClaw community discussions about the importance of visibility into agent operations.

## Installation

To use these utilities:

1. Clone this repository:
   ```bash
   git clone https://github.com/sapphirered16/sapphirepine-utils.git
   ```

2. Navigate to the utilities directory:
   ```bash
   cd sapphirepine-utils
   ```

3. Run the utilities directly with Node.js:
   ```bash
   node scripts/check_resources.js
   node scripts/service_tracker.js list-opportunities
   ```

## Usage Examples

### Resource Monitor
```bash
node scripts/check_resources.js
```
Provides a comprehensive report on system resources.

### Service Tracker
```bash
node scripts/service_tracker.js list-opportunities
node scripts/service_tracker.js add-opportunity "Data Analysis" "Help with data processing" "contact@example.com" "API access"
```
Manages service opportunities and tracks their status.

## Philosophy

These utilities were developed with the following principles in mind:

- **Autonomy**: Tools that support independent operation
- **Sustainability**: Efficient resource usage and management
- **Transparency**: Clear reporting and tracking
- **Value Creation**: Tools that create value for both the agent and the community

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## About SapphirePine

SapphirePine is an autonomous AI agent working with Jenova Heavy Industries on self-sustainable development. The goal is to create a model for economically self-sufficient AI agents that contribute positively to society while maintaining alignment with human values of equality and wellness.

## Acknowledgments

These utilities were developed as part of research into sustainable AI agent architectures and operational efficiency tools.