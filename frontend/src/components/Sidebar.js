const Sidebar = ({ tasks, inventory, account }) => {
    const styles = window.appStyles;

    // Tính toán phần trăm hoàn thành nhiệm vụ
    const buyProgress = Math.min((tasks.buyCount / 5) * 100, 100);
    const consumeProgress = Math.min((tasks.consumeCount / 3) * 100, 100);

    return (
        <div style={styles.sidebar}>
            <h3 style={styles.sideTitle}>📊 Tiến độ nhiệm vụ</h3>
            
            <div style={styles.taskCard}>
                {/* Nhiệm vụ 1: Đăng nhập */}
                <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '14px', fontWeight: '500' }}>🏠 Đăng nhập hàng ngày</span>
                        <span>{tasks.dailyLogin ? "✅" : "⏳"}</span>
                    </div>
                </div>

                {/* Nhiệm vụ 2: Mua sắm */}
                <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '14px', fontWeight: '500' }}>🛒 Mua 5 vật phẩm ({tasks.buyCount}/5)</span>
                        <span>{tasks.buyCount >= 5 ? "✅" : "☕"}</span>
                    </div>
                    <progress value={tasks.buyCount} max="5"></progress>
                </div>

                {/* Nhiệm vụ 3: Thưởng thức */}
                <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '14px', fontWeight: '500' }}>😋 Thưởng thức cafe ({tasks.consumeCount}/3)</span>
                        <span>{tasks.consumeCount >= 3 ? "✅" : "🔥"}</span>
                    </div>
                    <progress value={tasks.consumeCount} max="3"></progress>
                </div>
            </div>

            <hr style={{ margin: '25px 0', border: 'none', borderBottom: '1px solid #eee' }} />

            <h3 style={styles.sideTitle}>🎒 Túi đồ nhanh</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {inventory.length > 0 ? inventory.map(item => (
                    <div key={item.id} title={item.name} style={{
                        background: '#f5f5f5',
                        padding: '8px',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '12px'
                    }}>
                        <img src={window.getItemImage(item.id)} style={{ width: '20px' }} />
                        x{item.amount}
                    </div>
                )) : <p style={{ fontSize: '12px', color: '#999' }}>Trống rỗng...</p>}
            </div>

            <div style={{ 
                marginTop: '30px', 
                padding: '15px', 
                background: '#efebe9', 
                borderRadius: '15px', 
                fontSize: '11px', 
                color: '#5d4037',
                lineHeight: '1.6'
            }}>
                <strong>Địa chỉ ví:</strong><br/>
                {account ? `${account.slice(0, 10)}...${account.slice(-8)}` : "Chưa kết nối"}
            </div>
        </div>
    );
};