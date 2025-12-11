const User = require('../models/users.models');
const AppError = require('../utilities/app-error.utils');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SendToken = (user, statusCode, res) => {
    const token = jwt.sign(
        { id: user._id, username: user.username, role: user.role },
        process.env.SECRET_KEY,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    user.password = undefined;

    res.status(statusCode).json({
        status: 'success',
        token,
        data: {user},
    });
    };

exports.signup = async (req, res, next) => {
    const { username, email, password, rePassword, address, phoneNumber } =
        req.body;

    if (!username || !email || !password || !rePassword || !address || !phoneNumber) {
        return next(new AppError('All fields are required', 400));
    }

    if (password !== rePassword) {
        return next(new AppError('Passwords do not match', 400));
    }

    const existingUser = await User.findOne({
        $or: [{ email }, { username }],
    });

    if (existingUser) {
        return next(new AppError('Email or username already in use', 409));
    }

    const user = await User.create({
        username,
        email,
        password,
        address,
        phoneNumber,
    });

    user.password = undefined;

    res.status(201).json({
        status: 'success',
        message: 'User registered successfully, please login.',
        data: {user},
    });
};

exports.login = async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppError('Email and password are required', 400));
    }

    const user = await User.findOne({ email });
    if (!user) {
        return next(new AppError('Invalid email or password', 401));
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return next(new AppError('Invalid email or password', 401));
    }

    return SendToken(user, 200, res);
};
