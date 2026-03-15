/**
 * FILE: components/MarketView.js
 */
const MarketView = ({ items, userReputation, cafeContract, account, refresh }) => {
    const styles = window.appStyles;
    const [bidAmounts, setBidAmounts] = React.useState({});
    const [localLoading, setLocalLoading] = React.useState(null); // Lưu ID đang xử lý

    // 1. Hàm xử lý Mua đứt
    const handleBuyNow = async (itemId, price) => {
        if (!cafeContract) return window.showToast("Vui lòng kết nối ví!", "error");
        
        setLocalLoading(itemId);
        try {
            const tx = await cafeContract.buyItem(itemId, { 
                value: ethers.utils.parseEther(price.toString())
            });

            window.showToast("🚀 Giao dịch đã gửi. Chờ xác thực...", "success");
            await tx.wait();
            
            // Ép đồng bộ Backend để xóa món đồ ngay lập tức
            try { await axios.post(`${window.BACKEND_URL}/sync-item/${itemId}`); } catch(e){}

            window.showToast("🎉 Mua thành công!", "success");
            refresh(account, cafeContract); 
        } catch (err) {
            console.error(err);
            window.showToast("❌ Lỗi: Vật phẩm có thể đã được bán!", "error");
        } finally {
            setLocalLoading(null);
        }
    };

    // 2. Hàm xử lý Đấu giá
    const handleBid = async (itemId, currentPrice) => {
        if (!cafeContract) return window.showToast("Vui lòng kết nối ví!", "error");
        
        const inputAmount = bidAmounts[itemId];
        const amountToBid = inputAmount && inputAmount !== "" ? inputAmount : (parseFloat(currentPrice) + 0.01).toString();

        setLocalLoading(itemId);
        try {
            const tx = await cafeContract.bid(itemId, { 
                value: ethers.utils.parseEther(amountToBid)
            });

            window.showToast("🔨 Đang gửi giá đấu...", "success");
            await tx.wait();
            
            window.showToast("🔥 Bạn đang dẫn đầu!", "success");
            setBidAmounts({...bidAmounts, [itemId]: ""});
            refresh(account, cafeContract);
        } catch (err) {
            console.error(err);
            window.showToast("❌ Lỗi: Giá đấu không hợp lệ!", "error");
        } finally {
            setLocalLoading(null);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2 style={{ color: '#fff', marginBottom: '20px', textAlign: 'center' }}>🏪 Marketplace</h2>
            
            {items.length === 0 ? (
                <div style={{ ...styles.glassCard, padding: '50px', color: '#ccc' }}>
                    Chợ hiện đang trống. Hãy chờ người chơi khác đăng bán!
                </div>
            ) : (
                <div style={styles.grid}>
                    {items.map(item => {
                        const isLocked = userReputation < (item.minRepRequired || 0);
                        const isLoading = localLoading === item.itemId;

                        return (
                            <div key={item.itemId} style={{
                                ...styles.glassCard,
                                borderBottom: item.endTime > 0 ? '4px solid #6d4c41' : '4px solid #2e7d32',
                                opacity: isLocked ? 0.7 : 1
                            }}>
                                
                                {/* Lock Overlay */}
                                {isLocked && (
                                    <div style={{
                                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                        backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 10,
                                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                                        justifyContent: 'center', color: 'white', borderRadius: '20px'
                                    }}>
                                        🔒 <div style={{ fontSize: '12px' }}>Cần {item.minRepRequired} Uy tín</div>
                                    </div>
                                )}

                                {/* Badge */}
                                <div style={{
                                    position: 'absolute', top: '10px', left: '10px',
                                    padding: '3px 8px', borderRadius: '5px', fontSize: '10px',
                                    background: item.endTime > 0 ? '#6d4c41' : '#2e7d32', color: 'white'
                                }}>
                                    {item.endTime > 0 ? "⏳ ĐẤU GIÁ" : "🛒 BÁN ĐỨT"}
                                </div>

                                {/* Image Section */}
                                <img 
                                    src={item.imageUrl || "assets/default.png"} 
                                    style={{ width: '100%', height: '120px', objectFit: 'contain', marginTop: '10px' }} 
                                    alt={item.name}
                                />
                                
                                <h3 style={{ fontSize: '18px', margin: '15px 0 5px' }}>{item.name}</h3>
                                <p style={{ fontSize: '11px', color: '#aaa', height: '30px', overflow: 'hidden' }}>
                                    {item.description}
                                </p>
                                
                                <div style={{ color: '#ffa726', fontSize: '18px', fontWeight: 'bold', margin: '10px 0' }}>
                                    {item.price} ETH
                                </div>

                                {item.endTime && item.endTime > 0 ? (
                                    <div style={{ marginTop: '10px' }}>
                                        <input 
                                            type="number" 
                                            placeholder="Giá đấu..." 
                                            style={{ 
                                                width: '90%', padding: '8px', borderRadius: '8px', 
                                                border: 'none', marginBottom: '10px', background: 'rgba(255,255,255,0.1)', color: 'white' 
                                            }} 
                                            onChange={(e) => setBidAmounts({...bidAmounts, [item.itemId]: e.target.value})}
                                            value={bidAmounts[item.itemId] || ""}
                                        />
                                        <button 
                                            disabled={isLocked || isLoading}
                                            style={styles.buyBtn} 
                                            onClick={() => handleBid(item.itemId, item.price)}
                                        >
                                            {isLoading ? "⌛..." : "ĐẶT GIÁ"}
                                        </button>
                                    </div>
                                ) : (
                                    <button 
                                        disabled={isLocked || isLoading}
                                        style={styles.buyBtn} 
                                        onClick={() => handleBuyNow(item.itemId, item.price)}
                                    >
                                        {isLoading ? "⌛ ĐANG MUA..." : "MUA NGAY"}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};