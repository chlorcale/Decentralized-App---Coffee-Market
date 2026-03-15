const styles = window.appStyles;

const MarketView = ({ items, cafeContract, account, refresh }) => {
  const [bidAmounts, setBidAmounts] = React.useState({});

  const buyItem = async (itemId, minPrice) => {
    if (!cafeContract) return alert("Vui lòng kết nối ví!");
    const inputAmount = bidAmounts[itemId];
    const amountToBid = inputAmount && inputAmount !== "" ? inputAmount : (parseFloat(minPrice) + 0.1).toString();

    try {
      const tx = await cafeContract.bid(itemId, { 
        value: ethers.utils.parseEther(amountToBid),
        gasLimit: 1000000 
      });
      await tx.wait();
      alert("🎉 Đấu giá thành công!");
      refresh(account, cafeContract);
    } catch (err) {
      alert("Lỗi: Giá đấu phải thấp hơn số dư hoặc cao hơn giá hiện tại!");
    }
  };

  return (
    <div style={styles.marketContainer}>
      <div style={styles.grid}>
        {items.map(item => {
          // LOGIC DÒ TÌM ID: Nếu Backend trả về itemId là 10 nhưng id thực là 1, nó sẽ lấy 1
          const realId = item.id || item.itemId; 

          return (
            <div key={item.itemId} style={styles.glassCard}>
              <div style={{ marginBottom: '15px' }}>
                <img 
  src={window.getItemImage(item.id || item.itemId)} 
  style={{ width: '100%', height: '140px', objectFit: 'contain' }} 
  alt={item.name}
/>
              </div>
              <h4 style={{color: '#3e2723'}}>{item.name}</h4>
              <p style={styles.priceTxt}>Giá live: <strong style={{color: '#d32f2f'}}>{item.price} ETH</strong></p>
              <input 
                type="number" step="0.1" placeholder="Giá đấu..." style={styles.bidInput} 
                onChange={(e) => setBidAmounts({...bidAmounts, [item.itemId]: e.target.value})}
                value={bidAmounts[item.itemId] || ""}
              />
              <button style={styles.buyBtn} onClick={() => buyItem(item.itemId, item.price)}>Đấu giá ngay</button>
            </div>
          );
        })}
      </div>
    </div>
  );
};