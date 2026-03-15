/**
 * FILE: components/HistoryView.js
 */
const HistoryView = ({ address, cafeContract }) => {
    const [logs, setLogs] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    const fetchHistory = async () => {
        try {
            const res = await axios.get(`${window.BACKEND_URL}/history/${address}`);
            setLogs(res.data);
        } catch (err) {
            console.error("Lỗi lấy lịch sử:", err);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        if (address) fetchHistory();
    }, [address]);

    const getActionStyle = (action) => {
        if (action.includes("Mua")) return { color: '#2e7d32', icon: '🛒' };
        if (action.includes("Bán")) return { color: '#e64a19', icon: '💰' };
        if (action.includes("Chế tạo")) return { color: '#5d4037', icon: '🍳' };
        if (action.includes("tiêu thụ")) return { color: '#795548', icon: '☕' };
        return { color: '#333', icon: '📝' };
    };

    if (loading) return <div style={{textAlign: 'center', padding: '50px'}}>Đang tra cứu sổ kết toán...</div>;

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ color: '#3e2723', textAlign: 'center', marginBottom: '30px' }}>📜 Nhật Ký Giao Dịch</h2>
            
            {logs.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#888', padding: '50px', background: '#fff', borderRadius: '20px' }}>
                    Sếp chưa có giao dịch nào. Hãy bắt đầu pha chế hoặc mua sắm nhé!
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {logs.map((log, index) => {
                        const style = getActionStyle(log.action);
                        return (
                            <div key={index} style={{
                                display: 'flex',
                                alignItems: 'center',
                                background: 'white',
                                padding: '15px 20px',
                                borderRadius: '15px',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                                borderLeft: `6px solid ${style.color}`
                            }}>
                                <div style={{ fontSize: '24px', marginRight: '20px' }}>{style.icon}</div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 'bold', color: '#333' }}>{log.action}</div>
                                    <div style={{ fontSize: '13px', color: '#666' }}>
                                        Vật phẩm: {window.getItemName(log.itemId)} 
                                        {log.price && ` - Giá: ${log.price} ETH`}
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#aaa', marginTop: '5px' }}>
                                        {new Date(log.timestamp).toLocaleString('vi-VN')}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};