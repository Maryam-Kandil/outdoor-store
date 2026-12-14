const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const match = authHeader?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            success: false,
            message: 'Authentication token is required'
        });
    }

    const token = match[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded || typeof decoded !== 'object') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token payload'
            });
        }

        const userId = Number(decoded.sub);

        if (
            !Number.isSafeInteger(userId) ||
            userId <= 0 ||
            !Number.isInteger(decoded.exp) ||
            !['customer', 'admin'].includes(decoded.role)
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token payload'
            });
        }

        req.user = {
            id: userId,
            role: decoded.role
        };

        next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
};

module.exports = {
    authenticateToken
};