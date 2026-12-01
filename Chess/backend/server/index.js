import http from 'node:http';
import express from 'express';
import logger from 'morgan';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';

import config from './config/index.js';
import { connectMongo } from './config/mongo.js';
import indexRouter from './routes/index.js';
import userRouter from './routes/user.js';
import gameRouter from './routes/game.js';
import { decode } from '../middlewares/jwt.js';
import socketConnection from './utils/WebSocket.js';

const app = express();
app.disable('x-powered-by');
app.use(logger(config.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(cors({
  origin(origin, callback) {
    if (!origin || config.frontendUrls.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

app.use('/', indexRouter);
app.use('/users', userRouter);
app.use('/games', decode, gameRouter);
app.use((req, res) => res.status(404).json({ success: false, message: 'API endpoint does not exist.' }));
app.use((error, req, res, next) => {
  console.error('Unhandled request error:', error.message);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: config.frontendUrls, methods: ['GET', 'POST'] },
  maxHttpBufferSize: 1e6,
});

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    const decoded = jwt.verify(token, config.jwtSecret);
    socket.data.username = decoded.username;
    next();
  } catch {
    next(new Error('Invalid or expired socket token'));
  }
});
io.on('connection', socketConnection);

async function startServer() {
  try {
    await connectMongo();
    server.listen(config.port, '0.0.0.0', () => {
      console.log(`ChessMaster API listening on port ${config.port}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
}

startServer();
