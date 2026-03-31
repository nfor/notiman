const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const pool = require('./db');
const initializeDatabase = require('./initDb');
const routes = require('./routes');
const { saveBulkMessages } = require('./twilioService');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// API Routes
app.use('/api', routes);

// Send bulk messages endpoint
app.post('/api/send-messages', async (req, res) => {
  const { customerIds, messageTemplate, messageType } = req.body;

  if (!customerIds || customerIds.length === 0) {
    return res.status(400).json({ error: 'No customers selected' });
  }

  if (!messageTemplate) {
    return res.status(400).json({ error: 'Message template is empty' });
  }

  if (!messageType || !['sms', 'whatsapp', 'both'].includes(messageType)) {
    return res.status(400).json({ error: 'Invalid message type' });
  }

  try {
    if (messageType === 'both') {
      await saveBulkMessages(customerIds, messageTemplate, 'sms');
      await saveBulkMessages(customerIds, messageTemplate, 'whatsapp');
    } else {
      await saveBulkMessages(customerIds, messageTemplate, messageType);
    }

    res.json({ success: true, message: 'Messages sent successfully' });
  } catch (error) {
    console.error('Error sending messages:', error);
    res.status(500).json({ error: 'Failed to send messages' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Serve static files from client
app.use(express.static(path.join(__dirname, 'client')));

// Serve React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/build')));
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
  });
} else {
  // Development: serve the HTML file
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'index.html'));
  });
}

// Initialize database and start server
const startServer = async () => {
  try {
    console.log('Initializing database...');
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
