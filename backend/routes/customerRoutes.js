const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');

// 1. Lấy danh sách khách hàng
router.get('/', async (req, res) => {
    try {
        const customers = await Customer.find().sort({ createdAt: -1 });
        res.status(200).json(customers);
    } catch (err) {
        res.status(500).json({ message: "Lỗi: " + err.message });
    }
});

// 2. Thêm khách hàng mới
router.post('/', async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;
        const newCustomer = new Customer({
            name,
            phone,
            email: email || null, // Nếu trống thì lưu null
            address,
            totalPurchases: 0
        });
        await newCustomer.save();
        res.status(201).json(newCustomer);
    } catch (err) {
        res.status(400).json({ message: "SĐT đã tồn tại hoặc dữ liệu lỗi" });
    }
});

// 3. Cập nhật khách hàng
router.put('/:id', async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;
        const updated = await Customer.findByIdAndUpdate(
            req.params.id,
            { name, phone, email: email || null, address },
            { new: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 4. Xóa khách hàng
router.delete('/:id', async (req, res) => {
    try {
        await Customer.findByIdAndDelete(req.params.id);
        res.json({ message: "Đã xóa khách hàng" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;