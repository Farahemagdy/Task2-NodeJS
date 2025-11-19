const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
         unique: true,
    },
    price: {
        type: Number,
        required: true
    },
    stock: { 
        type: Number,
        required: true,
        default: 0
    },
    category: {
        type: String,
        required: true
    }
   }); 
const Product = mongoose.model('Product', productSchema);

module.exports = Product;