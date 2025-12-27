const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db'); 
const productRoutes = require('./routes/productRoutes');
const customerRoutes = require('./routes/customerRoutes');
const InvoiceRoutes = require('./routes/InvoiceRoutes');
const reportRoutes = require('./routes/reportRoutes');
const app = express();
const PORT = 8000;

// 2. Gọi hàm kết nối Database
connectDB();
app.use((req, res, next) => {
    console.log(`Có yêu cầu gửi tới: ${req.method} ${req.url}`);
    next();
});
app.use(cors());
app.use(express.json());
app.use('/api/products', productRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/invoices', InvoiceRoutes);
app.use('/api/reports', reportRoutes);
app.get('/', (req, res) => {
  res.send('Backend đang chạy và đã kết nối Database qua file db.js!');
});

app.listen(PORT, () => {
  console.log(`🚀 Server đang lắng nghe tại: http://localhost:${PORT}`);
});