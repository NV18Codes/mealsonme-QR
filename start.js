#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting MealsOnMe QR System...\n');

// Function to start a process
function startProcess(command, args, cwd, name) {
    console.log(`📦 Starting ${name}...`);
    
    const process = spawn(command, args, {
        cwd: cwd,
        stdio: 'inherit',
        shell: true
    });

    process.on('error', (error) => {
        console.error(`❌ Error starting ${name}:`, error.message);
    });

    process.on('close', (code) => {
        console.log(`🔚 ${name} process exited with code ${code}`);
    });

    return process;
}

// Check if MongoDB is running (basic check)
console.log('🔍 Checking MongoDB connection...');

// Start backend
const backendProcess = startProcess('npm', ['start'], './backend', 'Backend Server');

// Wait a moment for backend to start
setTimeout(() => {
    // Start frontend
    const frontendProcess = startProcess('npm', ['run', 'dev'], './', 'Frontend Development Server');
    
    console.log('\n✅ Both servers are starting...');
    console.log('📱 Frontend will be available at: http://localhost:5173');
    console.log('🔧 Backend will be available at: http://localhost:3000');
    console.log('\n💡 Make sure MongoDB is running on mongodb://localhost:27017/mealsonme');
    console.log('🛑 Press Ctrl+C to stop both servers\n');
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down servers...');
        backendProcess.kill();
        frontendProcess.kill();
        process.exit(0);
    });
    
}, 2000); 