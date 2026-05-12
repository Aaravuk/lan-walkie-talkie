const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const NetworkUtils = require('./utils/network');
const SocketHandler = require('./socket/handler');

class LANWalkieTalkieServer {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = socketIO(this.server, {
      cors: {
        origin: config.CORS_ORIGIN,
        methods: ['GET', 'POST']
      },
      pingTimeout: 60000,
      pingInterval: 25000
    });

    this.setupMiddleware();
    this.setupRoutes();
    this.setupSocketHandlers();
  }

  /**
   * Setup Express middleware
   */
  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, '../client/build')));
  }

  /**
   * Setup API routes
   */
  setupRoutes() {
    // Health check endpoint
    this.app.get('/api/health', (req, res) => {
      res.json({ status: 'ok', timestamp: Date.now() });
    });

    // Network info endpoint
    this.app.get('/api/network', async (req, res) => {
      const networkInfo = NetworkUtils.getNetworkInfo();
      const qrCode = await NetworkUtils.generateQRCode(networkInfo.url);
      res.json({ ...networkInfo, qrCode });
    });

    // Serve React app for all other routes
    this.app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
    });
  }

  /**
   * Setup Socket.IO handlers
   */
  setupSocketHandlers() {
    new SocketHandler(this.io);
  }

  /**
   * Start the server
   */
  start() {
    this.server.listen(config.PORT, '0.0.0.0', () => {
      const networkInfo = NetworkUtils.getNetworkInfo();
      console.log('\n🚀 LAN Walkie-Talkie Server Started');
      console.log('=====================================');
      console.log(`📍 Local:   http://localhost:${config.PORT}`);
      console.log(`🌐 Network: ${networkInfo.url}`);
      console.log('=====================================\n');
    });
  }
}

// Start server
const server = new LANWalkieTalkieServer();
server.start();