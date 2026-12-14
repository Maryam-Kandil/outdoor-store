require('dotenv').config();

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in environment variables');
}

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { connectDB } = require('./db');

const productsRouter = require('./routes/products');
const categoriesRouter = require('./routes/categories');
const usersRouter = require('./routes/users');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.disable('x-powered-by');

const allowedOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        if (process.env.NODE_ENV !== 'production' && allowedOrigins.length === 0) {
            return callback(null, true);
        }

        const err = new Error('Origin not allowed by CORS');
        err.status = 403;
        return callback(err);
    }
}));

app.use(express.json({ limit: '100kb' }));

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.use('/auth', authRouter);
app.use('/users', usersRouter);
app.use('/categories', categoriesRouter);
app.use('/products', productsRouter);
app.use('/orders', ordersRouter);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack || err.message);

    if (res.headersSent) {
        return next(err);
    }

    const status = err.status >= 400 && err.status < 600 ? err.status : 500;
    const message = status >= 500
        ? 'Internal Server Error'
        : err.message || 'Bad Request';

    return res.status(status).json({
        success: false,
        message
    });
});

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();