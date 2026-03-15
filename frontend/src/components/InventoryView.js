const InventoryView = ({ inventory, templates, cafeContract, account, refresh }) => {
    const styles = window.appStyles;
    const [loading, setLoading] = React.useState(false);

    // 1. Chốt chặn: Nếu chưa có dữ liệu giao diện
    if (!styles) return <div style={{ padding: '50px', textAlign: 'center' }}>Đang tải giao diện...</div>;
    
    const safeInventory = inventory || [];

    // 2. Logic tiêu thụ vật phẩm (Sửa tên hàm khớp với Contract: consumeItem)
    const handleConsume = async (id) => {
        if (!cafeContract) return;
        setLoading(true);
        try {
            // Gọi hàm tiêu thụ trong Smart Contract của ông
            const tx = await cafeContract.consumeItem(id);
            window.showToast("⏳ Đang thực hiện tiêu thụ...", "success");
            
            await tx.wait();
            window.showToast("😋 Tuyệt vời! Bạn đã sử dụng vật phẩm.", "success");
            
            // Làm mới toàn bộ dữ liệu (Kho đồ + Uy tín trên Navbar)
            refresh(account, cafeContract);
        } catch (err) {
            console.error(err);
            window.showToast("❌ Lỗi: " + (err.reason || "Không thể tiêu thụ vật phẩm này"), "error");
        } finally {
            setLoading(false);
        }
    };

    // 3. Logic Đăng bán / Đấu giá (Tự động kiểm tra Approval)
    const handleStartAuction = async (id) => {
        const price = prompt("Nhập giá bán khởi điểm (ETH):", "0.01");
        if (!price || isNaN(price)) return;

        setLoading(true);
        try {
            // Bước A: Kiểm tra xem đã cấp quyền cho Contract lấy đồ chưa (Approval)
            const isApproved = await cafeContract.isApprovedForAll(account, cafeContract.address);
            if (!isApproved) {
                window.showToast("⏳ Cấp quyền cho hệ thống quản lý vật phẩm...", "success");
                const approveTx = await cafeContract.setApprovalForAll(cafeContract.address, true);
                await approveTx.wait();
            }

            // Bước B: Thực hiện đăng bán (Ví dụ sử dụng listItem cho Marketplace)
            // Nếu ông muốn dùng Đấu giá hãy đổi thành cafeContract.startAuction(...)
            const tx = await cafeContract.listItem(id, ethers.utils.parseEther(price));
            
            window.showToast("⏳ Đang đăng vật phẩm lên chợ...", "success");
            await tx.wait();
            
            window.showToast("✅ Đã đăng bán thành công!", "success");
            refresh(account, cafeContract);
        } catch (err) {
            console.error(err);
            window.showToast("❌ Lỗi: " + (err.reason || "Giao dịch thất bại"), "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px', minHeight: '80vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ color: '#3e2723', margin: 0 }}>🎒 Kho hàng của bạn</h2>
                <button 
                    onClick={() => refresh(account, cafeContract)} 
                    style={{ padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', border: '1px solid #ddd' }}
                >
                    🔄 Làm mới kho
                </button>
            </div>
            
            <div style={styles.grid}>
                {safeInventory.length > 0 ? safeInventory.map(item => {
                    // TÌM THÔNG TIN CHI TIẾT TỪ BACKEND TEMPLATES
                    const detail = templates.find(t => t.contractId === item.id);

                    return (
                        <div key={item.id} style={{ ...styles.glassCard, position: 'relative' }}>
                            {/* Hiển thị loại vật phẩm (Tag nhỏ) */}
                            {detail && (
                                <span style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '10px', background: '#eee', padding: '2px 6px', borderRadius: '4px' }}>
                                    {detail.itemType === 0 ? "Nguyên liệu" : detail.itemType === 1 ? "Công cụ" : "Thành phẩm"}
                                </span>
                            )}

                            <img 
                                src={detail ? detail.imageUrl : (window.getItemImage ? window.getItemImage(item.id) : "assets/default.png")} 
                                style={{ width: '100px', height: '100px', objectFit: 'contain', marginBottom: '10px' }} 
                                alt={item.name}
                            />
                            
                            <h4 style={{ margin: '10px 0 5px 0' }}>
                                {detail ? detail.name : (window.getItemName ? window.getItemName(item.id) : `Vật phẩm #${item.id}`)}
                            </h4>
                            
                            <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Số lượng: <strong>{item.amount}</strong></p>
                            
                            {detail && detail.description && (
                                <p style={{ fontSize: '11px', color: '#888', fontStyle: 'italic', marginBottom: '15px' }}>
                                    {detail.description}
                                </p>
                            )}

                            <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                                {/* Nút tiêu thụ: Chỉ hiện cho Thành phẩm (ID 3 hoặc itemType 2) */}
                                {(item.id === 3 || (detail && detail.itemType === 2)) && (
                                    <button 
                                        style={{ ...styles.buyBtn, background: '#6d4c41', fontSize: '13px' }} 
                                        onClick={() => handleConsume(item.id)}
                                        disabled={loading}
                                    >
                                        ☕ Sử dụng ngay
                                    </button>
                                )}
                                
                                <button 
                                    style={{ ...styles.buyBtn, background: '#2e7d32', fontSize: '13px' }} 
                                    onClick={() => handleStartAuction(item.id)}
                                    disabled={loading}
                                >
                                    💰 Đăng bán
                                </button>
                            </div>
                        </div>
                    );
                }) : (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px', background: 'rgba(255,255,255,0.6)', borderRadius: '20px', border: '2px dashed #ccc' }}>
                        <p style={{ fontSize: '18px', color: '#666' }}>Kho hàng đang trống rỗng.</p>
                        <p style={{ fontSize: '14px', color: '#888' }}>Hãy đi mua sắm hoặc chế tạo sản phẩm mới nhé! ☕</p>
                    </div>
                )}
            </div>
        </div>
    );
};