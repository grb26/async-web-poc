// worker.js
const { parentPort, workerData } = require('worker_threads');

// This function simulates a heavy CPU task (e.g., a massive loop)
function complexCalculation(id, duration) {
    const start = Date.now();
    
    // Simulate CPU blockage for 'duration' milliseconds
    while (Date.now() - start < duration) {
        // This loop blocks this specific thread, but NOT the main server
    }

    return `Calculation #${id} finished in ${duration}ms`;
}

// 1. We receive data from the main thread via 'workerData'
const { id, duration } = workerData;

// 2. Perform the heavy lifting
const result = complexCalculation(id, duration);

// 3. Send the result back to the main thread
parentPort.postMessage(result);
