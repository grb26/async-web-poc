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
function runWorker(id, duration, socket) {
    return new Promise((resolve, reject) => {
        const worker = new Worker('./worker.js', {
            workerData: { id, duration }
        });

        worker.on('message', (msg) => {
            if (msg.status === 'progress') {
                // If it's just progress, forward it to the browser immediately
                socket.emit('worker-progress', { id: id, progress: msg.progress });
            } 
            else if (msg.status === 'done') {
                // If it's done, resolve the promise so the server knows it finished
                socket.emit('calculation-done', { id: id, result: msg.result });
                resolve(msg.result);
            }
        });

        worker.on('error', reject);
        worker.on('exit', (code) => {
            if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`));
        });
    });
}

io.on('connection', (socket) => {
    console.log('A user connected');

    socket.on('start-calculations', async () => {
        const tasks = [
            { id: 1, duration: 3000 },
            { id: 2, duration: 6000 },
            { id: 3, duration: 2000 },
            { id: 4, duration: 5000 },
            { id: 5, duration: 4000 }
        ];

        tasks.forEach((task) => {
            // Pass the 'socket' object into the function so we can emit events from inside
            runWorker(task.id, task.duration, socket)
                .then((result) => {
                    socket.emit('calculation-done', result);
                })
                .catch(console.error);
        });
    });
});

server.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
