const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    id_category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    name: {
        required: true,
        type: String
    },
    price: {
        type: Number,
        required: String
    },
    description: {
        type: String,
        required: String
    },
    image: {
        type: String,
    }
}, {timestamps: true})

module.exports = mongoose.model('Product', productSchema)