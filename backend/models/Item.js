const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    itemId: { type: Number, required: true, unique: true },
    name: String,
    price: String,
    imageUrl: String,
    active: { type: Boolean, default: true }
});

module.exports = mongoose.model('Item', itemSchema);