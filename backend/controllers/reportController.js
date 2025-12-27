const Invoice = require('../models/Invoice');
// Note: Đảm bảo bảng Product có tên collection là 'products' trong DB
const Product = require('../models/Product'); 

exports.getRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const stats = await Invoice.aggregate([
      { $match: { date: { $gte: start, $lte: end } } },
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products", 
          localField: "items.productName",
          foreignField: "name",
          as: "productInfo"
        }
      },
      {
        $addFields: {
          // Tính giá vốn dựa trên costPrice từ bảng Product
          // Nhân với số lượng trong items của Invoice
          itemCost: { 
            $multiply: [
              { $ifNull: [{ $arrayElemAt: ["$productInfo.costPrice", 0] }, 0] }, 
              "$items.quantity"
            ] 
          }
        }
      },
      {
        $facet: {
          "summary": [
            {
              $group: {
                _id: null,
                totalRevenue: { $sum: "$items.total" },
                totalCost: { $sum: "$itemCost" },
                totalOrders: { $addToSet: "$_id" }
              }
            },
            {
              $project: {
                _id: 0,
                totalRevenue: 1,
                totalProfit: { $subtract: ["$totalRevenue", "$totalCost"] },
                totalOrders: { $size: "$totalOrders" }
              }
            }
          ],
          "topProducts": [
            {
              $group: {
                _id: "$items.productName",
                totalQuantity: { $sum: "$items.quantity" },
                totalRevenue: { $sum: "$items.total" }
              }
            },
            { $sort: { totalQuantity: -1 } },
            { $limit: 5 }
          ]
        }
      }
    ]);

    res.json(stats[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};