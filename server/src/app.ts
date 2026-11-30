import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import os from 'os';
import { Server as SocketIOServer } from 'socket.io';
import { ENV } from './config/env.js';
import { setupWebSocket } from './websocket/socketHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';

import authRoutes from './routes/auth.routes.js';
import fileRoutes from './routes/file.routes.js';
import qrRoutes from './routes/qr.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import adminRoutes from './routes/admin.routes.js';
import v1Routes from './routes/v1.routes.js';
import { PostgresDatabase } from './database/postgres.js';

const app = express();
const server = http.createServer(app);

// Initialize database connection
PostgresDatabase.init().catch(console.error);

// Helper function to detect local network IP (IPv4)
export function getLocalIp(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// WebSocket Setup
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  },
});
setupWebSocket(io);

// Security & Global Middlewares
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Apply rate limiting to API routes
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/v1', v1Routes);

// Health & System Network Info endpoint
app.get('/api/health', (_req, res) => {
  const localIp = getLocalIp();
  res.json({
    status: 'OK',
    service: 'BlinkSend Engine',
    database: PostgresDatabase.status,
    localIp,
    lanClientUrl: `http://${localIp}:5173`,
    timestamp: new Date().toISOString(),
  });
});

// Serve frontend build in production if available
const clientBuildPath = path.join(process.cwd(), '../client/dist');
app.use(express.static(clientBuildPath));
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('BlinkSend Backend Server is active.');
    }
  });
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(Number(ENV.PORT), '0.0.0.0', () => {
    const localIp = getLocalIp();
    console.log(`🚀 [BlinkSend Server] Running on http://localhost:${ENV.PORT}`);
    console.log(`📡 [LAN Access] Phones on Wi-Fi can connect via http://${localIp}:${ENV.PORT}`);
    console.log(`⚡ [WebSocket] Active and listening for live QR scans on 0.0.0.0`);
  });
}

export { app, server };
