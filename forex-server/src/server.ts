// src/server.ts
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import WebSocket from 'ws';
import type { ForexTick, JoinRoomPayload } from '@shared/models';
import { getCandles } from './controllers/candle.controller';



dotenv.config();

const app = express();
const httpServer = createServer(app);

// Configure Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:4200',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Basic REST Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Forex Backend is running' });
});

// WebSocket Connection Handler
io.on('connection', (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

// Connect to Free Forex API (Finnhub)
const finnhubWs = new WebSocket('wss://ws.finnhub.io?token=' + process.env.FINNHUB_API_KEY);

finnhubWs.on('open', () => {
  // Subscribe to major forex pairs
  finnhubWs.send(JSON.stringify({ type: 'subscribe', symbol: 'OANDA:EUR_USD' }));
  finnhubWs.send(JSON.stringify({ type: 'subscribe', symbol: 'OANDA:GBP_USD' }));
});

// Proxy external data to internal Socket.io rooms
finnhubWs.on('message', (data) => {
  const parsed = JSON.parse(data.toString());
  if (parsed.type === 'trade' && parsed.data) {
    parsed.data.forEach((tick: any) => {
      // Emit to specific room (e.g., 'EUR_USD')
      const forexTick: ForexTick = {
        symbol: tick.s,
        price: tick.p,
        timestamp: tick.t
      };
      io.to(tick.s).emit('tick', forexTick);
    });
  }
});

// Handle Frontend Connections
io.on('connection', (socket) => {
  console.log('Client connected');

  socket.on('join_pair', ({ symbol }: JoinRoomPayload) => {
    socket.join(symbol);
    console.log(`Client joined room: ${symbol}`);
  });

  socket.on('leave_pair', ({ symbol }: JoinRoomPayload) => {
    socket.leave(symbol);
  });
});

// Routes
app.get('/api/candles/:symbol', getCandles);


// Start Server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket ready for connections`);
});