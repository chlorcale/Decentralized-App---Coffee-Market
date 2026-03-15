const express = require('express');
const router = express.Router();
const Item = require('../models/Item');

// 1. API: Lấy danh sách tất cả vật phẩm đang bán (Hiện lên Cửa hàng)
// 1. Route Reset (Phải để TRÊN CÙNG)
router.get('/reset-market', async (req, res) => {
    try {
        await Item.deleteMany({});
        res.status(200).json({ message: "Market đã sạch bóng!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Route lấy danh sách (Cũng để trên cái :id)
router.get('/', async (req, res) => {
    const items = await Item.find({ active: true });
    res.json(items);
});

// 3. Route lấy chi tiết theo ID (Phải để DƯỚI CÙNG)
router.get('/:id', async (req, res) => {
    try {
        const item = await Item.findOne({ itemId: req.params.id });
        res.json(item);
    } catch (err) {
        res.status(500).json({ error: "Lỗi này sẽ biến mất nếu sếp đổi chỗ Route" });
    }
});

module.exports = router; // PHẢI CÓ DÒNG NÀY để app.js nhận diện được