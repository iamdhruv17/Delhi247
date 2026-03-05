const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    rewardPoints: { type: Number, default: 0 },
    complaintsSubmitted: { type: Number, default: 0 },
    complaintsResolved: { type: Number, default: 0 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
