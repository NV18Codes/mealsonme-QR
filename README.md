# MealsOnMe QR Code System

A modern, secure QR code generation and tracking system that creates unique QR codes for users to access MealsOnMe. Each QR code redirects to `www.hellomealsonme.com` and includes comprehensive admin tracking capabilities.

## 🚀 Features

### For Users
- **Static QR Generation**: Each user gets a unique QR code that redirects to MealsOnMe
- **2-Minute Expiration**: QR codes expire after 2 minutes for security
- **Network Failure Handling**: Automatic QR regeneration if scanning fails due to network issues
- **Real-time Countdown**: Visual timer showing when QR code expires
- **User ID Tracking**: Optional user identification for better tracking
- **Status Checking**: Verify QR code validity before scanning

### For Admins
- **Comprehensive Statistics**: Track total generated, used, unused, and expired QR codes
- **Real-time Dashboard**: Live updates every 10 seconds
- **Detailed Token History**: View all QR codes with timestamps and status
- **Cleanup Tools**: Remove expired tokens to maintain database performance
- **Copy Functionality**: Easy token copying for testing
- **Responsive Design**: Works on all devices

### Security Features
- **Unique Tokens**: Each QR code uses UUID v4 for uniqueness
- **Time-based Expiration**: 2-minute expiration prevents unauthorized use
- **One-time Use**: QR codes can only be used once
- **Network Error Recovery**: Automatic regeneration for failed scans

## 🛠️ Technology Stack

### Frontend
- **React 19** - Modern UI framework
- **Vite** - Fast build tool
- **Axios** - HTTP client for API calls
- **CSS3** - Modern styling with gradients and animations

### Backend
- **Node.js** - Server runtime
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **QRCode** - QR code generation library
- **UUID** - Unique identifier generation
- **CORS** - Cross-origin resource sharing

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or cloud instance)
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
```

### Frontend Setup
```bash
npm install
```

## 🚀 Running the Application

### 1. Start MongoDB
Make sure MongoDB is running on `mongodb://localhost:27017/mealsonme`

### 2. Start Backend Server
```bash
cd backend
npm start
```
Server will run on `http://localhost:3000`

### 3. Start Frontend Development Server
```bash
npm run dev
```
Frontend will run on `http://localhost:5173`

## 📱 Usage

### User Panel
1. **Generate QR Code**: Click "Generate QR Code" to create a new QR
2. **Optional User ID**: Enter a user ID for tracking purposes
3. **Scan QR Code**: Use your phone's camera to scan the generated QR
4. **Monitor Expiration**: Watch the countdown timer
5. **Regenerate if Needed**: Use "Regenerate QR" if scanning fails

### Admin Panel
1. **View Statistics**: See total, used, unused, and expired QR codes
2. **Monitor Activity**: Real-time updates of QR code usage
3. **Token Management**: View detailed information about each QR code
4. **Cleanup**: Remove expired tokens to optimize performance

### Test Panel
1. **Simulate Scanning**: Paste a token to test the scanning process
2. **Check Status**: Verify if a token is valid and active
3. **Test Error Handling**: See how the system handles invalid/expired tokens

## 🔧 API Endpoints

### QR Code Generation
- `GET /generate` - Generate a single QR code
- `GET /generate-multiple/:count` - Generate multiple QR codes
- `GET /retry/:oldToken` - Regenerate QR code for network failures

### QR Code Usage
- `GET /use/:token` - Use/scan a QR code
- `GET /check/:token` - Check token status

### Admin Endpoints
- `GET /admin` - Get list of recent tokens
- `GET /admin/stats` - Get usage statistics
- `POST /admin/cleanup` - Clean up expired tokens

## 🎨 UI Features

### Modern Design
- **Gradient Backgrounds**: Beautiful purple-blue gradients
- **Glass Morphism**: Translucent cards with backdrop blur
- **Smooth Animations**: Hover effects and transitions
- **Responsive Layout**: Works perfectly on mobile and desktop

### User Experience
- **Loading States**: Visual feedback during operations
- **Error Handling**: Clear error messages with suggestions
- **Success Feedback**: Confirmation messages and status updates
- **Intuitive Navigation**: Easy switching between user and admin views

## 🔒 Security Considerations

### Token Security
- **UUID v4**: Cryptographically secure random tokens
- **Short Expiration**: 2-minute expiration prevents replay attacks
- **One-time Use**: Tokens become invalid after first use
- **Database Indexing**: Optimized queries for performance

### Network Security
- **CORS Configuration**: Proper cross-origin handling
- **Error Handling**: Graceful handling of network failures
- **Input Validation**: Server-side validation of all inputs
- **Rate Limiting**: Consider implementing rate limiting for production

## 📊 Database Schema

### Token Model
```javascript
{
  token: String,           // Unique UUID
  used: Boolean,           // Whether token has been used
  usedAt: Date,            // When token was used
  expiresAt: Date,         // Expiration timestamp
  userId: String,          // Optional user identifier
  scanAttempts: Number,    // Number of scan attempts
  lastScanAttempt: Date,   // Last scan attempt timestamp
  createdAt: Date,         // Creation timestamp
  updatedAt: Date          // Last update timestamp
}
```

## 🚀 Deployment

### Environment Variables
Create a `.env` file in the backend directory:
```env
MONGODB_URI=mongodb://localhost:27017/mealsonme
PORT=3000
NODE_ENV=production
```

### Production Build
```bash
# Frontend
npm run build

# Backend
npm start
```

## 🔧 Customization

### QR Code Settings
- **Expiration Time**: Modify `createExpirationTime()` in `server.js`
- **QR Code Size**: Adjust `width` parameter in QRCode generation
- **Redirect URL**: Change the target URL in token generation

### UI Customization
- **Colors**: Modify CSS variables in `App.css`
- **Layout**: Adjust container widths and spacing
- **Animations**: Customize transition effects

## 🐛 Troubleshooting

### Common Issues
1. **MongoDB Connection**: Ensure MongoDB is running and accessible
2. **CORS Errors**: Check CORS configuration in backend
3. **QR Code Not Loading**: Verify QRCode library installation
4. **Network Errors**: Check API endpoint URLs

### Debug Mode
Enable debug logging by setting `NODE_ENV=development` in backend

## 📈 Performance Optimization

### Database
- **Indexes**: Added on frequently queried fields
- **Cleanup**: Regular removal of expired tokens
- **Pagination**: Limit results to prevent memory issues

### Frontend
- **Lazy Loading**: Components load only when needed
- **Debounced Updates**: Prevent excessive API calls
- **Optimized Images**: QR codes generated with optimal settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the troubleshooting section
- Review the API documentation
- Test with the provided test panel

---

**Built with ❤️ for MealsOnMe**
