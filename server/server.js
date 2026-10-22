require('dotenv').config();

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing');
}

// Import Express
const express = require('express');
const helmet = require('helmet');
const { authenticateToken } = require('./middleware/authMiddleware');
const { authorizeRole } = require('./middleware/authorizeRole');

const app = express();

app.use(helmet());
app.use(express.json());
app.disable('x-powered-by');

const PORT = 3000;

// Load route modules to keep each resource's endpoints in a separate file
const productsRouter = require('./routes/products');
const categoriesRouter = require('./routes/categories');
const usersRouter = require('./routes/users');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/authRoutes');

app.use('/products', productsRouter);
app.use('/categories', categoriesRouter);
app.use('/users', usersRouter);
app.use('/orders', ordersRouter);
app.use('/auth', authRouter);

app.get('/auth-test', authenticateToken, (req, res) => {
    res.json({
        message: 'Authentication successful',
        user: req.user
    });
});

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

// Start the server and listen for incoming requests
app.listen(PORT);