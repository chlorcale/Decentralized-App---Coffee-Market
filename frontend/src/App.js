/**
 * FILE: frontend/src/App.js
 */
const { useState, useEffect } = React;

function App() {
    // --- 1. QUẢN LÝ THÔNG BÁO (TOAST) ---
    const [toasts, setToasts] = useState([]);

    window.showToast = (message, type = "success") => {
        const id = Date.now();
        const newToast = { id, message, type };
        setToasts((prev) => [...prev, newToast]);
        setTimeout(() => {
            setToasts((prev) => prev.filter(t => t.id !== id));
        }, 3000);
    };

    // --- 2. QUẢN LÝ CÀI ĐẶT CÁ NHÂN (SETTINGS) ---
    const [settings, setSettings] = useState(() => {
        const saved = localStorage.getItem('user_settings');
        return saved ? JSON.parse(saved) : {
            userName: "Sếp Tổng",
            darkMode: true,
            bgUrl: "assets/background.jpg" 
        };
    });

    useEffect(() => {
        localStorage.setItem('user_settings', JSON.stringify(settings));
    }, [settings]);

    // --- 3. KẾT NỐI WEB3 ---
    const BACKEND_URL = window.BACKEND_URL;
    const { 
        account, cafeContract, balance, reputation, 
        inventory, tasks, isAdmin, disconnectWallet,
        connectWallet, refreshAllData 
    } = window.useWeb3(window.CONTRACT_ADDRESS, window.CONTRACT_ABI, BACKEND_URL);

    // --- 4. QUẢN LÝ TRẠNG THÁI GIAO DIỆN ---
    const [activeTab, setActiveTab] = useState("market");
    const [items, setItems] = useState([]); 
    const [templates, setTemplates] = useState([]); 
    const styles = window.appStyles;

    // --- 5. LOGIC STYLE ĐỘNG (CHỐNG NHỨC MẮT) ---
    const isDark = settings.darkMode;
    const dynamicStyles = {
    container: {
      ...styles.container,
      backgroundImage: `url("${settings.bgUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      transition: 'all 0.5s ease',
      // Thêm một lớp phủ mờ toàn màn hình để hình nền không đâm vào mắt
      backgroundColor: isDark ? '#1a0f0e' : '#fdfaf6', 
    },
    glassCard: {
      ...styles.glassCard,
      // Dùng màu đặc 100%, bỏ hoàn toàn độ trong suốt (transparency)
      background: isDark ? '#231512' : '#ffffff', 
      color: isDark ? '#e0d6d3' : '#443322', // Chữ không dùng trắng tinh để tránh chói
      border: isDark ? '1px solid #3d2b27' : '1px solid #e0d7d5',
      boxShadow: isDark ? '0 10px 30px rgba(0,0,0,0.5)' : '0 10px 30px rgba(0,0,0,0.05)',
    },
    sidebar: {
      ...styles.sidebar,
      background: isDark ? '#1c100e' : '#f8f1ef', 
      color: isDark ? '#dccfcb' : '#443322',
      borderRight: isDark ? '1px solid #3d2b27' : '1px solid #e0d7d5',
    },
    mainArea: {
      // MainArea giờ là một khối đệm nhẹ để tách biệt card với background
      backgroundColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.4)',
      borderRadius: '24px',
      padding: '20px',
      margin: '10px',
      minHeight: '80vh'
    }
  };

    // --- 6. HÀM LẤY DỮ LIỆU TỪ BLOCKCHAIN & BACKEND ---
    const fetchTemplates = async () => {
        if (!cafeContract) return;
        try {
            const counter = await cafeContract.itemCounter();
            const allTemplates = [];
            for (let i = 1; i <= counter.toNumber(); i++) {
                const t = await cafeContract.itemTemplates(i);
                if (t.exists) {
                    allTemplates.push({
                        contractId: i,
                        name: t.name,
                        description: t.description,
                        imageUrl: t.imageUrl,
                        itemType: t.itemType.toNumber(),
                        minRepRequired: t.minRepRequired.toNumber() 
                    });
                }
            }
            setTemplates(allTemplates);
        } catch (err) {
            console.error("Lỗi load Templates:", err);
        }
    };

    const fetchMarketItems = async () => {
        try {
            const res = await axios.get(`${BACKEND_URL}/market`);
            const mergedItems = res.data.map(mItem => {
                const template = templates.find(t => t.contractId === mItem.itemId);
                return {
                    ...mItem,
                    ...template,
                    isLocked: reputation < (template?.minRepRequired || 0) 
                };
            });
            setItems(mergedItems);
        } catch (err) {
            console.error("Lỗi Marketplace:", err);
        }
    };

    // --- 7. EFFECTS ---
    useEffect(() => {
        if (cafeContract) fetchTemplates();
    }, [cafeContract]);

    useEffect(() => {
        if (activeTab === "market") fetchMarketItems();
    }, [activeTab, account, cafeContract, templates]);

    if (!styles) return <div style={{padding: '50px', color: 'white'}}>Đang tải giao diện...</div>;

    // --- 8. RENDER GIAO DIỆN CHÍNH ---
    return (
        <div style={dynamicStyles.container}>
            {/* Thanh điều hướng */}
            <Navbar 
                account={account} 
                balance={balance} 
                reputation={reputation} 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                connectWallet={connectWallet} 
                disconnectWallet={disconnectWallet}
                isAdmin={isAdmin}
                settings={settings}
                setSettings={setSettings}
            />
            
            <div style={styles.layout}>
                {/* Thanh bên trái */}
                <Sidebar 
                    tasks={tasks} 
                    inventory={inventory} 
                    cafeContract={cafeContract} 
                    account={account} 
                    refresh={() => refreshAllData(account, cafeContract)}
                    customStyle={dynamicStyles.sidebar} 
                />
                
                {/* Nội dung hiển thị chính */}
                <main style={dynamicStyles.mainArea}>
                    {activeTab === "market" && (
                        <MarketView 
                            items={items} 
                            userReputation={reputation} 
                            cafeContract={cafeContract} 
                            account={account} 
                            refresh={() => refreshAllData(account, cafeContract)} 
                            cardStyle={dynamicStyles.glassCard}
                        />
                    )}

                    {activeTab === "inventory" && (
                        <InventoryView 
                            inventory={inventory} 
                            templates={templates}
                            cafeContract={cafeContract} 
                            account={account} 
                            refresh={() => refreshAllData(account, cafeContract)} 
                            cardStyle={dynamicStyles.glassCard}
                        />
                    )}

                    {activeTab === "craft" && (
                        <CraftView 
                            inventory={inventory} 
                            templates={templates} 
                            userReputation={reputation} 
                            cafeContract={cafeContract} 
                            account={account} 
                            refresh={refreshAllData} 
                            cardStyle={dynamicStyles.glassCard}
                        />
                    )}

                    {activeTab === "admin" && isAdmin && (
                        <AdminView 
                            cafeContract={cafeContract} 
                            templates={templates}
                            account={account} 
                            refresh={() => { fetchTemplates(); refreshAllData(account, cafeContract); }} 
                            cardStyle={dynamicStyles.glassCard}
                        />
                    )}

                    {activeTab === "history" && (
                        <HistoryView 
                            address={account} 
                            cafeContract={cafeContract} 
                        />
                    )}
                </main>
            </div>

            {/* Hệ thống Toast Thông báo */}
            <div className="toast-container">
                {toasts.map(t => (
                    <div key={t.id} className="toast-card animate__animated animate__fadeInRight" 
                         style={{ 
                            borderLeft: t.type === 'success' ? '5px solid #2e7d32' : '5px solid #d32f2f'
                         }}>
                        <span>{t.type === 'success' ? '✅' : '❌'}</span>
                        <span style={{ fontWeight: '600' }}>{t.message}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}