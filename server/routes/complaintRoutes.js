const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

// Multer Setup for Image Uploads
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

// Generate a random ID like C-1A2B3C
const generateComplaintID = () => {
    return 'C-' + crypto.randomBytes(3).toString('hex').toUpperCase();
};

// @route   POST /api/complaints
// @desc    Create a new complaint
// @access  Private (User)
router.post('/', protect, upload.single('image'), async (req, res) => {
    try {
        const { category, lat, lng, address, description } = req.body;

        const complaint = new Complaint({
            complaintID: generateComplaintID(),
            userID: req.user.id,
            category,
            location: { lat, lng, address },
            description,
            imageURL: req.file ? `/uploads/${req.file.filename}` : null
        });

        const savedComplaint = await complaint.save();

        // Reward +10 points to user
        await User.findByIdAndUpdate(req.user.id, {
            $inc: { rewardPoints: 10, complaintsSubmitted: 1 }
        });

        res.status(201).json(savedComplaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/complaints
// @desc    Get current user's complaints
// @access  Private (User)
router.get('/', protect, async (req, res) => {
    try {
        const complaints = await Complaint.find({ userID: req.user.id }).sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/complaints/test
// @desc    Get all complaints
// @access  Private (Admin)
router.get('/all', protect, admin, async (req, res) => {
    try {
        const complaints = await Complaint.find({}).populate('userID', 'name email').sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/complaints/:id
// @desc    Get a specific complaint
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

        // Check if user owns it or is admin
        if (complaint.userID.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/complaints/:id/status
// @desc    Update complaint status
// @access  Private (Admin)
router.put('/:id/status', protect, admin, async (req, res) => {
    try {
        const { status } = req.body;

        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

        const previousStatus = complaint.status;
        complaint.status = status;
        await complaint.save();

        // Reward logic based on status transition
        if (status !== previousStatus) {
            if (status === 'Assigned') { // Verified -> Assigned essentially
                await User.findByIdAndUpdate(complaint.userID, { $inc: { rewardPoints: 5 } });
            }
            if (status === 'Resolved' && previousStatus !== 'Resolved') {
                await User.findByIdAndUpdate(complaint.userID, {
                    $inc: { rewardPoints: 10, complaintsResolved: 1 }
                });
            }
        }

        res.json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
