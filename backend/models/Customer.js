const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true }, // Số điện thoại nên là duy nhất
  email: { type: String, default: null }, // Cho phép null nếu không nhập
  address: { type: String, default: "" },
  totalPurchases: { type: Number, default: 0 },
  lastPurchaseDate: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);