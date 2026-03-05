const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    complaintID: { type: String, required: true, unique: true },
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
        type: String,
        enum: ['Pothole', 'Garbage', 'Sewer Overflow', 'Broken Streetlight', 'Water Leakage', 'Other'],
        required: true
    },
    location: {
        lat: { type: Number },
        lng: { type: Number },
        address: { type: String }
    },
    imageURL: { type: String },
    description: { type: String },
    status: {
        type: String,
        enum: ['Pending', 'Assigned', 'In Progress', 'Resolved'],
        default: 'Pending'
    }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
