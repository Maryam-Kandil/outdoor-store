const jwt = require('jsonwebtoken');

// Verify the user's authentication token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Check if the Authorization header contains a valid Bearer token
    const match = authHeader?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            error: 'Authentication token is required'
        });
    }

    const token = match[1];

    try {
        // Verify the token signature and expiration
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Validate the token payload
        if (
            typeof decoded !== 'object' ||
            decoded === null ||
            !Number.isSafeInteger(Number(decoded.sub)) ||
            Number(decoded.sub) <= 0 ||
            !Number.isInteger(decoded.exp) ||
            !['customer', 'admin'].includes(decoded.role)
        ) {
            return res.status(401).json({
                error: 'Invalid token payload'
            });
        }

        // Attach authenticated user information to the request
        req.user = {
            id: Number(decoded.sub),
            role: decoded.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            error: 'Invalid or expired token'
        });
    }
};

module.exports = {
    authenticateToken
};