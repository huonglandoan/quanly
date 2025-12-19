const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');

// 1. Lấy danh sách khách hàng
router.get('/', async (req, res) => {
    try {
        // Sắp xếp theo tên từ A-Z để đồng bộ với Frontend
        const customers = await Customer.find().sort({ name: 1 });
        res.status(200).json(customers);
    } catch (err) {
        res.status(500).json({ message: "Lỗi: " + err.message });
    }
});

// 2. Thêm khách hàng mới
router.post('/', async (req, res) => {
    try {
        const { name, phone, currentDebt, address } = req.body;
        
        const newCustomer = new Customer({
            name,
            phone,
            currentDebt: Number(currentDebt) || 0, // Ép kiểu số để tránh lỗi
            address,
            totalPurchases: 0
        });

        await newCustomer.save();
        res.status(201).json(newCustomer);
    } catch (err) {
        // Kiểm tra lỗi trùng số điện thoại
        if (err.code === 11000) {
            return res.status(400).json({ message: "Số điện thoại này đã tồn tại trong hệ thống" });
        }
        res.status(400).json({ message: "Dữ liệu không hợp lệ: " + err.message });
    }
});

// 3. Cập nhật thông tin khách hàng
router.put('/:id', async (req, res) => {
    try {
        const { name, phone, currentDebt, address } = req.body;
        
        const updated = await Customer.findByIdAndUpdate(
            req.params.id,
            { 
                name, 
                phone, 
                currentDebt: Number(currentDebt) || 0, 
                address 
            },
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Không tìm thấy khách hàng" });
        }

        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: "Lỗi cập nhật: " + err.message });
    }
});

// 4. Xóa khách hàng
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Customer.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: "Không tìm thấy khách hàng để xóa" });
        }
        res.json({ message: "Đã xóa khách hàng thành công" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;