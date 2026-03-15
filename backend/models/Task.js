const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    walletAddress: { 
        type: String, 
        required: true, 
        unique: true, 
        lowercase: true 
    },
    buyCount: { 
        type: Number, 
        default: 0 
    },
    consumeCount: { 
        type: Number, 
        default: 0 
    },
    dailyLogin: { 
        type: Boolean, 
        default: false 
    },
    isCompleted: {
        task1Consume: { type: Boolean, default: false },
        task2Buy: { type: Boolean, default: false }
    }
});

module.exports = mongoose.model('Task', taskSchema);