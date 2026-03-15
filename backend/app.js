const express = require('express');
const mongoose = require('mongoose');
const { ethers } = require('ethers');
const cors = require('cors');

// Import Models (Sẽ tạo ở bước sau)
const itemRoutes = require('./routes/itemRoutes');
const Item = require('./models/Item');
const History = require('./models/History');
const User = require('./models/User'); // Thêm dòng này
const Task = require('./models/Task'); // Thêm dòng này
const Marketplace = require('./models/Marketplace');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://localhost:27017/cafeBlockchain');

const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:7545");
// Sếp nhớ lấy ABI từ file build/contracts/CafeBlockchain.json sau khi migrate nhé
const path = require('path');
const fs = require('fs');

// Đường dẫn trỏ thẳng vào file JSON mà Truffle vừa biên dịch xong
const contractPath = path.resolve(__dirname, '..', 'build', 'contracts', 'CafeBlockchain.json');
const contractJSON = JSON.parse(fs.readFileSync(contractPath, 'utf8'));

const contractABI = contractJSON.abi;
// Địa chỉ contract có thể lấy động từ mạng Ganache (5777) trong file JSON luôn
const networkId = "5777"; 
const contractAddress = contractJSON.networks[networkId].address;

const cafeContract = new ethers.Contract(contractAddress, contractABI, provider);

cafeContract.on("ItemPurchased", async (buyer, itemId, price) => {
    const address = buyer.toLowerCase();
    try {
        // LƯU VÀO LỊCH SỬ
        await History.create({
            walletAddress: address,
            itemId: itemId.toNumber(),
            action: "Mua vật phẩm",
            price: ethers.utils.formatEther(price),
            timestamp: new Date()
        });
        await Marketplace.findOneAndUpdate(
            { itemId: itemId.toNumber(), status: "open" }, 
            { $set: { status: "sold" } }
        );
        console.log("✅ Đã lưu lịch sử mua đồ cho:", address);
    } catch (err) {
        console.error("❌ Lỗi lưu lịch sử:", err);
    }
});



// Listener cho việc Tiêu thụ Cafe (Burn)

cafeContract.on("TransferSingle", async (operator, from, to, id, value) => {

    // Nếu 'to' là địa chỉ 0, nghĩa là vật phẩm bị tiêu hủy (Tiêu thụ)

    if (to === ethers.constants.AddressZero) {

        const address = from.toLowerCase();

        try {

            await Task.findOneAndUpdate(

                { walletAddress: address },

                {

                    $inc: { consumeCount: 1 },

                    $set: { "isCompleted.task1Consume": true }

                },

                { upsert: true }

            );

            console.log(`[Event] User ${address} đã tiêu thụ cafe!`);

        } catch (err) {

            console.error("[Error] Lỗi cập nhật tiêu thụ:", err);

        }

    }

});

// Lắng nghe khi có người rao bán vật phẩm lên chợ
// backend/app.js

cafeContract.on("ItemListed", async (seller, itemId, price) => {
    console.log(`📡 Phát hiện vật phẩm mới rao bán: ID ${itemId} bởi ${seller}`);
    try {
        // SỬA TẠI ĐÂY: Dùng Marketplace (giống API get) và status "open"
        await Marketplace.create({
            seller: seller.toLowerCase(),
            itemId: itemId.toNumber(),
            price: ethers.utils.formatEther(price),
            status: "open", // Đồng nhất với API get
            timestamp: new Date()
        });
        console.log("✅ Đã lưu vào Marketplace Database");
    } catch (err) {
        console.error("❌ Lỗi lưu Database:", err);
    }
});
cafeContract.on("ItemUnlisted", async (seller, itemId) => {
    try {
        await Marketplace.findOneAndUpdate(
            { itemId: itemId.toNumber(), seller: seller.toLowerCase(), status: "open" },
            { $set: { status: "unlisted" } }
        );
        console.log(`🗑️ Đã gỡ vật phẩm ${itemId} khỏi chợ`);
    } catch (err) {
        console.error("❌ Lỗi cập nhật hủy bán:", err);
    }
});
// Routes

app.use('/api/items', itemRoutes);


// API lấy tất cả vật phẩm đang được rao bán
app.get('/api/market', async (req, res) => {
    try {
        // Chỉ tìm những món có status là "open" (đang rao bán)
        const marketItems = await Marketplace.find({ status: "open" }).sort({ timestamp: -1 });
        res.status(200).json(marketItems);
    } catch (err) {
        console.error("Lỗi lấy danh sách chợ:", err);
        res.status(500).json({ error: "Lỗi server khi lấy danh sách chợ" });
    }
});
// API Login: Tự động đánh dấu tích xanh Đăng nhập
app.get('/api/history/:address', async (req, res) => {
    try {
        const address = req.params.address.toLowerCase();
        // Tìm trong bảng History (đã require ở đầu file)
        const logs = await History.find({ walletAddress: address }).sort({ timestamp: -1 });
        
        // Trả về danh sách, nếu rỗng thì trả về mảng [] (để Frontend không bị crash)
        res.status(200).json(logs);
    } catch (error) {
        console.error("Lỗi lấy lịch sử:", error);
        res.status(500).json({ error: "Lỗi server khi tải lịch sử" });
    }
});

app.post('/api/user/login', async (req, res) => {

    try {

        const { walletAddress } = req.body;

        if (!walletAddress) return res.status(400).json({ error: "Thiếu địa chỉ ví" });

       

        const address = walletAddress.toLowerCase();

       

        // Tìm hoặc tạo mới nhiệm vụ cho User này

        let userTask = await Task.findOneAndUpdate(

            { walletAddress: address },

            { $set: { dailyLogin: true } },

            { upsert: true, returnDocument: 'after' }

        );

       

        res.status(200).json({ tasks: userTask });

    } catch (error) {

        res.status(500).json({ error: error.message });

    }

});

// backend/app.js
app.get('/api/config', (req, res) => {
    try {
        const contractPath = path.resolve(__dirname, '../build/contracts/CafeBlockchain.json');
        const contractJSON = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
        const networkId = Object.keys(contractJSON.networks)[0]; 
        
        res.json({
            address: contractJSON.networks[networkId].address,
            abi: contractJSON.abi
        });
    } catch (error) {
        res.status(500).json({ error: "Lỗi đọc file build. Hãy chạy truffle migrate trước!" });
    }
});

app.listen(5000, () => console.log("🚀 Backend Cafe đang chạy tại port 5000"));