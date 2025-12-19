const database = 'myDB';
const collection = 'invoices';

use(database);

// Làm sạch collection trước khi khởi tạo (Tùy chọn)
db.getCollection(collection).drop();

// Dữ liệu thô trích xuất từ hình ảnh với các trường bổ sung
const rawInvoices = [
  {
    customerName: "WIN HAIR SALON",
    date: new Date("2025-12-01"),
    oldDebt: 0,
    status: "unpaid", // Giả định đơn lớn đầu tiên đã thanh toán
    items: [
      { productName: "KERATIN MOUNIR TÍM", quantity: 10, price: 500000 },
      { productName: "SỐ 1 FELICHA UỐN DUỖI", quantity: 20, price: 125000 },
      { productName: "SỐ 2 FELICHA UỐN", quantity: 10, price: 60000 },
      { productName: "SỐ 3 FELICHA DUỖI", quantity: 10, price: 60000 },
      { productName: "UỐN LẠNH FELICHA B1", quantity: 10, price: 105000 },
      { productName: "DẬP UỐN LẠNH FELICHA B2", quantity: 10, price: 30000 },
      { productName: "TẨY LUMINATOR", quantity: 10, price: 210000 },
      { productName: "HẤP KWAN", quantity: 20, price: 135000 },
      { productName: "DẦU GỘI CAN TO", quantity: 4, price: 210000 },
      { productName: "OXI 3 FELICHA", quantity: 10, price: 45000 },
      { productName: "OXI 6 FELICHA", quantity: 20, price: 45000 },
      { productName: "OXI 9 FELICHA", quantity: 20, price: 45000 },
      { productName: "MÀU 7,4", quantity: 10, price: 20000 },
      { productName: "MÀU 0,00", quantity: 20, price: 20000 },
      { productName: "MÀU 8,1", quantity: 10, price: 20000 },
      { productName: "MÀU 9,1", quantity: 10, price: 20000 },
      { productName: "MÀU 8,45", quantity: 10, price: 20000 },
      { productName: "MÀU 7,77", quantity: 10, price: 20000 },
      { productName: "MÀU 5,0", quantity: 10, price: 20000 },
      { productName: "MÀU 7,43", quantity: 10, price: 20000 },
      { productName: "MÀU 7,75", quantity: 10, price: 20000 }
    ]
  },
  {
    customerName: "WIN HAIR SALON",
    date: new Date("2025-12-01"),
    oldDebt: 4000000, 
    status: "unpaid", 
    items: [
      { productName: "MÀU 7,4", quantity: 20, price: 20000 },
      { productName: "MÀU 7,7", quantity: 20, price: 20000 },
      { productName: "MÀU 5,0", quantity: 20, price: 20000 },
      { productName: "MÀU 2,0", quantity: 20, price: 20000 },
      { productName: "MÀU 6,7", quantity: 10, price: 20000 },
      { productName: "MÀU 7,75", quantity: 10, price: 20000 },
      { productName: "MÀU 8,45", quantity: 10, price: 20000 },
      { productName: "MÀU 7,43", quantity: 10, price: 20000 },
      { productName: "MÀU 9,11", quantity: 20, price: 20000 },
      { productName: "MÀU 6,45", quantity: 10, price: 20000 },
      { productName: "MÀU 0,22", quantity: 5, price: 20000 },
      { productName: "MÀU 5,3", quantity: 10, price: 20000 },
      { productName: "MÀU 0,66", quantity: 5, price: 20000 },
      { productName: "MÀU 0,11", quantity: 5, price: 20000 },
      { productName: "MÀU 0,88", quantity: 5, price: 20000 },
      { productName: "MÀU 0,33", quantity: 5, price: 20000 },
      { productName: "MÀU 0,45", quantity: 5, price: 20000 },
      { productName: "MÀU 0,00", quantity: 10, price: 20000 }
    ]
  },
  {
    customerName: "DUY LUCAS",
    date: new Date("2025-12-02"),
    oldDebt: 0,
    status: "paid",
    items: [
      { productName: "OXI 6 FELICHA", quantity: 1, price: 98000 },
      { productName: "OXI 9 FELICHA", quantity: 4, price: 98000 },
      { productName: "UỐN LẠNH FELICHA B1", quantity: 1, price: 105000 },
      { productName: "DẬP UỐN LẠNH FELICHA B2", quantity: 1, price: 30000 }
    ]
  },
  {
    customerName: "1993 HAIR SALON(PH)",
    date: new Date("2025-12-04"),
    oldDebt: 0,
    status: "paid",
    items: [
      { productName: "UỐN DUỖI BABUSO H1", quantity: 20, price: 140000 },
      { productName: "UỐN BABUSO B1", quantity: 15, price: 70000 },
      { productName: "DUỖI BABUSO B2", quantity: 20, price: 70000 }
    ]
  },
  {
    customerName: "NAM ANH BD",
    date: new Date("2025-12-03"),
    oldDebt: 7489000, // Giả định nợ cũ cao
    status: "unpaid",
    items: [
      { productName: "MÀU 8,11", quantity: 20, price: 20000 },
        { productName: "MÀU 4,0", quantity: 5, price: 20000 },
        { productName: "MÀU 7,4", quantity: 10, price: 20000 },
        { productName: "MÀU 8,3", quantity: 10, price: 20000 },
        { productName: "MÀU 7,77", quantity: 20, price: 20000 },
        { productName: "MÀU 2,0", quantity: 5, price: 20000 },
        { productName: "MÀU 0,00 TÚI", quantity: 2, price: 100000 },
        { productName: "OXI 3 FELICHA", quantity: 10, price: 45000 },
        { productName: "OXI 6 FELICHA", quantity: 10, price: 45000 },
        { productName: "OXI 9 FELICHA", quantity: 10, price: 45000 },
        { productName: "SỐ 1 FELICHA UỐN DUỖI", quantity: 10, price: 125000 },
        { productName: "SỐ 2 FELICHA UỐN", quantity: 5, price: 60000 },
        { productName: "SỐ 3 FELICHA DUỖI", quantity: 5, price: 60000 },
        { productName: "UỐN LẠNH FELICHA B1", quantity: 5, price: 105000 },
        { productName: "DÁN TRÁNG", quantity: 2, price: 25000 }
    ]
  }
];

// Xử lý logic tự động tính toán đồng bộ với Frontend Interface
const finalInvoices = rawInvoices.map(inv => {
  // 1. Tính 'total' cho từng sản phẩm
  const itemsWithTotal = inv.items.map(item => ({
    ...item,
    total: item.quantity * item.price
  }));

  // 2. Tính 'totalAmount' (Tổng tiền hàng đơn này)
  const totalAmount = itemsWithTotal.reduce((sum, item) => sum + item.total, 0);

  // 3. Tính 'finalTotal' (Hàng + Nợ cũ)
  const finalTotal = totalAmount + (inv.oldDebt || 0);

  return {
    customerName: inv.customerName,
    items: itemsWithTotal,
    totalAmount: totalAmount,
    oldDebt: inv.oldDebt || 0,
    finalTotal: finalTotal,
    status: inv.status || 'unpaid',
    date: inv.date,
    createdAt: new Date(),
    updatedAt: new Date(),
    __v: 0
  };
});

// Chèn toàn bộ hóa đơn đã chuẩn hóa
db.getCollection(collection).insertMany(finalInvoices);

// Xem kết quả sắp xếp theo ngày cũ nhất trước (như bạn yêu cầu ở Route GET)
db.getCollection(collection).find().sort({ date: 1 });