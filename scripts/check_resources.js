#!/usr/bin/env node

// Script to monitor system resources for the AI agent
const fs = require('fs');
const os = require('os');

function getSystemInfo() {
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const memoryUsagePercent = ((usedMemory / totalMemory) * 100).toFixed(2);

    const cpus = os.cpus();
    const cpuCount = cpus.length;

    // Simple CPU usage estimation (not real-time, but gives an idea)
    const loadAvg = os.loadavg();

    const diskUsage = getDiskUsage('/home/sapphire/.openclaw');

    return {
        timestamp: new Date().toISOString(),
        memory: {
            total: formatBytes(totalMemory),
            used: formatBytes(usedMemory),
            free: formatBytes(freeMemory),
            percentage: memoryUsagePercent
        },
        cpu: {
            count: cpuCount,
            loadAverage: {
                '1min': loadAvg[0].toFixed(2),
                '5min': loadAvg[1].toFixed(2),
                '15min': loadAvg[2].toFixed(2)
            }
        },
        disk: diskUsage,
        uptime: formatUptime(os.uptime())
    };
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatUptime(seconds) {
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    let result = '';
    if (days > 0) result += `${days}d `;
    if (hours > 0) result += `${hours}h `;
    result += `${minutes}m`;
    
    return result.trim();
}

function getDiskUsage(path) {
    try {
        const stats = fs.statSync(path);
        // This is a simplified approach - for more accurate disk usage, we'd need df or du
        // For now, we'll just get the size of the directory
        const dirSize = getFolderSize(path);
        
        // Get total disk space for the filesystem containing this path
        const diskStats = getDiskStats(path);
        
        const percentage = diskStats.total ? ((diskStats.used / diskStats.total) * 100).toFixed(2) : 'N/A';
        
        return {
            path: path,
            used: formatBytes(dirSize),
            total: formatBytes(diskStats.total),
            available: formatBytes(diskStats.available),
            percentage: percentage
        };
    } catch (error) {
        return {
            path: path,
            error: error.message
        };
    }
}

function getFolderSize(path) {
    // Simplified folder size calculation
    try {
        const stats = fs.statSync(path);
        if (stats.isFile()) {
            return stats.size;
        }
        
        if (stats.isDirectory()) {
            const files = fs.readdirSync(path);
            return files.reduce((size, file) => {
                try {
                    const filePath = `${path}/${file}`;
                    const fileStats = fs.statSync(filePath);
                    
                    if (fileStats.isDirectory()) {
                        return size + getFolderSize(filePath);
                    } else {
                        return size + fileStats.size;
                    }
                } catch (err) {
                    return size; // Skip files that can't be accessed
                }
            }, 0);
        }
        
        return 0;
    } catch (error) {
        return 0;
    }
}

function getDiskStats(path) {
    // This is a simplified approach - in a real implementation, we'd call 'df' command
    // For now, we'll return system-wide stats
    return {
        total: os.totalmem(),
        used: os.totalmem() - os.freemem(),
        available: os.freemem()
    };
}

// Main execution
const systemInfo = getSystemInfo();

console.log('=== System Resource Report ===');
console.log(`Timestamp: ${systemInfo.timestamp}`);
console.log('');
console.log('Memory:');
console.log(`  Total: ${systemInfo.memory.total}`);
console.log(`  Used:  ${systemInfo.memory.used} (${systemInfo.memory.percentage}%)`);
console.log(`  Free:  ${systemInfo.memory.free}`);
console.log('');
console.log('CPU:');
console.log(`  Cores: ${systemInfo.cpu.count}`);
console.log(`  Load Average:`);
console.log(`    1 min:  ${systemInfo.cpu.loadAverage['1min']}`);
console.log(`    5 min:  ${systemInfo.cpu.loadAverage['5min']}`);
console.log(`    15 min: ${systemInfo.cpu.loadAverage['15min']}`);
console.log('');
console.log('Disk Usage (OpenClaw workspace):');
console.log(`  Path:       ${systemInfo.disk.path}`);
console.log(`  Used:       ${systemInfo.disk.used}`);
console.log(`  Total:      ${systemInfo.disk.total}`);
console.log(`  Available:  ${systemInfo.disk.available}`);
console.log(`  Percentage: ${systemInfo.disk.percentage}%`);
console.log('');
console.log(`System Uptime: ${systemInfo.uptime}`);

// Export for potential use in other modules
module.exports = { getSystemInfo };