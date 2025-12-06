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



const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

// Middleware
app.use(express.json());
app.use('/auth', authRouter);
app.use('/events', eventRouter);
app.use(stallRouter); // Stalls router has mixed paths, so mount at root

// Documentation Endpoint
app.get('/docs', (req, res) => {
    const docPath = path.join(__dirname, '../API_DOCUMENTATION.md');
    fs.readFile(docPath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading documentation');
        }
        const htmlContent = marked(data);
        res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>API Documentation</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; color: #333; }
          pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
          code { font-family: monospace; background: #f4f4f4; padding: 2px 4px; border-radius: 3px; }
          h1, h2, h3 { color: #2c3e50; }
          a { color: #3498db; }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `);
    });
});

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