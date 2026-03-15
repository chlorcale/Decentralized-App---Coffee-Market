const HistoryView = ({ cafeContract }) => {
    const [history, setHistory] = React.useState([]);

    React.useEffect(() => {
        const fetchHistory = async () => {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                const walletAddress = accounts[0];
                
                // GỌI ĐÚNG API LỊCH SỬ
                const res = await axios.get(`http://localhost:5000/api/history/${walletAddress}`); 
                if (res.data) {
                    setHistory(res.data);
                }
            } catch (e) {
                console.warn("Chưa tìm thấy dữ liệu lịch sử.");
            }
        };
        fetchHistory();
    }, []);

    return (
        <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <h3 style={styles.sideTitle}>📜 Lịch sử hoạt động</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                        <th style={{ padding: '12px' }}>Thời gian</th>
                        <th>Hành động</th>
                        <th>Vật phẩm</th>
                        <th>Giá</th>
                    </tr>
                </thead>
                <tbody>
                    {history.length > 0 ? history.map((item, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid #f9f9f9' }}>
                            <td style={{ padding: '12px', fontSize: '12px' }}>{new Date(item.timestamp).toLocaleString()}</td>
                            <td style={{ fontWeight: 'bold' }}>{item.action}</td>
                            <td>ID: {item.itemId}</td>
                            <td style={{ color: '#2e7d32' }}>{item.price} ETH</td>
                        </tr>
                    )) : (
                        <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>Chưa có lịch sử.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};