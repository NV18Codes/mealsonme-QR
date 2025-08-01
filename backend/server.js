const express = require('express');
const mongoose = require('mongoose');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');
const Token = require('./models/Token');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// DB connection
mongoose.connect('mongodb://localhost:27017/mealsonme')
    .then(() => console.log('✅ MongoDB connected'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// Helper function to create expiration time (2 minutes from now)
const createExpirationTime = () => {
    return new Date(Date.now() + 2 * 60 * 1000); // 2 minutes
};

// Generate one QR
app.get('/generate', async (req, res) => {
    try {
        const token = uuidv4();
        const expiresAt = createExpirationTime();
        
        await Token.create({ 
            token, 
            expiresAt,
            userId: req.query.userId || null
        });
        
        const url = `https://www.hellomealsonme.com/use/${token}`;
        const qr = await QRCode.toDataURL(url, {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        });
        
        res.json({ 
            token, 
            url, 
            qr,
            expiresAt,
            status: 'active'
        });
    } catch (error) {
        console.error('Error generating QR:', error);
        res.status(500).json({ error: 'Failed to generate QR code' });
    }
});

// Generate multiple QRs
app.get('/generate-multiple/:count', async (req, res) => {
    try {
        const count = parseInt(req.params.count) || 5;
        const results = [];

        for (let i = 0; i < count; i++) {
            const token = uuidv4();
            const expiresAt = createExpirationTime();
            
            await Token.create({ 
                token, 
                expiresAt,
                userId: req.query.userId || null
            });
            
            const url = `https://www.hellomealsonme.com/use/${token}`;
            const qr = await QRCode.toDataURL(url, {
                width: 300,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            });
            
            results.push({ token, url, qr, expiresAt, status: 'active' });
        }

        res.json(results);
    } catch (error) {
        console.error('Error generating multiple QRs:', error);
        res.status(500).json({ error: 'Failed to generate QR codes' });
    }
});

// Use a token
app.get('/use/:token', async (req, res) => {
    try {
        const doc = await Token.findOne({ token: req.params.token });

        if (!doc) {
            return res.status(404).json({ 
                error: 'Invalid token',
                message: 'This QR code is not valid.'
            });
        }

        // Check if expired
        if (new Date() > doc.expiresAt) {
            // Update scan attempts even for expired tokens
            doc.scanAttempts = (doc.scanAttempts || 0) + 1;
            doc.lastScanAttempt = new Date();
            await doc.save();
            
            return res.status(410).json({ 
                error: 'Token expired',
                message: 'This QR code has expired. Please generate a new one.',
                expired: true
            });
        }

        if (doc.used) {
            // Update scan attempts even for used tokens
            doc.scanAttempts = (doc.scanAttempts || 0) + 1;
            doc.lastScanAttempt = new Date();
            await doc.save();
            
            return res.status(409).json({ 
                error: 'Already used',
                message: 'This QR code has already been used.',
                used: true
            });
        }

        // Mark as used immediately
        doc.used = true;
        doc.usedAt = new Date();
        doc.scanAttempts = (doc.scanAttempts || 0) + 1;
        doc.lastScanAttempt = new Date();
        
        // Save immediately to ensure database is updated
        await doc.save();

        console.log(`Token ${req.params.token} marked as used at ${new Date()}`);

        res.json({ 
            success: true,
            message: '✅ Token accepted! Redirecting to MealsOnMe...',
            redirectUrl: 'https://www.hellomealsonme.com'
        });
    } catch (error) {
        console.error('Error using token:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Check token status (for network failure handling)
app.get('/check/:token', async (req, res) => {
    try {
        const doc = await Token.findOne({ token: req.params.token });

        if (!doc) {
            return res.status(404).json({ 
                error: 'Invalid token',
                shouldRegenerate: true
            });
        }

        // Check if expired
        if (new Date() > doc.expiresAt) {
            return res.status(410).json({ 
                error: 'Token expired',
                shouldRegenerate: true,
                expired: true
            });
        }

        if (doc.used) {
            return res.status(409).json({ 
                error: 'Already used',
                used: true
            });
        }

        res.json({ 
            valid: true,
            status: 'active',
            expiresAt: doc.expiresAt
        });
    } catch (error) {
        console.error('Error checking token:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Admin: List latest tokens
app.get('/admin', async (req, res) => {
    try {
        const tokens = await Token.find()
            .sort({ createdAt: -1 })
            .limit(100)
            .select('token used usedAt expiresAt createdAt scanAttempts lastScanAttempt userId')
            .lean(); // Use lean() for better performance
        
        res.json(tokens);
    } catch (error) {
        console.error('Error fetching admin data:', error);
        res.status(500).json({ error: 'Failed to fetch admin data' });
    }
});

// Admin: Stats
app.get('/admin/stats', async (req, res) => {
    try {
        const now = new Date();
        
        const total = await Token.countDocuments();
        const used = await Token.countDocuments({ used: true });
        const unused = await Token.countDocuments({ 
            used: false, 
            expiresAt: { $gt: now } 
        });
        const expired = await Token.countDocuments({ 
            expiresAt: { $lte: now } 
        });

        res.json({
            total,
            used,
            unused,
            expired
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// Retry route (for network failure handling)
app.get('/retry/:oldToken', async (req, res) => {
    try {
        const old = await Token.findOne({ token: req.params.oldToken });

        if (!old || old.used || new Date() > old.expiresAt) {
            // Generate new token
            const newToken = uuidv4();
            const expiresAt = createExpirationTime();
            
            await Token.create({ 
                token: newToken, 
                expiresAt,
                userId: old?.userId || null
            });
            
            const url = `https://www.hellomealsonme.com/use/${newToken}`;
            const qr = await QRCode.toDataURL(url, {
                width: 300,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            });
            
            return res.json({ 
                newToken, 
                url, 
                qr,
                expiresAt,
                status: 'active',
                regenerated: true
            });
        }

        // Return existing valid token
        const url = `https://www.hellomealsonme.com/use/${old.token}`;
        const qr = await QRCode.toDataURL(url, {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        });
        
        return res.json({ 
            newToken: old.token, 
            url, 
            qr,
            expiresAt: old.expiresAt,
            status: 'active',
            regenerated: false
        });
    } catch (error) {
        console.error('Error in retry route:', error);
        res.status(500).json({ error: 'Failed to retry' });
    }
});

// Cleanup expired tokens (optional - can be run periodically)
app.post('/admin/cleanup', async (req, res) => {
    try {
        const result = await Token.deleteMany({
            expiresAt: { $lte: new Date() },
            used: false
        });
        
        res.json({ 
            message: `Cleaned up ${result.deletedCount} expired tokens`,
            deletedCount: result.deletedCount
        });
    } catch (error) {
        console.error('Error cleaning up tokens:', error);
        res.status(500).json({ error: 'Failed to cleanup' });
    }
});

app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
