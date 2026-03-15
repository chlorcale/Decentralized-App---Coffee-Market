/**
 * FILE: components/Navbar.js
 */
const Navbar = ({ account, balance, reputation, activeTab, setActiveTab, connectWallet, disconnectWallet, isAdmin, settings, setSettings }) => {
  const styles = window.appStyles;
  const [showSettings, setShowSettings] = React.useState(false);

  // --- LOGIC TÍNH TOÁN LEVEL & PROGRESS ---
  const getLevelInfo = (rep) => {
    const r = parseInt(rep || 0);
    if (r < 50) return { lvl: 1, name: "Tập sự", min: 0, max: 50 };
    if (r < 150) return { lvl: 2, name: "Pha chế", min: 50, max: 150 };
    if (r < 300) return { lvl: 3, name: "Chuyên gia", min: 150, max: 300 };
    return { lvl: 4, name: "Bậc thầy", min: 300, max: 1000 }; 
  };

  const info = getLevelInfo(reputation);
  const progress = ((reputation - info.min) / (info.max - info.min)) * 100;

  // Render modal cài đặt
  const renderSettingsModal = () => (
    <div style={{
      position: 'absolute', top: '70px', right: '20px', 
      background: settings.darkMode ? '#2d1b18' : '#fff',
      color: settings.darkMode ? '#fff' : '#333',
      padding: '20px', borderRadius: '15px', 
      boxShadow: '0 10px 30px rgba(0,0,0,0.5)', zIndex: 1000, 
      width: '280px', border: '1px solid rgba(255,255,255,0.1)'
    }} className="animate__animated animate__fadeInDown">
      <h3 style={{ marginTop: 0, fontSize: '16px' }}>🛠️ Tùy chỉnh cửa hàng</h3>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ fontSize: '12px', display: 'block', marginBottom: '5px' }}>Tên hiển thị:</label>
        <input 
          type="text"
          style={{ width: '90%', padding: '8px', borderRadius: '8px', border: '1px solid #555' }}
          value={settings.userName}
          onChange={(e) => setSettings({...settings, userName: e.target.value})}
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ fontSize: '12px', display: 'block', marginBottom: '5px' }}>Link hình nền tự do:</label>
        <input 
          type="text"
          placeholder="https://..."
          style={{ width: '90%', padding: '8px', borderRadius: '8px', border: '1px solid #555' }}
          value={settings.bgUrl}
          onChange={(e) => setSettings({...settings, bgUrl: e.target.value})}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <span style={{ fontSize: '13px' }}>Chế độ tối:</span>
        <input 
          type="checkbox" 
          checked={settings.darkMode} 
          style={{ cursor: 'pointer', width: '20px', height: '20px' }}
          onChange={() => setSettings({...settings, darkMode: !settings.darkMode})}
        />
      </div>

      <button 
        onClick={() => setShowSettings(false)}
        style={{ width: '100%', padding: '10px', background: '#ffa726', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
      >
        Lưu & Đóng
      </button>
    </div>
  );

  return (
    <nav style={{ 
      ...styles.navbar, 
      backgroundColor: settings.darkMode ? '#3e2723' : '#f5f5f5',
      color: settings.darkMode ? '#fff' : '#333',
      borderBottom: settings.darkMode ? 'none' : '1px solid #ddd'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        <h2 style={{ margin: 0, color: settings.darkMode ? '#fff' : '#3e2723', cursor: 'pointer' }} onClick={() => setActiveTab("market")}>
          ☕ {settings.userName || "Cafe Market"}
        </h2>
        
        {/* --- THANH TIẾN TRÌNH LEVEL --- */}
        {account && (
          <div style={{ 
            background: settings.darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', 
            padding: '5px 15px', borderRadius: '20px', border: '1px solid rgba(127,127,127,0.2)',
            display: 'flex', alignItems: 'center', gap: '10px'
          }}>
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#ffa726' }}>LVL {info.lvl}</div>
            <div style={{ width: '100px', height: '8px', background: '#444', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
              <div style={{ width: `${Math.min(progress, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #ffa726, #fb8c00)', transition: 'width 0.5s ease' }}></div>
            </div>
            <div style={{ fontSize: '11px', color: settings.darkMode ? '#ddd' : '#666' }}>{reputation} XP</div>
          </div>
        )}
      </div>

      <div style={styles.navMenu}>
        <button style={activeTab === "market" ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("market")}>🛒 Chợ</button>
        <button style={activeTab === "craft" ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("craft")}>🍳 Chế tạo</button>
        <button style={activeTab === "inventory" ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("inventory")}>🎒 Kho đồ</button>
        <button style={activeTab === "history" ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("history")}>📜 Lịch sử</button>
        
        {/* NÚT SETTINGS */}
        <button 
          style={{ ...styles.navBtn, color: '#ffa726' }} 
          onClick={() => setShowSettings(!showSettings)}
        >
          ⚙️ Cài đặt
        </button>

        {isAdmin && (
          <button style={activeTab === "admin" ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("admin")}>⚙️ Admin</button>
        )}
      </div>

      {showSettings && renderSettingsModal()}

      <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '15px' }}>
        {account ? (
            <>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 'bold', color: settings.darkMode ? '#fff' : '#333' }}>{balance} ETH</div>
                    <div style={{ color: '#ffa726', fontSize: '11px', fontWeight: 'bold' }}>{info.name}</div>
                </div>
                <button onClick={disconnectWallet} style={{ background: 'rgba(211,47,47,0.1)', border: '1px solid #d32f2f', color: '#d32f2f', padding: '5px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}>🚪 Thoát</button>
            </>
        ) : (
            <button style={styles.buyBtn} onClick={connectWallet}>Kết nối Ví</button>
        )}
      </div>
    </nav>
  );
};