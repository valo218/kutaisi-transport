const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// Import routes
const busRoutes = require('./routes/buses');
const stopRoutes = require('./routes/stops');
const routeRoutes = require('./routes/routes');

// API Routes
app.use('/api/buses', busRoutes);
app.use('/api/stops', stopRoutes);
app.use('/api/routes', routeRoutes);

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build/index.html'));
});

// WebSocket connection for real-time updates
const clients = new Set();

wss.on('connection', (ws) => {
  console.log('New client connected');
  clients.add(ws);

  ws.on('close', () => {
    console.log('Client disconnected');
    clients.delete(ws);
  });
});

// Broadcast bus updates to all clients
function broadcastBusUpdate(data) {
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
}

// Start simulated bus movement
const { updateBusLocations } = require('./services/busSimulator');
setInterval(() => {
  const updates = updateBusLocations();
  broadcastBusUpdate({ type: 'BUS_UPDATE', data: updates });
}, 3000); // Update every 3 seconds

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { broadcastBusUpdate };
