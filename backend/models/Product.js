const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    systemQuantity: { type: Number, default: 0 }, // Số lượng trên máy
    actualQuantity: { type: Number, default: 0 }, // Số lượng thực tế
    costPrice: { type: Number, default: 0 },      // Giá vốn
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);