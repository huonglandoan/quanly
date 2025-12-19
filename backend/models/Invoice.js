const mongoose = require('mongoose');

const InvoiceItemSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  total: { type: Number, required: true } // quantity * price
});

const InvoiceSchema = new mongoose.Schema({
  customerName: { type: String, required: true, trim: true },
  items: [InvoiceItemSchema],
  totalAmount: { type: Number, required: true }, 
  oldDebt: { type: Number, default: 0 },         
  finalTotal: { type: Number, required: true },  
  status: { 
    type: String, 
    enum: ['paid', 'unpaid'], 
    default: 'unpaid' 
  },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Invoice', InvoiceSchema);