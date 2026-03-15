const Navbar = ({ account, balance, reputation, activeTab, setActiveTab, connectWallet, disconnectWallet, isAdmin }) => (
  <nav style={styles.navbar}>
    <div style={{fontWeight: 'bold', fontSize: '20px'}}>☕ CAFE BLOCKCHAIN</div>
    <div style={styles.navMenu}>
      <button style={activeTab === 'market' ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("market")}>CỬA HÀNG</button>
      <button style={activeTab === 'inventory' ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("inventory")}>KHO HÀNG</button>
      <button style={activeTab === 'craft' ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("craft")}>CHẾ TẠO</button>
      {/* THÊM NÚT LỊCH SỬ Ở ĐÂY */}
      <button style={activeTab === 'history' ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("history")}>LỊCH SỬ</button>
      {isAdmin && <button style={activeTab === 'admin' ? styles.activeNavBtn : styles.navBtn} onClick={() => setActiveTab("admin")}>ADMIN</button>}
    </div>
    <div style={styles.navRight}>
      {account ? (
        <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
          <div style={styles.userBadge}>
            <span>💰 {balance} ETH</span>
            <span style={{marginLeft: '10px'}}>⭐ {reputation}</span>
          </div>
          <button onClick={disconnectWallet} style={{background: '#c62828', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer'}}>Thoát ví</button>
        </div>
      ) : <button style={styles.connectBtn} onClick={connectWallet}>Kết nối Ví</button>}
    </div>
  </nav>
);