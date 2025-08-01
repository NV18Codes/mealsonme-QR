import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import jsQR from "jsqr";

function UserPanel() {
    const [qr, setQR] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);
    const [userId, setUserId] = useState("");
    const [scanResult, setScanResult] = useState(null);
    const [scanning, setScanning] = useState(false);
    const [qrHistory, setQrHistory] = useState([]);
    const [showScanner, setShowScanner] = useState(false);
    const [scannedToken, setScannedToken] = useState("");
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    // Load QR history from localStorage on component mount
    useEffect(() => {
        const savedHistory = localStorage.getItem('qrHistory');
        if (savedHistory) {
            setQrHistory(JSON.parse(savedHistory));
        }
    }, []);

    // Save QR history to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('qrHistory', JSON.stringify(qrHistory));
    }, [qrHistory]);

    // Countdown timer for QR expiration
    useEffect(() => {
        if (!qr || !qr.expiresAt) return;

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const expiresAt = new Date(qr.expiresAt).getTime();
            const difference = expiresAt - now;

            if (difference <= 0) {
                setTimeLeft(null);
                setQR(null);
                setError("QR code has expired. Please generate a new one.");
            } else {
                const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((difference % (1000 * 60)) / 1000);
                setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [qr]);

    const generateQR = async () => {
        setLoading(true);
        setError(null);
        setScanResult(null);
        
        try {
            const params = userId ? { userId } : {};
            const res = await axios.get("http://localhost:3000/generate", { params });
            const newQR = res.data;
            setQR(newQR);
            
            // Add to history
            const historyItem = {
                ...newQR,
                generatedAt: new Date().toISOString(),
                status: 'active'
            };
            setQrHistory(prev => [historyItem, ...prev.slice(0, 9)]); // Keep last 10
        } catch (error) {
            setError("Failed to generate QR code. Please try again.");
            console.error("Error generating QR:", error);
        } finally {
            setLoading(false);
        }
    };

    const retryQR = async () => {
        if (!qr?.token) return;
        
        setLoading(true);
        setError(null);
        setScanResult(null);
        
        try {
            const res = await axios.get(`http://localhost:3000/retry/${qr.token}`);
            const newQR = res.data;
            setQR(newQR);
            
            // Update in history
            setQrHistory(prev => prev.map(item => 
                item.token === qr.token 
                    ? { ...newQR, generatedAt: new Date().toISOString(), status: 'active' }
                    : item
            ));
        } catch (error) {
            setError("Failed to regenerate QR code. Please try again.");
            console.error("Error retrying QR:", error);
        } finally {
            setLoading(false);
        }
    };

    const checkQRStatus = async () => {
        if (!qr?.token) return;
        
        try {
            const res = await axios.get(`http://localhost:3000/check/${qr.token}`);
            if (res.data.shouldRegenerate) {
                setError("QR code is invalid or expired. Please regenerate.");
            }
        } catch (error) {
            if (error.response?.status === 404 || error.response?.status === 410) {
                setError("QR code is invalid or expired. Please regenerate.");
            }
        }
    };

    const startScanner = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setShowScanner(true);
                scanQRCode();
            }
        } catch (error) {
            setError("Camera access denied. Please allow camera permissions.");
        }
    };

    const stopScanner = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
        setShowScanner(false);
        setScannedToken("");
    };

    const scanQRCode = () => {
        if (!showScanner) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.height = video.videoHeight;
            canvas.width = video.videoWidth;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert",
            });
            
            if (code) {
                // Extract token from URL (assuming format: https://www.hellomealsonme.com/use/{token})
                const url = code.data;
                const tokenMatch = url.match(/\/use\/([a-f0-9-]+)/);
                if (tokenMatch) {
                    const token = tokenMatch[1];
                    setScannedToken(token);
                    handleManualScan(token);
                    stopScanner();
                } else {
                    setError("Invalid QR code format. Please scan a valid MealsOnMe QR code.");
                }
            }
        }

        if (showScanner) {
            requestAnimationFrame(scanQRCode);
        }
    };

    const handleManualScan = async (token = scannedToken) => {
        if (!token.trim()) return;
        
        setScanning(true);
        setError(null);
        setScanResult(null);
        
        try {
            const response = await axios.get(`http://localhost:3000/use/${token}`);
            setScanResult(response.data);
            
            // Update history
            setQrHistory(prev => prev.map(item => 
                item.token === token 
                    ? { ...item, status: 'used', usedAt: new Date().toISOString() }
                    : item
            ));
            
            // Auto-redirect after 3 seconds
            setTimeout(() => {
                window.location.href = "https://www.hellomealsonme.com";
            }, 3000);
        } catch (error) {
            setError(error.response?.data || { error: "Network error" });
        } finally {
            setScanning(false);
        }
    };

    const getStatusBadge = (item) => {
        if (item.status === 'used') return <span className="badge used">Used</span>;
        if (item.status === 'expired') return <span className="badge expired">Expired</span>;
        return <span className="badge active">Active</span>;
    };

    return (
        <div className="user-panel">
            <div className="user-header">
                <h2>Generate Your QR Code</h2>
                <p>Get a unique QR code that redirects to MealsOnMe</p>
            </div>

            <div className="user-input-section">
                <div className="input-group">
                    <label htmlFor="userId">User ID (Optional):</label>
                    <input
                        type="text"
                        id="userId"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder="Enter your user ID"
                        className="user-input"
                    />
                </div>
                
                <button 
                    className="generate-btn" 
                    onClick={generateQR} 
                    disabled={loading}
                >
                    {loading ? (
                        <span className="loading">
                            <div className="spinner"></div>
                            Generating...
                        </span>
                    ) : (
                        "Generate QR Code"
                    )}
                </button>
            </div>

            {error && (
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {error}
                    {qr?.token && (
                        <button className="retry-btn" onClick={retryQR}>
                            Regenerate QR
                        </button>
                    )}
                </div>
            )}

            {qr && (
                <div className="qr-display">
                    <div className="qr-header">
                        <h3>Your QR Code</h3>
                        {timeLeft && (
                            <div className="timer">
                                <span className="timer-icon">⏰</span>
                                Expires in: {timeLeft}
                            </div>
                        )}
                    </div>
                    
                    <div className="qr-container">
                        <img src={qr.qr} alt="QR Code" className="qr-image" />
                        <div className="qr-info">
                            <div className="info-item">
                                <strong>Token:</strong> 
                                <span className="token-text">{qr.token}</span>
                            </div>
                            <div className="info-item">
                                <strong>URL:</strong> 
                                <a href={qr.url} target="_blank" rel="noreferrer" className="qr-link">
                                    {qr.url}
                                </a>
                            </div>
                            <div className="info-item">
                                <strong>Status:</strong> 
                                <span className="status-badge active">Active</span>
                            </div>
                        </div>
                    </div>

                    <div className="qr-actions">
                        <button className="action-btn secondary" onClick={checkQRStatus}>
                            Check Status
                        </button>
                        <button 
                            className="action-btn primary" 
                            onClick={startScanner}
                            disabled={scanning}
                        >
                            📷 Scan QR Code
                        </button>
                        <button className="action-btn warning" onClick={retryQR}>
                            Regenerate QR
                        </button>
                    </div>

                    {scanResult && (
                        <div className="scan-result">
                            <div className="success-display">
                                <h3>✅ Scan Successful!</h3>
                                <p>{scanResult.message}</p>
                                <div className="redirect-info">
                                    <p>🔄 Redirecting to MealsOnMe in 3 seconds...</p>
                                    <a href={scanResult.redirectUrl} className="redirect-link">
                                        Click here to go now
                                    </a>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* QR Scanner Modal */}
            {showScanner && (
                <div className="scanner-modal">
                    <div className="scanner-content">
                        <div className="scanner-header">
                            <h3>📷 QR Code Scanner</h3>
                            <button className="close-btn" onClick={stopScanner}>✕</button>
                        </div>
                        
                        <div className="scanner-video">
                            <video ref={videoRef} autoPlay playsInline />
                            <canvas ref={canvasRef} style={{ display: 'none' }} />
                        </div>
                        
                        <div className="scanner-input">
                            <p>Or enter token manually:</p>
                            <input
                                type="text"
                                value={scannedToken}
                                onChange={(e) => setScannedToken(e.target.value)}
                                placeholder="Paste QR token here"
                                className="token-input"
                            />
                            <button 
                                className="scan-btn"
                                onClick={() => handleManualScan()}
                                disabled={scanning || !scannedToken.trim()}
                            >
                                {scanning ? "Scanning..." : "Scan Token"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* QR History */}
            {qrHistory.length > 0 && (
                <div className="qr-history">
                    <h3>📚 QR Code History</h3>
                    <div className="history-list">
                        {qrHistory.map((item, index) => (
                            <div key={index} className="history-item">
                                <div className="history-info">
                                    <span className="token-short">{item.token.substring(0, 8)}...</span>
                                    <span className="history-date">
                                        {new Date(item.generatedAt).toLocaleDateString()}
                                    </span>
                                    {getStatusBadge(item)}
                                </div>
                                {item.status === 'active' && (
                                    <button 
                                        className="use-history-btn"
                                        onClick={() => setScannedToken(item.token)}
                                    >
                                        Use
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="instructions">
                <h4>How it works:</h4>
                <ol>
                    <li>Generate a unique QR code</li>
                    <li>Click "📷 Scan QR Code" to open camera scanner</li>
                    <li>Or enter the token manually</li>
                    <li>You'll be redirected to MealsOnMe</li>
                    <li>QR codes expire after 2 minutes for security</li>
                    <li>History is maintained for your convenience</li>
                </ol>
            </div>
        </div>
    );
}

export default UserPanel;
