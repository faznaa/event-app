const express = require('express');
const Stall = require('../models/Stall');
const EventLayout = require('../models/EventLayout');
const BookingRequest = require('../models/BookingRequest');
const { auth, adminAuth } = require('../middleware/auth');
const router = new express.Router();

// Map Layout to Stalls (Admin)
router.post('/stalls/map-layout', adminAuth, async (req, res) => {
    try {
        const { eventId } = req.body;
        if (!eventId) {
            return res.status(400).send({ error: 'eventId is required' });
        }

        // Find the layout for this event (assuming one layout per event or getting the latest)
        // The requirement implies we generate stalls from the layout.
        const layout = await EventLayout.findOne({ eventId }).sort({ createdAt: -1 }); // Get latest
        if (!layout) {
            return res.status(404).send({ error: 'Layout not found for this event' });
        }

        const stallElements = layout.elements.filter(el => el.type === 'stall-rect' || el.type === 'stall-custom');

        const stallsCreated = [];

        for (const el of stallElements) {
            // Check if stall already exists for this layout element
            const existingStall = await Stall.findOne({ eventId, layoutElementId: el.id });
            if (!existingStall) {
                const stall = new Stall({
                    eventId,
                    layoutElementId: el.id,
                    label: el.label,
                    // Default values, can be updated later
                    price: 0,
                    dimensions: el.size || { w: 0, h: 0 }, // Handle custom stalls size if needed
                    status: 'available'
                });
                await stall.save();
                stallsCreated.push(stall);
            }
        }

        res.status(201).send({ message: 'Stalls generated', count: stallsCreated.length, stalls: stallsCreated });
    } catch (e) {
        res.status(500).send(e);
    }
});

// List Stalls for Event (Admin + Customer)
router.get('/events/:eventId/stalls', auth, async (req, res) => {
    try {
        const stalls = await Stall.find({ eventId: req.params.eventId });
        res.send(stalls);
    } catch (e) {
        res.status(500).send(e);
    }
});

// Get Stall Details (Admin + Customer)
router.get('/stalls/:id', auth, async (req, res) => {
    try {
        const stall = await Stall.findById(req.params.id);
        if (!stall) {
            return res.status(404).send();
        }
        res.send(stall);
    } catch (e) {
        res.status(500).send(e);
    }
});

// Update Stall (Admin)
router.put('/stalls/:id', adminAuth, async (req, res) => {
    const updates = Object.keys(req.body);
    const allowedUpdates = ['price', 'dimensions', 'categoryId', 'label', 'color', 'status'];
    const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

    if (!isValidOperation) {
        return res.status(400).send({ error: 'Invalid updates!' });
    }

    try {
        const stall = await Stall.findById(req.params.id);
        if (!stall) {
            return res.status(404).send();
        }

        updates.forEach((update) => stall[update] = req.body[update]);
        await stall.save();
        res.send(stall);
    } catch (e) {
        res.status(400).send(e);
    }
});

// Delete Stall (Admin)
router.delete('/stalls/:id', adminAuth, async (req, res) => {
    try {
        const stall = await Stall.findByIdAndDelete(req.params.id);
        if (!stall) {
            return res.status(404).send();
        }
        res.send(stall);
    } catch (e) {
        res.status(500).send(e);
    }
});

// Bulk Upload Stalls (Admin)
router.post('/events/:eventId/stalls/bulk', adminAuth, async (req, res) => {
    try {
        const { stalls } = req.body; // Expecting an array of stall objects
        const { eventId } = req.params;

        if (!Array.isArray(stalls)) {
            return res.status(400).send({ error: 'Stalls must be an array' });
        }

        const createdStalls = await Stall.insertMany(stalls.map(s => ({ ...s, eventId })));
        res.status(201).send(createdStalls);
    } catch (e) {
        res.status(400).send(e);
    }
});

// Book Stall (Customer)
router.post('/stalls/:stallId/book', auth, async (req, res) => {
    try {
        const { stallId } = req.params;
        const { form } = req.body;

        const stall = await Stall.findById(stallId);
        if (!stall) {
            return res.status(404).send({ error: 'Stall not found' });
        }

        if (stall.status !== 'available') {
            return res.status(400).send({ error: 'Stall is not available' });
        }

        const bookingRequest = new BookingRequest({
            userId: req.user._id,
            stallId,
            eventId: stall.eventId,
            form,
            status: 'pending'
        });

        await bookingRequest.save();

        // Update stall status to pending
        stall.status = 'pending';
        await stall.save();

        res.status(201).send(bookingRequest);
    } catch (e) {
        res.status(400).send(e);
    }
});

// Get My Bookings (Customer)
router.get('/my/bookings', auth, async (req, res) => {
    try {
        const bookings = await BookingRequest.find({ userId: req.user._id }).populate('stallId').populate('eventId');
        res.send(bookings);
    } catch (e) {
        res.status(500).send(e);
    }
});

// Cancel Booking (Customer)
router.put('/bookings/:bookingId/cancel', auth, async (req, res) => {
    try {
        const booking = await BookingRequest.findOne({ _id: req.params.bookingId, userId: req.user._id });

        if (!booking) {
            return res.status(404).send();
        }

        if (booking.status === 'cancelled' || booking.status === 'rejected') {
            return res.status(400).send({ error: 'Booking already cancelled or rejected' });
        }

        booking.status = 'cancelled';
        await booking.save();

        // Revert stall status to available
        const stall = await Stall.findById(booking.stallId);
        if (stall) {
            stall.status = 'available';
            await stall.save();
        }

        res.send(booking);
    } catch (e) {
        res.status(400).send(e);
    }
});

module.exports = router;
