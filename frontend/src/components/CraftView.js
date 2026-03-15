const CraftView = ({ inventory, cafeContract, account, refresh }) => {
    const styles = window.appStyles;
    const [loading, setLoading] = React.useState(false);

    const handleCraft = async () => {
        if (!cafeContract) return;
        
        // Kiểm tra nhanh ở Frontend trước khi gửi lệnh
        const hasBean = inventory.find(i => i.id === 1 && i.amount >= 1);
        const hasGrinder = inventory.find(i => i.id === 2 && i.amount >= 1);

        if (!hasBean || !hasGrinder) {
            return alert("❌ Thiếu nguyên liệu: Sếp cần 1 Hạt Cafe và 1 Máy Xay!");
        }

        setLoading(true);
        try {
            const tx = await cafeContract.craftEspresso();
            
            // Thông báo đang xử lý (Sếp có thể thay alert bằng Toast sau)
            console.log("Đang pha chế..."); 
            
            await tx.wait();
            alert("☕ PHA CHẾ THÀNH CÔNG! Sếp đã nhận được 1 Ly Espresso.");
            refresh(account, cafeContract);
        } catch (err) {
            console.error(err);
            alert("❌ Lỗi pha chế: Có thể do nghẽn mạng hoặc ví không đủ gas.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '40px', background: 'white', borderRadius: '30px', textAlign: 'center' }}>
            <h2 style={{ color: '#3e2723' }}>🍳 Xưởng Pha Chế</h2>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', margin: '40px 0' }}>
                <div style={{ opacity: inventory.find(i => i.id === 1) ? 1 : 0.4 }}>
                    <img src="assets/coffee-bean.webp" style={{ width: '80px' }} /><br/>
                    <strong>1 Hạt Cafe</strong>
                </div>
                <div style={{ fontSize: '40px', paddingTop: '15px' }}>+</div>
                <div style={{ opacity: inventory.find(i => i.id === 2) ? 1 : 0.4 }}>
                    <img src="assets/grinder.webp" style={{ width: '80px' }} /><br/>
                    <strong>1 Máy Xay</strong>
                </div>
            </div>

            <button 
                onClick={handleCraft}
                disabled={loading}
                style={{ 
                    ...styles.buyBtn, 
                    background: loading ? '#ccc' : '#5d4037', 
                    width: '300px',
                    fontSize: '20px'
                }}
            >
                {loading ? "⌛ ĐANG PHA CHẾ..." : "🔥 BẮT ĐẦU PHA CHẾ"}
            </button>
            <p style={{ marginTop: '15px', color: '#888' }}>(Hạt cafe sẽ bị mất, máy xay vẫn giữ lại)</p>
        </div>
    );
};