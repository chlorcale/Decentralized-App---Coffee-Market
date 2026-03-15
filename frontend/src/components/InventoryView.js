const InventoryView = ({ inventory, cafeContract, account, refresh }) => {
    const styles = window.appStyles;

    // 1. Chốt chặn: Nếu chưa có dữ liệu hoặc styles, hiện loading
    if (!styles) return <div>Đang tải giao diện...</div>;
    
    // Đảm bảo inventory luôn là một mảng
    const safeInventory = inventory || [];

    // 2. Logic tiêu thụ Cafe
    const handleConsume = async () => {
        try {
            const tx = await cafeContract.consumeEspresso();
            await tx.wait();
            alert("😋 Bạn đã thưởng thức 1 ly Espresso tuyệt vời!");
            refresh(account, cafeContract);
        } catch (err) {
            alert("❌ Bạn cần có Ly Espresso để thực hiện!");
        }
    };

    // 3. Logic đăng bán (sếp đã có ở trên)
    const handleStartAuction = async (id) => {
        const price = prompt("Giá khởi điểm (ETH):", "0.5");
        if (!price) return;
        try {
            const tx = await cafeContract.startAuction(id, 1, ethers.utils.parseEther(price), 24);
            await tx.wait();
            alert("✅ Đã đăng bán!");
            refresh(account, cafeContract);
        } catch (err) {
            alert("Lỗi: " + err.message);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2 style={{ color: '#3e2723', marginBottom: '20px' }}>🎒 Kho hàng của bạn</h2>
            
            <div style={styles.grid}>
                {safeInventory.length > 0 ? safeInventory.map(item => (
                    <div key={item.id} style={styles.glassCard}>
                        <img 
                            src={window.getItemImage ? window.getItemImage(item.id) : "assets/default.png"} 
                            style={{ width: '100px', height: '100px', objectFit: 'contain' }} 
                        />
                        <h4>{window.getItemName ? window.getItemName(item.id) : item.name}</h4>
                        <p>Số lượng: <strong>{item.amount}</strong></p>
                        
                        <div style={{ display: 'flex', gap: '5px', flexDirection: 'column' }}>
                            {/* Nếu là Ly Espresso (ID 3) thì hiện nút uống */}
                            {item.id === 3 && (
                                <button style={{ ...styles.buyBtn, background: '#6d4c41' }} onClick={handleConsume}>
                                    ☕ Uống ngay
                                </button>
                            )}
                            
                            <button style={styles.sellBtn} onClick={() => handleStartAuction(item.id)}>
                                💰 Đăng bán
                            </button>
                        </div>
                    </div>
                )) : (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px', background: 'rgba(255,255,255,0.5)', borderRadius: '20px' }}>
                        <p>Kho hàng đang trống rỗng. Hãy đi mua sắm hoặc chế tạo nhé! ☕</p>
                    </div>
                )}
            </div>
        </div>
    );
};