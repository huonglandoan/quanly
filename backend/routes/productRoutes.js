const express = require('express');
const router = express.Router();
const Product = require('../models/Product'); 

router.get('/', async (req, res) => {
    try {
        const allProducts = await Product.find();
        for (let p of allProducts) {
            const trimmedName = p.name.trim();
            if (p.name !== trimmedName) {
                await Product.updateOne({ _id: p._id }, { $set: { name: trimmedName } });
            }
        }

        // Bước 2: Truy vấn và sắp xếp chuẩn tiếng Việt
        const products = await Product.find()
            .collation({ locale: 'vi', strength: 2, numericOrdering: true })
            .sort({ name: 1 });

        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({ message: "Lỗi xử lý dữ liệu: " + err.message });
    }
});

// 2. Thêm mới
router.post('/', async (req, res) => {
    try {
        const { name, systemQuantity, costPrice } = req.body;
        const newProduct = new Product({
            name,
            systemQuantity,
            actualQuantity: systemQuantity, 
            costPrice
        });
        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } catch (err) {
        res.status(400).json({ message: "Lỗi thêm sản phẩm: " + err.message });
    }
});

// 3. Cập nhật thông tin sản phẩm (Dùng cho nút Save Edit)
router.put('/:id', async (req, res) => {
    try {
        const { name, systemQuantity, costPrice } = req.body;
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { name, systemQuantity, costPrice },
            { new: true } // Trả về dữ liệu mới sau khi sửa
        );
        res.status(200).json(updatedProduct);
    } catch (err) {
        res.status(500).json({ message: "Lỗi cập nhật sản phẩm: " + err.message });
    }
});

// 4. Kiểm kho hàng loạt
router.post('/bulk-update-stock', async (req, res) => {
    try {
        const { items } = req.body; 
        if (!items || !Array.isArray(items)) {
            return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
        }
        const updatePromises = items.map(item => 
            Product.findByIdAndUpdate(
                item.id, 
                { 
                    systemQuantity: item.newQty,
                    actualQuantity: item.newQty 
                },
                { new: true }
            )
        );
        await Promise.all(updatePromises);
        res.status(200).json({ message: "Đã cập nhật tồn kho thành công!" });
    } catch (err) {
        res.status(500).json({ message: "Lỗi cập nhật hàng loạt: " + err.message });
    }
});

// 5. Xóa sản phẩm
router.delete('/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Đã xóa sản phẩm" });
    } catch (err) {
        res.status(500).json({ message: "Lỗi xóa sản phẩm: " + err.message });
    }
});

module.exports = router;