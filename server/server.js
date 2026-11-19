require('dotenv').config();

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing');
}

// Import Express and security packages
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const { authenticateToken } = require('./middleware/authMiddleware');
const { authorizeRole } = require('./middleware/authorizeRole');

const app = express();
const PORT = process.env.PORT || 3000;

// Security and request middlewares
app.use(helmet());

// Configure allowed frontend origins
const allowedOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error('Origin not allowed by CORS');
        error.status = 403;
        callback(error);
    }
}));

app.use(express.json());
app.disable('x-powered-by');

// Import route modules
const productsRouter = require('./routes/products');
const categoriesRouter = require('./routes/categories');
const usersRouter = require('./routes/users');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/authRoutes');

// Register routes
app.use('/products', productsRouter);
app.use('/categories', categoriesRouter);
app.use('/users', usersRouter);
app.use('/orders', ordersRouter);
app.use('/auth', authRouter);

// Authentication test endpoint
app.get('/auth-test', authenticateToken, (req, res) => {
    res.json({
        message: 'Authentication successful',
        user: req.user
    });
});

// Admin authorization test endpoint
app.get(
    '/admin-test',
    authenticateToken,
    authorizeRole('admin'),
    (req, res) => {
        res.json({
            message: 'Admin access granted',
            user: req.user
        });
    }
);

// Global error handling middleware
app.use((err, req, res, next) => {
    console.error('Global Error:', err.stack || err.message);

    if (res.headersSent) {
        return next(err);
    }

    const status = err.status || 500;

    res.status(status).json({
        success: false,
        message: status >= 500
            ? 'Internal Server Error'
            : err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});