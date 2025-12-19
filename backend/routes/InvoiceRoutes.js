const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const Product = require('../models/Product');
const Customer = require('../models/Customer');


router.get('/', async (req, res) => {
    try {
        // Sử dụng aggregation để kiểm tra và sắp xếp chính xác
        const invoices = await Invoice.find({})
            .sort({ date: 1, _id: 1 }) // Sắp xếp theo ngày tăng dần, nếu trùng ngày thì theo ID cũ nhất
            .exec();
            
        res.status(200).json(invoices);
    } catch (err) {
        res.status(500).json({ message: "Lỗi lấy danh sách: " + err.message });
    }
});

// --- API POST: TẠO HÓA ĐƠN VÀ TỰ ĐỘNG TÍNH NỢ ---
router.post('/', async (req, res) => {
  try {
    const { customerName, items, status, date } = req.body;

    // 1. Tìm hóa đơn gần nhất của khách hàng này để lấy nợ cũ
    // Logic: Tìm đơn có ngày mới nhất của khách hàng này
    const lastInvoice = await Invoice.findOne({ customerName })
                                     .sort({ date: -1 });

    let autoOldDebt = 0;
    if (lastInvoice) {
      // Nếu hóa đơn trước đó chưa thanh toán, nợ cũ = finalTotal của đơn đó
      // Nếu hóa đơn trước đã thanh toán, nợ cũ = 0 (hoặc tùy logic doanh nghiệp của bạn)
      autoOldDebt = lastInvoice.status === 'unpaid' ? lastInvoice.finalTotal : 0;
    }

    // 2. Tính toán tiền hàng của đơn hiện tại
    let currentTotalAmount = 0;
    const processedItems = items.map(item => {
      const itemTotal = item.quantity * item.price;
      currentTotalAmount += itemTotal;
      return { ...item, total: itemTotal };
    });

    // 3. Tính tổng thanh toán cuối cùng = Tiền hàng mới + Nợ cũ tự động tìm được
    const finalTotal = currentTotalAmount + autoOldDebt;

    // 4. Lưu hóa đơn
    const newInvoice = new Invoice({
      customerName,
      items: processedItems,
      totalAmount: currentTotalAmount,
      oldDebt: autoOldDebt, // Nợ này được lấy tự động từ DB
      finalTotal: finalTotal,
      status: status || 'unpaid',
      date: date || new Date()
    });

    const savedInvoice = await newInvoice.save();
    res.status(201).json(savedInvoice);

  } catch (err) {
    res.status(400).json({ message: "Lỗi: " + err.message });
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