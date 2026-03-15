const { useState, useEffect } = React;

window.useWeb3 = (CONTRACT_ADDRESS, CONTRACT_ABI, BACKEND_URL) => {
    const [account, setAccount] = useState(null);
    const [cafeContract, setCafeContract] = useState(null);
    const [balance, setBalance] = useState("0");
    const [reputation, setReputation] = useState(0);
    const [inventory, setInventory] = useState([]);
    const [tasks, setTasks] = useState({ buyCount: 0, consumeCount: 0, dailyLogin: false });
    const [isAdmin, setIsAdmin] = useState(false);

    // Tự động kết nối lại khi F5
    useEffect(() => {
        const savedAccount = localStorage.getItem("connectedAccount");
        if (savedAccount && window.ethereum) {
            connectWallet();
        }
    }, []);

    const refreshAllData = async (userAddress, contract) => {
        if (!userAddress || !contract) return;
        try {
            const provider = new ethers.providers.Web3Provider(window.ethereum);
            
            // 1. Cập nhật Số dư & Uy tín
            const rawBal = await provider.getBalance(userAddress);
            setBalance(parseFloat(ethers.utils.formatEther(rawBal)).toFixed(4));
            
            const rep = await contract.reputation(userAddress);
            setReputation(rep.toNumber());

            // 2. KIỂM TRA QUYỀN ADMIN (Sếp đang thiếu đoạn này!)
            try {
                const ownerAddress = await contract.owner();
                setIsAdmin(ownerAddress.toLowerCase() === userAddress.toLowerCase());
                console.log("Quyền Admin:", ownerAddress.toLowerCase() === userAddress.toLowerCase());
            } catch (e) {
                console.warn("Contract không có hàm owner() hoặc lỗi check Admin");
            }

            // 3. Cập nhật Kho hàng (Inventory)
            const ids = [1, 2, 3]; 
            const balances = await contract.balanceOfBatch([userAddress, userAddress, userAddress], ids);
            
            const mappedInventory = ids.map((id, i) => ({
                id,
                name: window.getItemName ? window.getItemName(id) : `Item ${id}`,
                amount: balances[i].toNumber()
            })).filter(x => x.amount > 0);
            
            setInventory(mappedInventory);

            // 4. Cập nhật Nhiệm vụ từ Backend
            const res = await axios.post(`${BACKEND_URL}/user/login`, { walletAddress: userAddress });
            if (res.data && res.data.tasks) {
                setTasks(res.data.tasks);
            }
        } catch (err) { 
            console.error("⚠️ Lỗi đồng bộ dữ liệu:", err); 
        }
    };

    const connectWallet = async () => {
        if (window.ethereum) {
            try {
                const provider = new ethers.providers.Web3Provider(window.ethereum);
                const accounts = await provider.send("eth_requestAccounts", []);
                const instance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider.getSigner());
                
                setAccount(accounts[0]);
                setCafeContract(instance);
                localStorage.setItem("connectedAccount", accounts[0]);
                
                // Sau khi kết nối xong thì chạy refresh để check Admin luôn
                await refreshAllData(accounts[0], instance);
            } catch (err) { console.error("Connection failed", err); }
        } else {
            alert("Vui lòng cài đặt MetaMask!");
        }
    };

    const disconnectWallet = () => {
        setAccount(null);
        setCafeContract(null);
        setIsAdmin(false);
        localStorage.removeItem("connectedAccount");
        window.location.reload(); 
    };

    return { account, cafeContract, balance, reputation, inventory, tasks, isAdmin, connectWallet, disconnectWallet, refreshAllData };
};