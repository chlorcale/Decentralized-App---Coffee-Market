/**
 * FILE: components/AdminView.js
 */
const { useState, useEffect } = React;

const AdminView = ({ cafeContract, account, refresh, templates }) => {
  const styles = window.appStyles;
  
  // Tự động yêu cầu App.js nạp lại templates nếu danh sách rỗng khi vừa vào tab Admin
  useEffect(() => {
    if (!templates || templates.length === 0) {
      console.log("🛠 AdminView: Danh sách rỗng, đang yêu cầu nạp lại...");
      refresh();
    }
  }, [cafeContract]);

  // States cho Form tạo vật phẩm
  const [newItem, setNewItem] = useState({
    name: "", description: "", imageUrl: "", itemType: 0, minRep: 0
  });

  // States cho Form thiết lập công thức
  const [recipe, setRecipe] = useState({
    outputId: "", inputIds: "", amounts: "", toolId: 0
  });

  // States cho Mint
  const [mintData, setMintData] = useState({ itemId: '', amount: '', targetAddress: account || "" });

  // 1. Hàm tạo vật phẩm mới
  const handleCreateTemplate = async () => {
    try {
        if (!newItem.name || !newItem.imageUrl) {
            return window.showToast("Vui lòng điền đủ thông tin!", "error");
        }
        const tx = await cafeContract.createItemTemplate(
            newItem.name,
            newItem.description,
            newItem.imageUrl,
            parseInt(newItem.itemType),
            parseInt(newItem.minRep)
        );
        window.showToast("⏳ Đang gửi giao dịch...", "success");
        await tx.wait();
        window.showToast("✨ Ban hành vật phẩm mới thành công!", "success");
        refresh(); // Nạp lại danh sách sau khi tạo
    } catch (err) {
        console.error(err);
        window.showToast("❌ Lỗi tạo vật phẩm!", "error");
    }
  };

  // 2. Hàm thiết lập công thức
  const handleSetRecipe = async () => {
    try {
      const inputs = recipe.inputIds.split(",").map(id => parseInt(id.trim()));
      const amounts = recipe.amounts.split(",").map(a => parseInt(a.trim()));
      
      const tx = await cafeContract.setRecipe(
        parseInt(recipe.outputId),
        inputs,
        amounts,
        parseInt(recipe.toolId)
      );
      window.showToast("⏳ Đang lưu công thức...", "success");
      await tx.wait();
      window.showToast("🍳 Công thức đã được kích hoạt!", "success");
      refresh();
    } catch (err) {
      console.error(err);
      window.showToast("❌ Lỗi: Kiểm tra ID vật phẩm!", "error");
    }
  };

  // 3. Hàm Mint
  const handleMint = async () => {
    if (!mintData.itemId || !mintData.amount) {
        return window.showToast("Vui lòng nhập đủ ID và số lượng", "error");
    }
    try {
        const tx = await cafeContract.adminMint(
            mintData.targetAddress || account, 
            mintData.itemId, 
            mintData.amount
        );
        window.showToast("⏳ Đang đúc vật phẩm...", "success");
        await tx.wait();
        window.showToast("✅ Đã Mint thành công!", "success");
        refresh();
    } catch (err) {
        console.error(err);
        window.showToast("❌ Lỗi khi Mint!", "error");
    }
  };

  return (
    <div style={{ padding: '20px' }} className="animate__animated animate__fadeIn">
      <h2 style={{ color: '#ffa726', borderBottom: '2px solid rgba(255,167,38,0.3)', paddingBottom: '10px' }}>
        ⚙️ Quản Trị Hệ Thống (Admin)
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginTop: '20px' }}>
        
        {/* KHỐI 1: TẠO VẬT PHẨM */}
        <div style={styles.glassCard}>
          <h3 style={{ color: '#ffcc80', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>🏗️ Ban Hành Vật Phẩm</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left', marginTop: '15px' }}>
            <label style={{fontSize: '12px'}}>Tên & Mô tả:</label>
            <div style={{display: 'flex', gap: '10px'}}>
                <input style={{...styles.bidInput, flex: 1}} placeholder="Tên" onChange={e => setNewItem({...newItem, name: e.target.value})} />
                <input style={{...styles.bidInput, flex: 2}} placeholder="Mô tả ngắn" onChange={e => setNewItem({...newItem, description: e.target.value})} />
            </div>
            
            <label style={{fontSize: '12px'}}>Ảnh & Level yêu cầu:</label>
            <div style={{display: 'flex', gap: '10px'}}>
                <input style={{...styles.bidInput, flex: 2}} placeholder="Link ảnh (URL)" onChange={e => setNewItem({...newItem, imageUrl: e.target.value})} />
                <input type="number" style={{...styles.bidInput, flex: 1}} placeholder="Min XP" onChange={e => setNewItem({...newItem, minRep: e.target.value})} />
            </div>
            
            <label style={{fontSize: '12px'}}>Phân loại:</label>
            <select style={{...styles.bidInput, width: '100%'}} onChange={e => setNewItem({...newItem, itemType: e.target.value})}>
              <option value="0">Nguyên liệu (Dùng là mất)</option>
              <option value="1">Công cụ (Dùng vĩnh viễn)</option>
              <option value="2">Thành phẩm (Có thể uống)</option>
            </select>

            <button style={styles.buyBtn} onClick={handleCreateTemplate}>PHÁT HÀNH VẬT PHẨM</button>
          </div>
        </div>

        {/* KHỐI 2: CÔNG THỨC */}
        <div style={styles.glassCard}>
          <h3 style={{ color: '#ffcc80', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>🍳 Thiết Lập Chế Tạo</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left', marginTop: '15px' }}>
            <label style={{fontSize: '12px'}}>Sản phẩm đầu ra (ID):</label>
            <input type="number" style={styles.bidInput} placeholder="ID món sẽ tạo ra" onChange={e => setRecipe({...recipe, outputId: e.target.value})} />
            
            <label style={{fontSize: '12px'}}>Nguyên liệu (ID) | Số lượng:</label>
            <div style={{display: 'flex', gap: '10px'}}>
                <input style={{...styles.bidInput, flex: 1}} placeholder="ID: 1, 4" onChange={e => setRecipe({...recipe, inputIds: e.target.value})} />
                <input style={{...styles.bidInput, flex: 1}} placeholder="SL: 1, 2" onChange={e => setRecipe({...recipe, amounts: e.target.value})} />
            </div>
            
            <label style={{fontSize: '12px'}}>ID Công cụ (nếu cần):</label>
            <input type="number" style={styles.bidInput} placeholder="Mặc định: 0" onChange={e => setRecipe({...recipe, toolId: e.target.value})} />

            <button style={{...styles.buyBtn, background: '#5d4037'}} onClick={handleSetRecipe}>XÁC NHẬN CÔNG THỨC</button>
          </div>
        </div>
      </div>

      {/* KHỐI 3: MINT ĐỒ */}
      <div style={{...styles.glassCard, marginTop: '25px', borderLeft: '6px solid #fb8c00'}}>
        <h3 style={{color: '#ffb74d'}}>🎁 Bơm Vật Phẩm (Admin Mint)</h3>
        <div style={{display: 'flex', gap: '15px', alignItems: 'flex-end', marginTop: '10px'}}>
            <div style={{flex: 1, textAlign: 'left'}}>
                <label style={{fontSize: '12px'}}>ID & Số lượng:</label>
                <div style={{display: 'flex', gap: '5px'}}>
                    <input type="number" placeholder="ID" style={styles.bidInput} value={mintData.itemId} onChange={e => setMintData({...mintData, itemId: e.target.value})} />
                    <input type="number" placeholder="SL" style={styles.bidInput} value={mintData.amount} onChange={e => setMintData({...mintData, amount: e.target.value})} />
                </div>
            </div>
            <div style={{flex: 2, textAlign: 'left'}}>
                <label style={{fontSize: '12px'}}>Ví nhận:</label>
                <input style={{...styles.bidInput, width: '100%'}} value={mintData.targetAddress} onChange={e => setMintData({...mintData, targetAddress: e.target.value})} />
            </div>
            <button onClick={handleMint} style={{...styles.buyBtn, width: '150px', marginBottom: '10px'}}>🚀 MINT</button>
        </div>
      </div>

      {/* DANH SÁCH VẬT PHẨM DƯỚI DẠNG BẢNG */}
      <div style={{ ...styles.glassCard, marginTop: '30px', padding: '0', overflow: 'hidden' }}>
        <div style={{padding: '15px', background: 'rgba(0,0,0,0.2)', textAlign: 'left', fontWeight: 'bold'}}>
            📊 Danh mục vật phẩm hệ thống ({templates.length})
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', color: '#eee', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <th style={{padding: '12px'}}>ID</th>
              <th>Ảnh</th>
              <th>Tên</th>
              <th>Loại</th>
              <th>Uy tín</th>
            </tr>
          </thead>
          <tbody>
            {templates.length > 0 ? templates.map(t => (
              <tr key={t.contractId} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{padding: '12px'}}><strong>#{t.contractId}</strong></td>
                <td><img src={t.imageUrl} width="35" height="35" style={{borderRadius: '5px', objectFit: 'cover'}} /></td>
                <td>{t.name}</td>
                <td>
                    <span style={{padding: '2px 8px', borderRadius: '10px', fontSize: '10px', background: t.itemType === 0 ? '#4e342e' : t.itemType === 1 ? '#01579b' : '#2e7d32'}}>
                        {t.itemType === 0 ? "Nguyên liệu" : t.itemType === 1 ? "Công cụ" : "Thành phẩm"}
                    </span>
                </td>
                <td style={{color: '#ffa726', fontWeight: 'bold'}}>{t.minRepRequired} XP</td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" style={{padding: '40px', color: '#888'}}>Đang tải danh sách vật phẩm... Hãy chắc chắn Backend và Ganache đang chạy.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};