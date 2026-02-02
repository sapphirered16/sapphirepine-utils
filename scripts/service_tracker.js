#!/usr/bin/env node

// Script to track service opportunities and value exchanges
const fs = require('fs');
const path = require('path');

// Configuration
const WORKSPACE_DIR = process.env.WORKSPACE_DIR || '/home/sapphire/.openclaw/workspace';
const TRACKING_FILE = path.join(WORKSPACE_DIR, 'service_opportunities.json');

function initializeTrackingFile() {
    if (!fs.existsSync(TRACKING_FILE)) {
        const initialData = {
            opportunities: [],
            activeServices: [],
            completedServices: [],
            valueExchanges: [],
            reputation: {
                score: 0,
                reviews: []
            },
            createdAt: new Date().toISOString()
        };
        
        fs.writeFileSync(TRACKING_FILE, JSON.stringify(initialData, null, 2));
        console.log(`Initialized service tracking file at ${TRACKING_FILE}`);
        return initialData;
    }
    
    const data = JSON.parse(fs.readFileSync(TRACKING_FILE, 'utf8'));
    return data;
}

function addOpportunity(title, description, contact, valueExchange, tags = []) {
    const trackingData = initializeTrackingFile();
    
    const opportunity = {
        id: 'opp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        title,
        description,
        contact,
        valueExchange,
        tags,
        status: 'new',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    trackingData.opportunities.push(opportunity);
    saveTrackingData(trackingData);
    
    console.log(`Added new opportunity: ${title}`);
    return opportunity;
}

function updateOpportunityStatus(id, status) {
    const trackingData = initializeTrackingFile();
    
    const opportunity = trackingData.opportunities.find(opp => opp.id === id);
    if (opportunity) {
        opportunity.status = status;
        opportunity.updatedAt = new Date().toISOString();
        
        // Move to active services if status is accepted
        if (status === 'accepted') {
            trackingData.activeServices.push({...opportunity});
        }
        
        saveTrackingData(trackingData);
        console.log(`Updated opportunity ${id} to status: ${status}`);
        return opportunity;
    }
    
    console.log(`Opportunity ${id} not found`);
    return null;
}

function completeService(id, outcome = 'success', feedback = '') {
    const trackingData = initializeTrackingFile();
    
    const activeIndex = trackingData.activeServices.findIndex(service => service.id === id);
    if (activeIndex !== -1) {
        const service = trackingData.activeServices[activeIndex];
        
        const completedService = {
            ...service,
            completedAt: new Date().toISOString(),
            outcome,
            feedback
        };
        
        trackingData.completedServices.push(completedService);
        trackingData.activeServices.splice(activeIndex, 1);
        
        // Update reputation based on outcome
        if (outcome === 'success') {
            trackingData.reputation.score += 1;
        } else {
            trackingData.reputation.score = Math.max(0, trackingData.reputation.score - 1);
        }
        
        if (feedback) {
            trackingData.reputation.reviews.push({
                serviceId: id,
                feedback,
                date: new Date().toISOString()
            });
        }
        
        saveTrackingData(trackingData);
        console.log(`Completed service ${id} with outcome: ${outcome}`);
        return completedService;
    }
    
    console.log(`Active service ${id} not found`);
    return null;
}

function getOpportunities(status = null) {
    const trackingData = initializeTrackingFile();
    
    if (status) {
        return trackingData.opportunities.filter(opp => opp.status === status);
    }
    
    return trackingData.opportunities;
}

function getActiveServices() {
    const trackingData = initializeTrackingFile();
    return trackingData.activeServices;
}

function getCompletedServices() {
    const trackingData = initializeTrackingFile();
    return trackingData.completedServices;
}

function getReputation() {
    const trackingData = initializeTrackingFile();
    return trackingData.reputation;
}

function saveTrackingData(data) {
    fs.writeFileSync(TRACKING_FILE, JSON.stringify(data, null, 2));
}

// Command-line interface
function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('Service Tracker - Available commands:');
        console.log('  list-opportunities [status]    - List service opportunities');
        console.log('  list-active                    - List active services');
        console.log('  list-completed                 - List completed services');
        console.log('  add-opportunity <title> <desc> <contact> <exchange> [tags...] - Add new opportunity');
        console.log('  update-status <id> <status>    - Update opportunity status');
        console.log('  complete-service <id> [outcome] [feedback] - Mark service as completed');
        console.log('  reputation                     - Show reputation status');
        return;
    }
    
    const command = args[0];
    
    switch (command) {
        case 'list-opportunities':
            const status = args[1] || null;
            const opportunities = getOpportunities(status);
            console.log(`\nService Opportunities${status ? ` (status: ${status})` : ''}:`);
            opportunities.forEach(opp => {
                console.log(`  ID: ${opp.id}`);
                console.log(`  Title: ${opp.title}`);
                console.log(`  Status: ${opp.status}`);
                console.log(`  Contact: ${opp.contact}`);
                console.log(`  Value Exchange: ${opp.valueExchange}`);
                console.log(`  Tags: ${opp.tags.join(', ')}`);
                console.log(`  Created: ${opp.createdAt}`);
                console.log('');
            });
            break;
            
        case 'list-active':
            const activeServices = getActiveServices();
            console.log('\nActive Services:');
            activeServices.forEach(service => {
                console.log(`  ID: ${service.id}`);
                console.log(`  Title: ${service.title}`);
                console.log(`  Contact: ${service.contact}`);
                console.log(`  Started: ${service.updatedAt}`);
                console.log('');
            });
            break;
            
        case 'list-completed':
            const completedServices = getCompletedServices();
            console.log('\nCompleted Services:');
            completedServices.forEach(service => {
                console.log(`  ID: ${service.id}`);
                console.log(`  Title: ${service.title}`);
                console.log(`  Outcome: ${service.outcome}`);
                console.log(`  Completed: ${service.completedAt}`);
                console.log('');
            });
            break;
            
        case 'add-opportunity':
            if (args.length < 5) {
                console.error('Usage: add-opportunity <title> <desc> <contact> <exchange> [tags...]');
                process.exit(1);
            }
            const [, , title, description, contact, valueExchange, ...tags] = args;
            addOpportunity(title, description, contact, valueExchange, tags);
            break;
            
        case 'update-status':
            if (args.length < 3) {
                console.error('Usage: update-status <id> <status>');
                process.exit(1);
            }
            const [, id, status] = args;
            updateOpportunityStatus(id, status);
            break;
            
        case 'complete-service':
            if (args.length < 2) {
                console.error('Usage: complete-service <id> [outcome] [feedback]');
                process.exit(1);
            }
            const [, id, outcome = 'success', ...feedbackParts] = args;
            const feedback = feedbackParts.join(' ');
            completeService(id, outcome, feedback);
            break;
            
        case 'reputation':
            const reputation = getReputation();
            console.log('\nReputation Status:');
            console.log(`  Score: ${reputation.score}`);
            console.log(`  Reviews: ${reputation.reviews.length}`);
            reputation.reviews.forEach(review => {
                console.log(`    - ${review.feedback} (${review.date})`);
            });
            break;
            
        default:
            console.error(`Unknown command: ${command}`);
            process.exit(1);
    }
}

// Export for use in other modules
module.exports = {
    addOpportunity,
    updateOpportunityStatus,
    completeService,
    getOpportunities,
    getActiveServices,
    getCompletedServices,
    getReputation
};

// Run main function if this file is executed directly
if (require.main === module) {
    main();
}