# 🚀 Quick Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- MongoDB running locally
- npm or yarn

## ⚡ Quick Start

### 1. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Start MongoDB
Make sure MongoDB is running on `mongodb://localhost:27017/mealsonme`

### 3. Start the Application
```bash
# Start both frontend and backend
npm start
```

Or start them separately:
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
npm run dev
```

## 🌐 Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

## 📱 How to Use

### User Panel
1. Click "Generate QR Code"
2. Scan the QR with your phone
3. You'll be redirected to MealsOnMe
4. QR expires in 2 minutes

### Admin Panel
1. Switch to "Admin" tab
2. View real-time statistics
3. Monitor QR code usage
4. Clean up expired tokens

### Test Panel
1. Switch to "Test QR" tab
2. Paste a token to test scanning
3. Verify token status

## 🔧 Troubleshooting

### MongoDB Issues
```bash
# Start MongoDB (macOS with Homebrew)
brew services start mongodb-community

# Start MongoDB (Windows)
net start MongoDB

# Start MongoDB (Linux)
sudo systemctl start mongod
```

### Port Issues
If ports are in use, modify:
- Frontend port: Edit `vite.config.js`
- Backend port: Edit `backend/server.js`

### Dependencies Issues
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📞 Need Help?

Check the main README.md for detailed documentation and troubleshooting. 