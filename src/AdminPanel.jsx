import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function AdminPanel() {
    const [tokens, setTokens] = useState([]);
    const [stats, setStats] = useState({ total: 0, used: 0, unused: 0, expired: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cleanupLoading, setCleanupLoading] = useState(false);

    const fetchData = async () => {
        try {
            const [tokenRes, statsRes] = await Promise.all([
                axios.get("http://localhost:3000/admin"),
                axios.get("http://localhost:3000/admin/stats"),
            ]);
            setTokens(tokenRes.data);
            setStats(statsRes.data);
            setError(null);
        } catch (error) {
            console.error("Error fetching admin data", error);
            setError("Failed to fetch admin data. Please refresh the page.");
        } finally {
            setLoading(false);
        }
    };

    const cleanupExpiredTokens = async () => {
        try {
            setCleanupLoading(true);
            const res = await axios.post("http://localhost:3000/admin/cleanup");
            alert(`Successfully cleaned up ${res.data.deletedCount} expired tokens`);
            fetchData(); // Refresh data
        } catch (error) {
            console.error("Error cleaning up tokens", error);
            alert("Failed to cleanup expired tokens");
        } finally {
            setCleanupLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // Refresh very frequently for real-time updates
        const interval = setInterval(fetchData, 2000); // Refresh every 2 seconds
        return () => clearInterval(interval);
    }, []);

    const getStatusBadge = (token) => {
        const now = new Date();
        const expiresAt = new Date(token.expiresAt);
        
        if (token.used) return <span className="badge used">Used</span>;
        if (expiresAt < now) return <span className="badge expired">Expired</span>;
        return <span className="badge active">Active</span>;
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    const getTimeAgo = (dateString) => {
        const now = new Date();
        const date = new Date(dateString);
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        return `${Math.floor(diffInSeconds / 86400)}d ago`;
    };

    const getExpiresDisplay = (token) => {
        const now = new Date();
        const expiresAt = new Date(token.expiresAt);
        
        // If expired, just show "Expired" instead of timeline
        if (expiresAt < now) {
            return "Expired";
        }
        
        // If not expired, show time ago
        return getTimeAgo(token.expiresAt);
    };

    if (loading) {
        return (
            <div className="admin-panel">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading admin data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-panel">
            <div className="admin-header">
                <h2>Admin Dashboard</h2>
                <p>Monitor QR code generation and usage statistics (Updates every 2 seconds)</p>
            </div>

            {error && (
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {error}
                    <button className="retry-btn" onClick={fetchData}>
                        Retry
                    </button>
                </div>
            )}

            <div className="stats-grid">
                <div className="stat-card total">
                    <div className="stat-icon">📊</div>
                    <div className="stat-content">
                        <h3>{stats.total}</h3>
                        <p>Total Generated</p>
                    </div>
                </div>
                
                <div className="stat-card used">
                    <div className="stat-icon">✅</div>
                    <div className="stat-content">
                        <h3>{stats.used}</h3>
                        <p>Successfully Used</p>
                    </div>
                </div>
                
                <div className="stat-card unused">
                    <div className="stat-icon">⏳</div>
                    <div className="stat-content">
                        <h3>{stats.unused}</h3>
                        <p>Active (Unused)</p>
                    </div>
                </div>
                
                <div className="stat-card expired">
                    <div className="stat-icon">⏰</div>
                    <div className="stat-content">
                        <h3>{stats.expired}</h3>
                        <p>Expired</p>
                    </div>
                </div>
            </div>

            <div className="admin-actions">
                <button 
                    className="action-btn secondary" 
                    onClick={fetchData}
                    disabled={loading}
                >
                    {loading ? "Refreshing..." : "Refresh Data"}
                </button>
                
                <button 
                    className="action-btn warning" 
                    onClick={cleanupExpiredTokens}
                    disabled={cleanupLoading}
                >
                    {cleanupLoading ? "Cleaning..." : "Cleanup Expired Tokens"}
                </button>
            </div>

            <div className="tokens-section">
                <div className="section-header">
                    <h3>Recent Token Activity</h3>
                    <span className="token-count">Showing {tokens.length} tokens</span>
                </div>

                <div className="table-container">
                    <table className="tokens-table">
                        <thead>
                            <tr>
                                <th>Token</th>
                                <th>Status</th>
                                <th>User ID</th>
                                <th>Created</th>
                                <th>Expires</th>
                                <th>Used At</th>
                                <th>Scan Attempts</th>
                                <th>Last Scan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tokens.map((token) => (
                                <tr key={token.token} className="token-row">
                                    <td className="token-cell">
                                        <span className="token-text">{token.token.substring(0, 8)}...</span>
                                        <button 
                                            className="copy-btn"
                                            onClick={() => navigator.clipboard.writeText(token.token)}
                                            title="Copy token"
                                        >
                                            📋
                                        </button>
                                    </td>
                                    <td>{getStatusBadge(token)}</td>
                                    <td>{token.userId || "N/A"}</td>
                                    <td title={formatTime(token.createdAt)}>
                                        {getTimeAgo(token.createdAt)}
                                    </td>
                                    <td title={formatTime(token.expiresAt)}>
                                        {getExpiresDisplay(token)}
                                    </td>
                                    <td>
                                        {token.usedAt ? (
                                            <span title={formatTime(token.usedAt)}>
                                                {getTimeAgo(token.usedAt)}
                                            </span>
                                        ) : (
                                            "N/A"
                                        )}
                                    </td>
                                    <td>
                                        <span className="scan-attempts">
                                            {token.scanAttempts || 0}
                                        </span>
                                    </td>
                                    <td>
                                        {token.lastScanAttempt ? (
                                            <span title={formatTime(token.lastScanAttempt)}>
                                                {getTimeAgo(token.lastScanAttempt)}
                                            </span>
                                        ) : (
                                            "Never"
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {tokens.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <p>No tokens generated yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminPanel;
