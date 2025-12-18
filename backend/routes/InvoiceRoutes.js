const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

// 1. LẤY DANH SÁCH HÓA ĐƠN
router.get('/', async (req, res) => {
    try {
        const invoices = await Invoice.find().sort({ date: -1 });
        res.status(200).json(invoices);
    } catch (err) {
        res.status(500).json({ message: "Lỗi lấy danh sách: " + err.message });
    }
});

// 2. LƯU HÓA ĐƠN MỚI
router.post('/', async (req, res) => {
  try {
    const { customerName, items, total, date } = req.body;

    // Lưu hóa đơn (Dùng total thay vì totalAmount để khớp với Model của bạn)
    const newInvoice = new Invoice({ 
      customerName, 
      items, 
      total, 
      date: date || new Date() 
    });
    await newInvoice.save();

    // Cập nhật tồn kho hàng loạt
    const inventoryUpdates = items.map(item => {
      return Product.findOneAndUpdate(
        { name: item.productName },
        { $inc: { systemQuantity: -item.quantity, actualQuantity: -item.quantity } },
        { new: true }
      );
    });
    await Promise.all(inventoryUpdates);

    // Cập nhật thông tin khách hàng
    // Dùng { upsert: true } nếu bạn muốn tự tạo khách hàng mới nếu tên chưa có
    await Customer.findOneAndUpdate(
      { name: customerName },
      { 
        $inc: { totalPurchases: 1 }, 
        $set: { lastPurchaseDate: date || new Date() } 
      },
      { upsert: false } 
    );

    res.status(201).json({ message: "Lưu hóa đơn thành công", invoice: newInvoice });
  } catch (err) {
    console.error("Lỗi POST Invoice:", err);
    res.status(500).json({ message: "Lỗi hệ thống: " + err.message });
  }
});

// 3. XÓA HÓA ĐƠN
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Invoice.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Không tìm thấy hóa đơn" });
        res.json({ message: "Đã xóa hóa đơn thành công" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;