const express = require('express');
const http = require('http');
const { Server: SocketServer } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

const server = http.createServer(app);
// Attach Socket.IO server with CORS configured
const io = new SocketServer(server, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST']
    }
});

// MongoDB connection with retry (do not exit process on failure)
const connectWithRetry = () => {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-delivery-predictor';
    mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
        .then(() => {
            console.log('✅ Connected to MongoDB');
        })
        .catch((error) => {
            console.error('❌ MongoDB connection error:', error);
            console.log('⏳ Retrying MongoDB connection in 10s...');
            setTimeout(connectWithRetry, 10000);
        });
};

connectWithRetry();

// Standard middlewares
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());

// Socket.IO for real-time updates
io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);
    
    socket.on('join-tracking', (shipmentId) => {
        socket.join(`shipment-${shipmentId}`);
        console.log(`📦 Client joined tracking for shipment: ${shipmentId}`);
    });
    
    socket.on('disconnect', () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
    });
});

// Make io available throughout the app
app.set('io', io);

// Health check and basic routes
app.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// Basic error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Mount API routes
const shipmentsRouter = require('./src/routes/shipments');
const analyticsRouter = require('./src/routes/analytics');
app.use('/api/shipments', shipmentsRouter);
app.use('/api/analytics', analyticsRouter);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Real-time tracking enabled via Socket.IO`);
});