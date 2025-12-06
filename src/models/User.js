const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        trim: true
    },
    passwordHash: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'customer'],
        default: 'customer'
    }
}, {
    timestamps: true
});

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Hash the plain text password before saving
userSchema.pre('save', async function () {
    const user = this;
    if (user.isModified('passwordHash')) {
        user.passwordHash = await bcrypt.hash(user.passwordHash, 8);
    }
});

// Method to generate auth token
userSchema.methods.generateAuthToken = async function () {
    const user = this;
    const token = jwt.sign({ _id: user._id.toString(), role: user.role }, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '7d' });
    return token;
};

// Method to check password
userSchema.methods.checkPassword = async function (password) {
    const user = this;
    return await bcrypt.compare(password, user.passwordHash);
};

// Hide private data
userSchema.methods.toJSON = function () {
    const user = this;
    const userObject = user.toObject();

    delete userObject.passwordHash;

    return userObject;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
