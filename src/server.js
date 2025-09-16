// backend/server.js - Express server for API endpoints
import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import cors from 'cors';
import undici from 'undici';
import sharp from 'sharp';
import { Blob } from 'buffer';

const { fetch, FormData } = undici;

const app = express();
const port = 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Your OpenAI API key - REPLACE THIS WITH YOUR NEW KEY
const OPENAI_API_KEY = process.env.OPENAI_API_KEY ;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API endpoint to process images with OpenAI
app.post('/api/process-image', upload.single('image'), async (req, res) => {
  console.log('Received image processing request');
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }
    console.log('File received:', {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    });
    if (!req.file.mimetype.startsWith('image/')) {
      return res.status(400).json({ error: 'File must be an image' });
    }
    if (!OPENAI_API_KEY || OPENAI_API_KEY.includes('your-api-key-here')) {
      console.log('OpenAI API key not configured, skipping API call');
      return res.status(500).json({ 
        error: 'OpenAI API key not configured',
        fallback: true 
      });
    }
    // Convert to PNG and resize to 1024x1024 for DALL·E edits
    let pngBuffer;
    try {
      pngBuffer = await sharp(req.file.buffer)
        .resize(1024, 1024, { fit: 'cover' })
        .ensureAlpha()
        .png()
        .toBuffer();
    } catch (imgErr) {
      console.error('Image conversion error:', imgErr);
      return res.status(500).json({ error: 'Failed to process image for DALL·E', fallback: true });
    }
    const formData = new FormData();
    formData.append('image', new Blob([pngBuffer], { type: 'image/png' }), 'face.png');
    formData.append('prompt', "Edit this photo to make the person appear visibly older, with duller skin, yellowed teeth, and tired eyes, as a simulation of the effects of unhealthy lifestyle choices, for educational purposes.");
    formData.append('n', '1');
    formData.append('size', '1024x1024');
    console.log('Calling OpenAI DALL·E edit API...');
    const response = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: formData
    });
    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API Error:', response.status, errorData);
      return res.status(500).json({ 
        error: `OpenAI API Error: ${response.status}`,
        details: errorData,
        fallback: true
      });
    }
    const result = await response.json();
    console.log('OpenAI API Response:', result);
    if (result.data && result.data.length > 0) {
      res.json({ 
        success: true, 
        imageUrl: result.data[0].url,
        source: 'openai'
      });
    } else {
      console.log('No image data returned from OpenAI');
      res.status(500).json({ 
        error: 'No image returned from API',
        fallback: true 
      });
    }
  } catch (error) {
    console.error('Error processing image:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message,
      fallback: true 
    });
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Backend API server running at http://localhost:${port}`);
  console.log(`🔌 API endpoints:`);
  console.log(`   GET  /api/health - Health check`);
  console.log(`   POST /api/process-image - Process tobacco effects`);
  console.log(`⚠️  Remember to update your OpenAI API key!`);
});