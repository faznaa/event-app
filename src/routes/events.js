const express = require('express');
const Event = require('../models/Event');
const { auth, adminAuth } = require('../middleware/auth');
const router = new express.Router();

// Create Event (Admin)
router.post('/', adminAuth, async (req, res) => {
    try {
        const event = new Event({
            ...req.body,
            createdBy: req.user._id
        });
        await event.save();
        res.status(201).send(event);
    } catch (e) {
        res.status(400).send(e);
    }
});

// Get All Events (Admin + Customer)
// Optionally filter by status for customers? The requirement says "Admin + Customer"
router.get('/', auth, async (req, res) => {
    try {
        const events = await Event.find({});
        res.send(events);
    } catch (e) {
        res.status(500).send(e);
    }
});

// Get Event by ID (Admin + Customer)
router.get('/:id', auth, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).send();
        }
        res.send(event);
    } catch (e) {
        res.status(500).send(e);
    }
});

// Update Event (Admin)
router.put('/:id', adminAuth, async (req, res) => {
    const updates = Object.keys(req.body);
    const allowedUpdates = ['name', 'description', 'venue', 'startDate', 'endDate', 'status'];
    const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

    if (!isValidOperation) {
        return res.status(400).send({ error: 'Invalid updates!' });
    }

    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).send();
        }

        updates.forEach((update) => event[update] = req.body[update]);
        await event.save();
        res.send(event);
    } catch (e) {
        res.status(400).send(e);
    }
});

// Delete Event (Admin)
router.delete('/:id', adminAuth, async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) {
            return res.status(404).send();
        }
        res.send(event);
    } catch (e) {
        res.status(500).send(e);
    }
});

const EventLayout = require('../models/EventLayout');

// Create/Update Event Layout (Admin)
router.post('/:id/layout', adminAuth, async (req, res) => {
    try {
        const eventId = req.params.id;

        // Check if event exists
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).send({ error: 'Event not found' });
        }

        // Check if layout exists, update or create
        let layout = await EventLayout.findOne({ eventId });

        if (layout) {
            // Update
            Object.assign(layout, req.body);
            layout.version = (layout.version || 0) + 1;
        } else {
            // Create
            layout = new EventLayout({
                ...req.body,
                eventId,
                version: 1
            });
        }

        await layout.save();
        res.status(201).send(layout);
    } catch (e) {
        res.status(400).send(e);
    }
});

// Get Event Layout (Admin + Customer)
router.get('/:id/layout', auth, async (req, res) => {
    try {
        const layout = await EventLayout.findOne({ eventId: req.params.id });
        if (!layout) {
            return res.status(404).send();
        }
        res.send(layout);
    } catch (e) {
        res.status(500).send(e);
    }
});

module.exports = router;
