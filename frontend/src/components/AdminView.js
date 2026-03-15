const AdminView = ({ cafeContract, account, refresh }) => {
    const [target, setTarget] = React.useState("");
    const [id, setId] = React.useState("1");
    const [amount, setAmount] = React.useState("");
    const styles = window.appStyles;

    // Hàm lấy ảnh xem trước để sếp không chọn nhầm đồ
    const getPreviewImage = (id) => {
        const images = {
            "1": "assets/coffee-bean.webp",
            "2": "assets/grinder.webp",
            "3": "assets/espresso.webp",
            "4": "assets/table.webp" // Sếp nhớ thêm ảnh bàn ghế vào assets nhé
        };
        return images[id] || "assets/default.png";
    };

    const issueTokens = async () => {
        if (!ethers.utils.isAddress(target)) return alert("❌ Địa chỉ ví không hợp lệ!");
        if (!amount || amount <= 0) return alert("❌ Vui lòng nhập số lượng hợp lệ!");
        
        try {
            console.log(`🚀 Đang phát hành ${amount} món ID ${id} tới ${target}`);
            const tx = await cafeContract.adminMint(target, id, amount);
            await tx.wait();
            alert("🎁 PHÁT HÀNH THÀNH CÔNG! Vật phẩm đã được gửi vào kho của người nhận.");
            refresh(account, cafeContract);
        } catch (err) {
            console.error(err);
            alert("⚠️ Thất bại: Chỉ Admin xịn mới có quyền 'phép thuật' này!");
        }
    };

    const adminContainerStyle = {
        background: 'rgba(255, 255, 255, 0.9)',
        borderRadius: '24px',
        padding: '30px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        maxWidth: '600px',
        margin: '20px auto',
        border: '1px solid rgba(255,255,255,0.3)',
        backdropFilter: 'blur(10px)'
    };

    const inputWrapper = {
        background: '#f8f9fa',
        padding: '20px',
        borderRadius: '16px',
        marginBottom: '20px',
        border: '1px solid #eee'
    };

    return (
        <div style={adminContainerStyle}>
            <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                <span style={{ fontSize: '40px' }}>⚒️</span>
                <h2 style={{ color: '#2c3e50', margin: '10px 0 5px 0', fontWeight: '800' }}>TRUNG TÂM ĐIỀU HÀNH</h2>
                <p style={{ color: '#7f8c8d', fontSize: '14px' }}>Cấp quyền và phát hành vật phẩm hệ thống</p>
            </div>

            <div style={inputWrapper}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#34495e' }}>📍 Ví người nhận</label>
                <input 
                    type="text" 
                    placeholder="0x..." 
                    style={{ ...styles.searchBox, width: '100%', marginBottom: '15px', border: '2px solid #ddd' }} 
                    value={target}
                    onChange={(e) => setTarget(e.target.value)} 
                />

                <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
                    <div style={{ flex: 2 }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#34495e' }}>📦 Vật phẩm</label>
                        <select 
                            style={{ ...styles.searchBox, width: '100%', border: '2px solid #ddd', cursor: 'pointer' }} 
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                        >
                            <option value="1">Hạt Cafe (ID 1)</option>
                            <option value="2">Máy xay (ID 2)</option>
                            <option value="3">Espresso (ID 3)</option>
                            <option value="4">Bàn ghế gỗ (ID 4)</option>
                        </select>
                    </div>

                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#34495e' }}>🔢 Số lượng</label>
                        <input 
                            type="number" 
                            placeholder="0" 
                            style={{ ...styles.searchBox, width: '100%', border: '2px solid #ddd' }} 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)} 
                        />
                    </div>
                </div>
            </div>

            {/* Thẻ xem trước vật phẩm chuẩn bị Mint */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '15px', background: '#e8f4fd', borderRadius: '12px', marginBottom: '20px' }}>
                <img src={getPreviewImage(id)} style={{ width: '50px', height: '50px', objectFit: 'contain' }} alt="preview" />
                <div>
                    <span style={{ fontSize: '12px', color: '#2980b9', fontWeight: 'bold', textTransform: 'uppercase' }}>Xác nhận phát hành:</span>
                    <div style={{ fontWeight: 'bold', color: '#2c3e50' }}>{amount || 0} x {id === "1" ? "Hạt Cafe" : id === "2" ? "Máy xay" : id === "3" ? "Espresso" : "Bàn ghế"}</div>
                </div>
            </div>

            <button 
                style={{ 
                    ...styles.adminBtn, 
                    width: '100%', 
                    height: '55px', 
                    fontSize: '18px', 
                    fontWeight: 'bold',
                    background: 'linear-gradient(135deg, #2c3e50 0%, #e4e2e2 100%)',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                    transition: 'all 0.3s ease'
                }} 
                onClick={issueTokens}
                onMouseOver={(e) => e.target.style.transform = 'scale(1.02)'}
                onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
            >
                🚀 PHÁT HÀNH NGAY
            </button>
        </div>
    );
};