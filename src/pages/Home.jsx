import { useState } from 'react';
import api from '../api/api';
import QRCard from '../components/QRCard';

export default function Home() {
    const [qrList, setQrList] = useState([]);
    const [count, setCount] = useState(5);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const generateQRs = async () => {
        setLoading(true);
        setError('');
        try {
            const url = count === 1 ? '/generate' : `/generate-multiple/${count}`;
            const res = await api.get(url);
            const data = Array.isArray(res.data) ? res.data : [res.data];
            setQrList(data);
        } catch (err) {
            setError('❌ Error generating QR codes.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-center mb-6 text-green-700">Generate Meal Tokens</h1>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
                <input
                    type="number"
                    value={count}
                    min={1}
                    className="border rounded px-3 py-2 w-48"
                    onChange={(e) => setCount(Number(e.target.value))}
                    placeholder="Enter count"
                />
                <button
                    onClick={generateQRs}
                    disabled={loading}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                    {loading ? 'Generating...' : `Generate ${count} QR${count > 1 ? 's' : ''}`}
                </button>
            </div>

            {error && <p className="text-red-500 text-center mb-4">{error}</p>}

            {qrList.length > 0 && (
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                    {qrList.map((qr, idx) => (
                        <QRCard key={idx} {...qr} />
                    ))}
                </div>
            )}
        </div>
    );
}
