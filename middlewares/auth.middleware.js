const jwt = require('jsonwebtoken');
const User = require('../models/users.models');

exports.authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Error, no token found' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.SECRET_KEY);
        const myUser = await User.findById(decoded.id);
        if (!myUser) {
        return res.status(401).json({ message: 'Invalid token - user not found' });
        }

        req.user = myUser;
        return next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};
