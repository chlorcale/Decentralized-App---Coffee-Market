/**
 * FILE: hooks/useWeb3.js
 * Quản lý logic kết nối Blockchain, cập nhật số dư, uy tín và kho đồ động.
 */
const { useState, useEffect } = React;

window.useWeb3 = (CONTRACT_ADDRESS, CONTRACT_ABI, BACKEND_URL) => {
    const [account, setAccount] = useState(null);
    const [cafeContract, setCafeContract] = useState(null);
    const [balance, setBalance] = useState("0");
    const [reputation, setReputation] = useState(0);
    const [inventory, setInventory] = useState([]);
    const [tasks, setTasks] = useState({ buyCount: 0, consumeCount: 0, dailyLogin: false });
    const [isAdmin, setIsAdmin] = useState(false);

    // 1. Tự động kết nối lại nếu đã từng đăng nhập
    useEffect(() => {
        const savedAccount = localStorage.getItem("connectedAccount");
        if (savedAccount && window.ethereum) {
            connectWallet();
        }
    }, []);

    // 2. Hàm cập nhật dữ liệu tổng thể (Đồng bộ Blockchain & Backend)
    const refreshAllData = async (userAddress, contract) => {
        if (!userAddress || !contract) return;
        console.log("🔄 Đang đồng bộ dữ liệu cho:", userAddress);
        
        try {
            const provider = new ethers.providers.Web3Provider(window.ethereum);
            
            // --- Cập nhật Số dư ETH ---
            const rawBal = await provider.getBalance(userAddress);
            setBalance(parseFloat(ethers.utils.formatEther(rawBal)).toFixed(4));
            
            // --- Cập nhật Điểm uy tín (Reputation) ---
            const rep = await contract.reputation(userAddress);
            setReputation(rep.toNumber());

            // --- Kiểm tra quyền Admin ---
            try {
                const ownerAddress = await contract.owner();
                setIsAdmin(ownerAddress.toLowerCase() === userAddress.toLowerCase());
            } catch (e) {
                console.warn("Lỗi kiểm tra quyền Admin");
            }

            // --- Cập nhật Kho hàng (Inventory) động hoàn toàn ---
            // Thay vì [1,2,3], ta lấy toàn bộ ID đã được tạo từ counter
            const counter = await contract.itemCounter();
            const totalItems = counter.toNumber();
            
            if (totalItems > 0) {
                const ids = Array.from({ length: totalItems }, (_, i) => i + 1);
                const addresses = ids.map(() => userAddress);
                const balances = await contract.balanceOfBatch(addresses, ids);
                
                const mappedInventory = ids.map((id, i) => ({
                    id,
                    name: window.getItemName ? window.getItemName(id) : `Vật phẩm #${id}`,
                    amount: balances[i].toNumber()
                })).filter(x => x.amount > 0);
                
                setInventory(mappedInventory);
            }

            // --- Đồng bộ Nhiệm vụ với Backend ---
            try {
                const res = await axios.post(`${BACKEND_URL}/user/login`, { walletAddress: userAddress });
                if (res.data && res.data.tasks) {
                    setTasks(res.data.tasks);
                }
            } catch (err) {
                console.warn("Không kết nối được Backend để lấy Task");
            }

        } catch (err) { 
            console.error("⚠️ Lỗi đồng bộ dữ liệu:", err); 
        }
    };

    // 3. Hàm kết nối ví MetaMask
    const connectWallet = async () => {
        if (window.ethereum) {
            try {
                const provider = new ethers.providers.Web3Provider(window.ethereum);
                const accounts = await provider.send("eth_requestAccounts", []);
                
                if (!CONTRACT_ADDRESS || CONTRACT_ABI.length === 0) {
                    throw new Error("Chưa có cấu hình Contract từ Backend");
                }

                const instance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider.getSigner());
                
                setAccount(accounts[0]);
                setCafeContract(instance);
                localStorage.setItem("connectedAccount", accounts[0]);
                localStorage.setItem("isWalletConnected", "true");
                
                await refreshAllData(accounts[0], instance);
                if(window.showToast) window.showToast("Đã kết nối ví!", "success");

            } catch (err) { 
                console.error("Kết nối thất bại:", err);
                if(window.showToast) window.showToast("Lỗi kết nối ví!", "error");
            }
        } else {
            alert("Vui lòng cài đặt MetaMask!");
        }
    };

    // 4. Hàm đăng xuất (Sửa lỗi crash Navbar)
    const disconnectWallet = () => {
        setAccount(null);
        setBalance("0");
        setReputation(0);
        setIsAdmin(false);
        setInventory([]);
        
        localStorage.removeItem("connectedAccount");
        localStorage.removeItem("isWalletConnected");
        
        if(window.showToast) window.showToast("Đã đăng xuất", "success");
        
        // Reload để đảm bảo sạch state và ngắt các listener
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    };

    // 5. Trả về các biến và hàm cho App.js
    return {
        account,
        cafeContract,
        balance,
        reputation,
        inventory,
        tasks,
        isAdmin,
        connectWallet,
        disconnectWallet, // Chìa khóa để Navbar không bị lỗi
        refreshAllData
    };
};