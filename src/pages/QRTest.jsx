import React, { useState, useEffect } from "react";
import axios from "axios";

function QRTest() {
    const [token, setToken] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Get token from URL params
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const tokenParam = urlParams.get('token');
        if (tokenParam) {
            setToken(tokenParam);
        }
    }, []);

    const handleTokenSubmit = async (e) => {
        e.preventDefault();
        if (!token.trim()) return;

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await axios.get(`http://localhost:3000/use/${token}`);
            setResult(response.data);
            
            // Auto-redirect after 3 seconds
            setTimeout(() => {
                window.location.href = "https://www.hellomealsonme.com";
            }, 3000);
        } catch (error) {
            setError(error.response?.data || { error: "Network error" });
        } finally {
            setLoading(false);
        }
    };

    const checkTokenStatus = async () => {
        if (!token.trim()) return;

        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(`http://localhost:3000/check/${token}`);
            setResult(response.data);
        } catch (error) {
            setError(error.response?.data || { error: "Network error" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="qr-test-page">
            <div className="test-container">
                <div className="test-header">
                    <h1>🔗 QR Code Test Page</h1>
                    <p>Simulate scanning a QR code and test the redirect functionality</p>
                </div>

                <div className="test-form">
                    <form onSubmit={handleTokenSubmit}>
                        <div className="input-group">
                            <label htmlFor="token">Enter Token:</label>
                            <input
                                type="text"
                                id="token"
                                value={token}
                                onChange={(e) => setToken(e.target.value)}
                                placeholder="Paste your QR token here"
                                className="token-input"
                            />
                        </div>
                        
                        <div className="form-actions">
                            <button 
                                type="submit" 
                                className="submit-btn"
                                disabled={loading || !token.trim()}
                            >
                                {loading ? (
                                    <span className="loading">
                                        <div className="spinner"></div>
                                        Processing...
                                    </span>
                                ) : (
                                    "Use Token"
                                )}
                            </button>
                            
                            <button 
                                type="button" 
                                className="check-btn"
                                onClick={checkTokenStatus}
                                disabled={loading || !token.trim()}
                            >
                                Check Status
                            </button>
                        </div>
                    </form>
                </div>

                {error && (
                    <div className="error-display">
                        <h3>❌ Error</h3>
                        <p><strong>{error.error}:</strong> {error.message}</p>
                        {error.expired && (
                            <div className="error-suggestion">
                                <p>💡 This token has expired. Please generate a new QR code.</p>
                            </div>
                        )}
                        {error.used && (
                            <div className="error-suggestion">
                                <p>💡 This token has already been used.</p>
                            </div>
                        )}
                        {error.shouldRegenerate && (
                            <div className="error-suggestion">
                                <p>💡 This token is invalid or expired. Please regenerate your QR code.</p>
                            </div>
                        )}
                    </div>
                )}

                {result && !error && (
                    <div className="success-display">
                        <h3>✅ Success!</h3>
                        <p>{result.message}</p>
                        {result.redirectUrl && (
                            <div className="redirect-info">
                                <p>🔄 Redirecting to MealsOnMe in 3 seconds...</p>
                                <a href={result.redirectUrl} className="redirect-link">
                                    Click here to go now
                                </a>
                            </div>
                        )}
                        {result.valid && (
                            <div className="status-info">
                                <p><strong>Status:</strong> {result.status}</p>
                                <p><strong>Expires:</strong> {new Date(result.expiresAt).toLocaleString()}</p>
                            </div>
                        )}
                    </div>
                )}

                <div className="test-instructions">
                    <h3>How to test:</h3>
                    <ol>
                        <li>Generate a QR code in the User panel</li>
                        <li>Copy the token from the generated QR</li>
                        <li>Paste it in the input field above</li>
                        <li>Click "Use Token" to simulate scanning</li>
                        <li>You should be redirected to MealsOnMe</li>
                    </ol>
                    
                    <div className="test-tips">
                        <h4>💡 Testing Tips:</h4>
                        <ul>
                            <li>Try using the same token twice to test "already used" error</li>
                            <li>Wait 2 minutes after generating to test expiration</li>
                            <li>Use invalid tokens to test error handling</li>
                            <li>Check the Admin panel to see usage statistics</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default QRTest; 