function QRCard({ url, qr, token }) {
    const downloadQR = () => {
        const link = document.createElement('a');
        link.href = qr;
        link.download = `${token}.png`;
        link.click();
    };

    return (
        <div className="border rounded p-4 shadow hover:shadow-md transition duration-200">
            <img src={qr} alt="QR Code" className="w-full object-contain mb-3" />
            <p className="text-xs text-gray-600 break-all mb-1">Token: {token}</p>
            <a href={url} target="_blank" className="text-blue-600 text-sm hover:underline">Go to Token URL</a>
            <button
                onClick={downloadQR}
                className="block mt-2 text-sm bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
            >
                ⬇️ Download
            </button>
        </div>
    );
}

export default QRCard;
