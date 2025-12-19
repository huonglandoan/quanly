import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { TrendingUp, DollarSign, ShoppingBag, Package, Trophy, Crown, FileText } from 'lucide-react';
import { Badge } from './ui/badge';

interface Invoice {
  id: string;
  customerName: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    price: number;
    total: number;
    costPrice?: number;
  }[];
  total: number;
  date: string;
}

interface ProductStats {
  name: string;
  totalQuantity: number;
  totalRevenue: number;
  totalProfit: number;
  orderCount: number;
}

interface CustomerStats {
  name: string;
  orderCount: number;
  totalRevenue: number;
  totalProfit: number;
  averageOrderValue: number;
}

export function RevenueReport() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalRevenue: 0,
    totalCost: 0,
    totalProfit: 0,
    profitMargin: 0,
    totalOrders: 0,
    averageOrderValue: 0,
  });
  const [topProducts, setTopProducts] = useState<ProductStats[]>([]);
  const [topCustomers, setTopCustomers] = useState<CustomerStats[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [invoices, startDate, endDate]);

  const loadData = () => {
    const savedInvoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    setInvoices(savedInvoices);
  };

  const calculateStats = () => {
    const inventory = JSON.parse(localStorage.getItem('inventory') || '[]');
    
    // Lọc hóa đơn theo khoảng thời gian
    const filteredInvoices = invoices.filter((inv) => {
      const invDate = new Date(inv.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      return invDate >= start && invDate <= end;
    });

    let totalProducts = 0;
    let totalRevenue = 0;
    let totalCost = 0;

    // Thống kê sản phẩm
    const productMap = new Map<string, ProductStats>();
    
    // Thống kê khách hàng
    const customerMap = new Map<string, CustomerStats>();

    filteredInvoices.forEach((invoice) => {
      totalRevenue += invoice.total;
      
      // Thống kê khách hàng
      if (!customerMap.has(invoice.customerName)) {
        customerMap.set(invoice.customerName, {
          name: invoice.customerName,
          orderCount: 0,
          totalRevenue: 0,
          totalProfit: 0,
          averageOrderValue: 0,
        });
      }
      const customerStat = customerMap.get(invoice.customerName)!;
      customerStat.orderCount++;
      customerStat.totalRevenue += invoice.total;

      invoice.items.forEach((item) => {
        totalProducts += item.quantity;
        
        // Tìm giá vốn
        const product = inventory.find((p: any) => p.name === item.productName);
        const itemCost = product?.costPrice || 0;
        const itemTotalCost = itemCost * item.quantity;
        const itemProfit = item.total - itemTotalCost;
        
        totalCost += itemTotalCost;
        customerStat.totalProfit += itemProfit;

        // Thống kê sản phẩm
        if (!productMap.has(item.productName)) {
          productMap.set(item.productName, {
            name: item.productName,
            totalQuantity: 0,
            totalRevenue: 0,
            totalProfit: 0,
            orderCount: 0,
          });
        }
        const productStat = productMap.get(item.productName)!;
        productStat.totalQuantity += item.quantity;
        productStat.totalRevenue += item.total;
        productStat.totalProfit += itemProfit;
        productStat.orderCount++;
      });

      customerStat.averageOrderValue = customerStat.totalRevenue / customerStat.orderCount;
    });

    const totalProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100) : 0;
    const averageOrderValue = filteredInvoices.length > 0 ? totalRevenue / filteredInvoices.length : 0;

    setStats({
      totalProducts,
      totalRevenue,
      totalCost,
      totalProfit,
      profitMargin,
      totalOrders: filteredInvoices.length,
      averageOrderValue,
    });

    // Top 5 sản phẩm bán chạy nhất
    const sortedProducts = Array.from(productMap.values())
      .sort((a, b) => b.totalQuantity - a.totalQuantity)
      .slice(0, 5);
    setTopProducts(sortedProducts);

    // Top 5 khách hàng mua nhiều nhất
    const sortedCustomers = Array.from(customerMap.values())
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, 5);
    setTopCustomers(sortedCustomers);
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Báo Cáo Doanh Thu & Lợi Nhuận</CardTitle>
          <CardDescription>Chọn khoảng thời gian để xem báo cáo chi tiết</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <Label htmlFor="start-date">Từ Ngày</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="end-date">Đến Ngày</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Doanh Thu</CardTitle>
              <DollarSign className="w-4 h-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl mb-1">{stats.totalRevenue.toLocaleString('vi-VN')}</div>
            <p className="text-xs text-gray-500">VNĐ</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Lợi Nhuận</CardTitle>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl mb-1 ${stats.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {stats.totalProfit.toLocaleString('vi-VN')}
            </div>
            <p className="text-xs text-gray-500">
              Biên LN: {stats.profitMargin.toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Số Đơn Hàng</CardTitle>
              <FileText className="w-4 h-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl mb-1">{stats.totalOrders}</div>
            <p className="text-xs text-gray-500">
              TB: {stats.averageOrderValue.toLocaleString('vi-VN')} đ/đơn
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Sản Phẩm Bán</CardTitle>
              <Package className="w-4 h-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl mb-1">{stats.totalProducts}</div>
            <p className="text-xs text-gray-500">Sản phẩm</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-600" />
              <CardTitle>Top Sản Phẩm Bán Chạy</CardTitle>
            </div>
            <CardDescription>5 sản phẩm bán nhiều nhất theo số lượng</CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Chưa có dữ liệu
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Sản Phẩm</TableHead>
                      <TableHead className="text-right">SL Bán</TableHead>
                      <TableHead className="text-right">Doanh Thu</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topProducts.map((product, index) => (
                      <TableRow key={product.name}>
                        <TableCell>
                          {index === 0 ? (
                            <Badge className="bg-yellow-500">🥇</Badge>
                          ) : index === 1 ? (
                            <Badge className="bg-gray-400">🥈</Badge>
                          ) : index === 2 ? (
                            <Badge className="bg-orange-600">🥉</Badge>
                          ) : (
                            <span className="text-gray-500">{index + 1}</span>
                          )}
                        </TableCell>
                        <TableCell>{product.name}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline">{product.totalQuantity}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {product.totalRevenue.toLocaleString('vi-VN')} đ
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-purple-600" />
              <CardTitle>Top Khách Hàng VIP</CardTitle>
            </div>
            <CardDescription>5 khách hàng mua nhiều đơn nhất</CardDescription>
          </CardHeader>
          <CardContent>
            {topCustomers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Chưa có dữ liệu
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Khách Hàng</TableHead>
                      <TableHead className="text-right">Số Đơn</TableHead>
                      <TableHead className="text-right">Tổng Chi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topCustomers.map((customer, index) => (
                      <TableRow key={customer.name}>
                        <TableCell>
                          {index === 0 ? (
                            <Badge className="bg-yellow-500">👑</Badge>
                          ) : index === 1 ? (
                            <Badge className="bg-purple-500">💎</Badge>
                          ) : index === 2 ? (
                            <Badge className="bg-blue-500">⭐</Badge>
                          ) : (
                            <span className="text-gray-500">{index + 1}</span>
                          )}
                        </TableCell>
                        <TableCell>{customer.name}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline">{customer.orderCount}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {customer.totalRevenue.toLocaleString('vi-VN')} đ
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tổng Quan Chi Tiết</CardTitle>
          <CardDescription>
            Từ {new Date(startDate).toLocaleDateString('vi-VN')} đến {new Date(endDate).toLocaleDateString('vi-VN')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Tổng Số Đơn Hàng</div>
                <div className="text-2xl">{stats.totalOrders} đơn</div>
              </div>
              
              <div className="p-4 border rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Giá Trị Trung Bình/Đơn</div>
                <div className="text-2xl">{stats.averageOrderValue.toLocaleString('vi-VN')} đ</div>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Tổng Sản Phẩm Đã Bán</div>
                <div className="text-2xl">{stats.totalProducts} sản phẩm</div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 border rounded-lg bg-green-50">
                <div className="text-sm text-gray-600 mb-1">Doanh Thu</div>
                <div className="text-2xl text-green-600">{stats.totalRevenue.toLocaleString('vi-VN')} đ</div>
              </div>

              <div className="p-4 border rounded-lg bg-orange-50">
                <div className="text-sm text-gray-600 mb-1">Giá Vốn</div>
                <div className="text-2xl text-orange-600">{stats.totalCost.toLocaleString('vi-VN')} đ</div>
              </div>

              <div className="p-4 border rounded-lg bg-blue-50">
                <div className="text-sm text-gray-600 mb-1">Lợi Nhuận</div>
                <div className={`text-2xl ${stats.totalProfit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                  {stats.totalProfit.toLocaleString('vi-VN')} đ
                  <span className="text-sm ml-2">({stats.profitMargin.toFixed(1)}%)</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ghi Chú</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• <strong>Doanh thu:</strong> Tổng giá trị các hóa đơn đã bán</p>
            <p>• <strong>Giá vốn:</strong> Tổng chi phí nhập hàng (giá nhập × số lượng bán)</p>
            <p>• <strong>Lợi nhuận:</strong> Doanh thu - Giá vốn</p>
            <p>• <strong>Biên lợi nhuận:</strong> (Lợi nhuận ÷ Doanh thu) × 100%</p>
            <p>• <strong>Giá trị TB/Đơn:</strong> Tổng doanh thu ÷ Số đơn hàng</p>
            <p className="text-orange-600 mt-3">
              ⚠️ Để tính lợi nhuận chính xác, hãy nhập giá nhập (giá vốn) cho mỗi sản phẩm trong mục Tồn Kho
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
