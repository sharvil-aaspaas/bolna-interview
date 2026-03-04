require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const webhookRouter = require('./webhook');
app.use('/webhook', webhookRouter);

// Proxy endpoint to make a Bolna call
app.post('/api/call', async (req, res) => {
  let { phoneNumber } = req.body;

  if (!phoneNumber) {
    return res.status(400).json({ error: 'Phone number is required' });
  }

  if (!phoneNumber.startsWith('+')) phoneNumber = '+' + phoneNumber.trim();

  // Clear any existing call results for this number before initiating the new call
  if (global.callResults && global.callResults[phoneNumber]) {
    delete global.callResults[phoneNumber];
  }

  try {
    const bolnaResponse = await axios.post(
      'https://api.bolna.ai/call',
      {
        agent_id: process.env.BOLNA_AGENT_ID,
        recipient_phone_number: phoneNumber,
        user_data: {
          // You can pass dynamic variables here if needed
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.BOLNA_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json(bolnaResponse.data);
  } catch (error) {
    console.error('Error calling Bolna API:', error.response?.data || error.message);
    const errorMessage = error.response?.data?.message || 'Failed to initiate call via Bolna';
    res.status(500).json({ error: errorMessage });
  }
});

// Endpoint for frontend to poll call status
app.get('/api/status/:phone', (req, res) => {
  let phone = req.params.phone;
  if (!phone.startsWith('+')) phone = '+' + phone.trim();
  
  if (global.callResults && global.callResults[phone]) {
    res.json(global.callResults[phone]);
  } else {
    res.json({ status: 'pending' });
  }
});

// Only listen if not running on Vercel (Vercel sets process.env.VERCEL)
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Backend server running on http://localhost:${port}`);
  });
}

module.exports = app;
