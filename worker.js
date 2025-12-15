// worker.js
const { parentPort, workerData } = require('worker_threads');

function complexCalculation(id, duration) {
    const start = Date.now();
    const end = start + duration;
    let lastPercentage = 0;

    // We loop until time is up
    while (Date.now() < end) {
        // Calculate current progress
        const elapsed = Date.now() - start;
        const percentage = Math.floor((elapsed / duration) * 100);

        // Only send a message if the percentage changed significantly (e.g., every 10%)
        // This prevents flooding the server with millions of "1%" messages.
        if (percentage > lastPercentage + 10) { 
            lastPercentage = percentage;
            
            // Send a "progress" update
            parentPort.postMessage({ 
                status: 'progress', 
                progress: percentage 
            });
        }
    }

    // Send the final "done" message
    parentPort.postMessage({ 
        status: 'done', 
        result: `Calculation #${id} finished in ${duration}ms` 
    });
}

const { id, duration } = workerData;
complexCalculation(id, duration);