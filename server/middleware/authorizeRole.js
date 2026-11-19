// Check whether the authenticated user has the required role.
const authorizeRole = (...allowedRoles) => {

    return (req, res, next) => {

        // Ensure the user is authenticated
        if (!req.user) {
            return res.status(401).json({
                error: 'Authentication required'
            });
        }

        // Validate allowed roles configuration
        if (
            allowedRoles.length === 0 ||
            !allowedRoles.every(role =>
                ['admin', 'customer'].includes(role)
            )
        ) {
            return res.status(500).json({
                error: 'Invalid authorization configuration'
            });
        }

        // Check user's role permissions
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'You do not have permission to perform this action'
            });
        }

        next();
    };
};

module.exports = {
    authorizeRole
};