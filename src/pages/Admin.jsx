import { useEffect, useState } from 'react';
import api from '../api/api';

export default function Admin() {
    const [tokens, setTokens] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const [tokensRes, statsRes] = await Promise.all([
            api.get('/admin'),
            api.get('/admin/stats'),
        ]);
        setTokens(tokensRes.data);
        setStats(statsRes.data);
        setLoading(false);
    };

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-center text-blue-700 mb-6">Admin Panel</h1>

            {loading ? (
                <p className="text-center">Loading...</p>
            ) : (
                <>
                    <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                        <div className="bg-gray-100 p-4 rounded shadow">
                            <h2 className="text-lg font-semibold">Total</h2>
                            <p className="text-xl text-black">{stats.total}</p>
                        </div>
                        <div className="bg-green-100 p-4 rounded shadow">
                            <h2 className="text-lg font-semibold">Used</h2>
                            <p className="text-xl text-green-800">{stats.used}</p>
                        </div>
                        <div className="bg-red-100 p-4 rounded shadow">
                            <h2 className="text-lg font-semibold">Expired</h2>
                            <p className="text-xl text-red-800">{stats.expired}</p>
                        </div>
                    </div>

                    <div className="overflow-auto">
                        <table className="w-full border text-sm">
                            <thead className="bg-gray-200">
                                <tr>
                                    <th className="p-2">Token</th>
                                    <th className="p-2">Used</th>
                                    <th className="p-2">Created At</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tokens.map((t, i) => (
                                    <tr key={i} className="border-t">
                                        <td className="p-2 break-all">{t.token}</td>
                                        <td className="p-2 text-center">{t.used ? '✅' : '❌'}</td>
                                        <td className="p-2">{new Date(t.createdAt).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}
