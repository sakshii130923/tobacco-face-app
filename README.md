# Tobacco Face Educational App - Local Server Setup

This is a complete local server setup for the Tobacco Face Educational App that demonstrates the potential effects of tobacco use on facial features.

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v14 or higher) installed on your computer
- A modern web browser (Chrome, Firefox, Safari, Edge)

### 2. Installation Steps

1. **Create project folder:**
   ```bash
   mkdir tobacco-face-app
   cd tobacco-face-app
   ```

2. **Create the files:**
   - Copy the `server.js` code into a file named `server.js`
   - Copy the `package.json` code into a file named `package.json`
   - Create a `public` folder
   - Copy the HTML code into `public/index.html`
   - Copy the JavaScript code into `public/app.js`

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

5. **Open your browser:**
   - Go to `https://localhost:3000`
   - **Important:** Accept the security certificate warning (it's safe for local development)

## 📁 File Structure
```
tobacco-face-app/
├── server.js          # Express server with HTTPS
├── package.json       # Node.js dependencies
├── public/
│   ├── index.html     # Frontend HTML
│   └── app.js         # Frontend JavaScript
├── server-key.pem     # SSL certificate (auto-generated)
└── server-cert.pem    # SSL certificate (auto-generated)
```

## 🔧 Features

### ✅ Camera Access
- **HTTPS Server**: Automatically creates SSL certificates for camera access
- **Face Detection**: Validates face positioning and centering
- **Multiple Input Methods**: Camera capture or file upload

### ✅ AI Integration
- **OpenAI API**: Processes images to show tobacco effects
- **Local Simulation**: Fallback visual effects if API fails
- **Error Handling**: Graceful handling of API failures

### ✅ Educational Content
- **Health Effects**: Shows potential tobacco-related damage
- **Professional Disclaimers**: Clear educational purpose statements
- **Responsive Design**: Works on desktop and mobile devices

## 🛠️ Troubleshooting

### Camera Not Working?
1. **Accept HTTPS Certificate**: Click "Advanced" → "Proceed to localhost"
2. **Grant Permissions**: Allow camera access when prompted
3. **Check Other Apps**: Close Zoom, Skype, or other camera apps
4. **Try Different Browser**: Chrome usually has the best camera support

### API Issues?
⚠️ **Important Security Note**: The OpenAI API key in the code is visible and should be regenerated immediately for security.

1. **Get New API Key**: Go to https://platform.openai.com/api-keys
2. **Replace in server.js**: Update the `OPENAI_API_KEY` variable
3. **Restart Server**: `npm start`

### Port Already in Use?
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9
# Or change port in server.js
```

## 🔒 Security Notes

1. **SSL Certificates**: Auto-generated self-signed certificates (safe for local development)
2. **API Key**: Replace the visible API key immediately
3. **Local Only**: This setup is for local development only

## 📱 Usage

1. **Start Camera**: Click "Start Camera" and allow permissions
2. **Position Face**: Align face within the oval guide
3. **Capture Photo**: Click "Capture Photo"
4. **View Results**: See the educational tobacco effects visualization

## 🎯 Educational Purpose

This tool is designed for:
- Health education campaigns
- Medical training
- Tobacco cessation programs
- Public health awareness

## 📞 Support

If you encounter issues:
1. Check the browser console (F12) for error messages
2. Ensure all files are in the correct locations
3. Verify Node.js is installed: `node --version`
4. Try restarting the server: `npm start`

## 🔄 Development Mode

For development with auto-restart:
```bash
npm run dev
```

This uses nodemon to automatically restart the server when files change.

---

**Remember**: This is an educational tool. For real health advice, consult healthcare professionals.