const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const connectDB = require('./config/db');
const { getJwtSecret } = require('./middleware/auth');

dotenv.config();

function getCorsOptions() {
    const allowedOrigin = process.env.CORS_ORIGIN;
    if (!allowedOrigin || allowedOrigin === '*') {
        return { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] };
    }
    const origins = allowedOrigin.split(',').map((o) => o.trim()).filter(Boolean);
    return { origin: origins, methods: ['GET', 'POST', 'PUT', 'DELETE'] };
}

function createServerApp() {
    const app = express();
    const server = http.createServer(app);
    const corsOptions = getCorsOptions();
    const io = new Server(server, { cors: corsOptions });

    app.use(cors(corsOptions));
    app.use(express.json());

    app.get('/api/health', (_req, res) => {
        res.json({ status: 'ok' });
    });

    app.use('/api/auth', require('./routes/auth'));
    app.use('/api/jobs', require('./routes/jobs'));
    app.use('/api/applications', require('./routes/applications'));
    app.use('/api/messages', require('./routes/messages'));
    app.use('/api/ratings', require('./routes/ratings'));
    app.use('/api/analytics', require('./routes/analytics'));

    io.use((socket, next) => {
        const token = socket.handshake.auth?.token;
        if (!token) {
            return next(new Error('Authentication token required'));
        }
        try {
            const decoded = jwt.verify(token, getJwtSecret());
            socket.data.userId = decoded.id;
            return next();
        } catch (_err) {
            return next(new Error('Invalid authentication token'));
        }
    });

    io.on('connection', (socket) => {
        const authenticatedUserId = socket.data.userId;
        if (authenticatedUserId) {
            socket.join(String(authenticatedUserId));
        }

        socket.on('sendMessage', (data) => {
            if (!data || !data.receiverId || !data.message || !authenticatedUserId) {
                return;
            }
            io.to(String(data.receiverId)).emit('receiveMessage', {
                senderId: authenticatedUserId,
                receiverId: String(data.receiverId),
                message: String(data.message),
                createdAt: new Date(),
            });
        });
    });

    app.set('socketio', io);
    return { app, server, io };
}

if (require.main === module) {
    getJwtSecret();
    connectDB();
    const { server } = createServerApp();
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = { createServerApp };
