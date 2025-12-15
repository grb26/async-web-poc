// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Worker } = require('worker_threads');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve the frontend HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Helper function to run a worker
function runWorker(id, duration) {
    return new Promise((resolve, reject) => {
        const worker = new Worker('./worker.js', {
            workerData: { id, duration } // Pass data to the worker
        });

        // Listen for messages from the worker
        worker.on('message', (data) => {
            resolve(data);
        });

        worker.on('error', reject);
        worker.on('exit', (code) => {
            if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`));
        });
    });
}

// Socket.io Connection Logic
io.on('connection', (socket) => {
    console.log('A user connected');

    // Listen for the "start-calculation" event from the client
    socket.on('start-calculations', async () => {
        console.log('Starting batch of calculations...');
        
        // Let's spawn 5 concurrent calculations
        const tasks = [
            { id: 1, duration: 2000 }, // 2 seconds
            { id: 2, duration: 5000 }, // 5 seconds
            { id: 3, duration: 1000 }, // 1 second
            { id: 4, duration: 3000 }, // 3 seconds
            { id: 5, duration: 4000 }  // 4 seconds
        ];

        // Loop through tasks and spawn a worker for each
        tasks.forEach((task) => {
            // NOTE: We do NOT await here because we want them to run in parallel.
            runWorker(task.id, task.duration)
                .then((result) => {
                    // When a specific worker finishes, send ONLY that result to the client
                    socket.emit('calculation-done', result);
                })
                .catch((err) => {
                    console.error(err);
                });
        });
    });
});

server.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
