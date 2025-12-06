require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/event-backend';
console.log(MONGODB_URI);
const authRouter = require('./routes/auth');
const eventRouter = require('./routes/events');
const stallRouter = require('./routes/stalls');



// Middleware
app.use(express.json());
app.use('/auth', authRouter);
app.use('/events', eventRouter);
app.use(stallRouter); // Stalls router has mixed paths, so mount at root

// Database Connection
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch((err) => {
        console.error('Error connecting to MongoDB:', err);
    });

// Basic Route
app.get('/', (req, res) => {
    res.send('Event Backend API is running');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

// Catch errors 
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});