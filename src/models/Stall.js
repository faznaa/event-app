const mongoose = require('mongoose');

const stallSchema = new mongoose.Schema({
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    layoutElementId: {
        type: String,
        required: true
    },
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    },
    label: String,
    price: Number,
    dimensions: {
        w: Number,
        h: Number
    },
    color: String,
    status: {
        type: String,
        enum: ['available', 'pending', 'booked'],
        default: 'available'
    },
    lastBookedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Index for faster queries
stallSchema.index({ eventId: 1, status: 1 });

const Stall = mongoose.model('Stall', stallSchema);

module.exports = Stall;
