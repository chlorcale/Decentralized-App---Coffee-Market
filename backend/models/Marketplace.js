const mongoose = require('mongoose');

const MarketplaceSchema = new mongoose.Schema({
    seller: String,
    itemId: Number,
    price: String, // Lưu dạng String để tránh sai số thập phân
    status: { type: String, default: "open" }, // open: đang bán, sold: đã bán
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Marketplace', MarketplaceSchema);