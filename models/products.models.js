const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        default: 0,
    },
    description: {
        type: String,
    },
    stock: {
        type: Number,
        default: 0,
    },
    imgURL: {
        type: [String],
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true,
    },
    subcategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null,
    },
    slug: {
        type: String,
        required: true,
        unique: true,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
    isActivated: {
        type: Boolean,
        default: true,
    },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);


