// server.js - Express server with HTTPS support
const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const fetch = require('node-fetch');
const FormData = require('form-data');

const app = express();
const port = 3000;

// Middleware
app.use(express.static('public'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Your OpenAI API key
const OPENAI_API_KEY = '';

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API endpoint to process images with OpenAI
app.post('/api/process-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const formData = new FormData();
    formData.append('image', req.file.buffer, {
      filename: 'face.jpg',
      contentType: 'image/jpeg'
    });
    formData.append('prompt', 'Show the effects of long-term tobacco use on this face, including gum disease, oral lesions around lips, yellowed teeth, premature wrinkles, aged skin, and oral cancer indicators. Make it educational and realistic while maintaining the person\'s identity.');
    formData.append('n', '1');
    formData.append('size', '1024x1024');

    const response = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        ...formData.getHeaders()
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API Error:', errorData);
      return res.status(500).json({ error: 'Failed to process image with OpenAI API' });
    }

    const result = await response.json();
    
    if (result.data && result.data.length > 0) {
      res.json({ success: true, imageUrl: result.data[0].url });
    } else {
      res.status(500).json({ error: 'No image returned from API' });
    }
  } catch (error) {
    console.error('Error processing image:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create HTTPS certificates (self-signed for development)
const createCertificates = () => {
  const selfsigned = require('selfsigned');
  const attrs = [{ name: 'commonName', value: 'localhost' }];
  const pems = selfsigned.generate(attrs, { days: 365 });
  
  fs.writeFileSync('server-key.pem', pems.private);
  fs.writeFileSync('server-cert.pem', pems.cert);
};

// Start server
const startServer = () => {
  try {
    // Check if certificates exist, if not create them
    if (!fs.existsSync('server-key.pem') || !fs.existsSync('server-cert.pem')) {
      console.log('Creating SSL certificates...');
      createCertificates();
    }

    const options = {
      key: fs.readFileSync('server-key.pem'),
      cert: fs.readFileSync('server-cert.pem')
    };

    https.createServer(options, app).listen(port, () => {
      console.log(`🚀 HTTPS Server running at https://localhost:${port}`);
      console.log(`📱 Camera access enabled with HTTPS`);
      console.log(`⚠️  Accept the security certificate warning in your browser`);
    });
  } catch (error) {
    console.error('Error starting HTTPS server:', error);
    console.log('Falling back to HTTP server (camera may not work)...');
    
    // Fallback to HTTP
    app.listen(port, () => {
      console.log(`🚀 HTTP Server running at http://localhost:${port}`);
      console.log(`⚠️  Camera may not work without HTTPS`);
    });
  }
};

startServer();