const express = require('express');
const cors = require('cors');
require('dotenv').config();

const apiRoutes = require('./routes/apiRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Bind routes
app.use('/api', apiRoutes);

// Root route
app.get('/', (req, res) => {
    res.json({ message: 'Eco-Share API is running' });
});

// Unified error handler
app.use((err, req, res, next) => {
    console.error('API Error:', err.message || err);
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Terjadi kesalahan internal pada server';
    res.status(statusCode).json({
        error: message
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
