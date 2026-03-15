/**
 * FILE: frontend/src/App.js
 */
const { useState, useEffect } = React; // PHẢI CÓ DÒNG NÀY

function App() {
  // 1. Cấu hình
  const CONTRACT_ADDRESS = window.CONTRACT_ADDRESS; // Lấy từ index.html
  const BACKEND_URL = window.BACKEND_URL;           // Lấy từ index.html
  const CONTRACT_ABI = window.CONTRACT_ABI;         // Lấy từ index.html
  const styles = window.appStyles;                 // Lấy từ index.html
  
  // 2. Hook Web3 (Sửa lại cách gọi window)
  const { 
    account, 
    cafeContract, 
    balance, 
    reputation, 
    inventory, 
    tasks, 
    isAdmin, 
    connectWallet, 
    refreshAllData 
  } = window.useWeb3(CONTRACT_ADDRESS, CONTRACT_ABI, BACKEND_URL);

  // 3. States
  const [activeTab, setActiveTab] = useState("market");
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // 4. Effect sync giá Live từ Blockchain
  const fetchItems = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/items`, { params: { search: searchQuery } });
      const backendItems = res.data;

      if (cafeContract) {
        const liveItems = await Promise.all(backendItems.map(async (item) => {
          try {
            const auction = await cafeContract.auctions(item.itemId);
            const currentBid = ethers.utils.formatEther(auction.highestBid);
            const minPrice = ethers.utils.formatEther(auction.minPrice);
            
            return { 
              ...item, 
              price: currentBid !== "0.0" ? currentBid : minPrice,
              endTime: auction.endTime.toNumber() 
            };
          } catch (e) { return item; }
        }));
        setItems(liveItems);
      } else {
        setItems(backendItems);
      }
    } catch (err) {
      console.error("Lỗi tải Marketplace:", err);
    }
  };

  useEffect(() => {
    fetchItems();
    if (account && cafeContract) {
        refreshAllData(account, cafeContract);
    }
}, [activeTab, account, cafeContract]);

  // Kiểm tra xem styles có tồn tại không để tránh lỗi crash
  if (!styles) return <div>Đang tải giao diện...</div>;

  return (
    <div style={styles.container}>
      <Navbar 
        account={account} 
        balance={balance} 
        reputation={reputation} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        connectWallet={connectWallet} 
        isAdmin={isAdmin} 
      />
      
      <div style={styles.layout}>
        <Sidebar 
          tasks={tasks} 
          inventory={inventory} 
          cafeContract={cafeContract} 
          account={account} 
          refresh={refreshAllData} 
        />
        
        <main style={styles.main}>
          {activeTab === "market" && (
            <MarketView 
              items={items} 
              cafeContract={cafeContract} 
              account={account} 
              refresh={refreshAllData} 
            />
          )}

          {activeTab === "inventory" && (
            <InventoryView 
              inventory={inventory} 
              cafeContract={cafeContract} 
              account={account} 
              refresh={refreshAllData} 
            />
          )}

          {activeTab === "history" && (
            <HistoryView 
              cafeContract={cafeContract} 
              account={account} 
            />
          )}

          {activeTab === "craft" && (
            <CraftView 
              inventory={inventory} 
              cafeContract={cafeContract} 
              account={account} 
              refresh={refreshAllData} 
            />
          )}

          {activeTab === "admin" && isAdmin && (
            <AdminView 
              cafeContract={cafeContract} 
              account={account} 
              refresh={refreshAllData} 
            />
          )}
        </main>
      </div>
    </div>
  );
}

// Render ứng dụng (Dùng cho bản React CDN trong index.html)
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);