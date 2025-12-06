const mongoose = require('mongoose');

const eventLayoutSchema = new mongoose.Schema({
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    outlineClosed: {
        type: Boolean,
        default: false
    },
    outlinePoints: [{
        x: Number,
        y: Number
    }],
    elements: [{
        id: String,
        type: {
            type: String,
            enum: ['entry', 'exit', 'stall-rect', 'stall-custom', 'path']
        },
        label: String,
        position: {
            x: Number,
            y: Number
        },
        size: {
            w: Number,
            h: Number
        },
        points: [{
            x: Number,
            y: Number
        }],
        width: Number
    }],
    version: Number
}, {
    timestamps: true
});

// Index for faster queries by eventId
eventLayoutSchema.index({ eventId: 1 });

const EventLayout = mongoose.model('EventLayout', eventLayoutSchema);

module.exports = EventLayout;
