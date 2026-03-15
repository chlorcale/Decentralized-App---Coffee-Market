const mongoose = require('mongoose');
const historySchema = new mongoose.Schema({
    walletAddress: String,
    itemId: Number,
    action: String,
    price: String,
    timestamp: Date
});
module.exports = mongoose.model('History', historySchema);