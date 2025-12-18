import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { TrendingUp, DollarSign, ShoppingBag, Package } from 'lucide-react';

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

interface MonthlyData {
  month: string;
  revenue: number;
  profit: number;
  cost: number;
  invoiceCount: number;
  productCount: number;
}

export function RevenueReport() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);

  useEffect(() => {
    loadData();
  }, [selectedYear]);

  const loadData = () => {
    const savedInvoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    setInvoices(savedInvoices);
    calculateMonthlyData(savedInvoices);
  };

  const calculateMonthlyData = (invoices: Invoice[]) => {
    const inventory = JSON.parse(localStorage.getItem('inventory') || '[]');
    const months = [
      'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
      'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
    ];

    const data: MonthlyData[] = months.map((month, index) => {
      const monthInvoices = invoices.filter((inv) => {
        const invDate = new Date(inv.date);
        return invDate.getFullYear() === parseInt(selectedYear) && invDate.getMonth() === index;
      });

      let revenue = 0;
      let cost = 0;
      let productCount = 0;

      monthInvoices.forEach((invoice) => {
        revenue += invoice.total;
        invoice.items.forEach((item) => {
          productCount += item.quantity;
          // Tìm giá vốn từ kho
          const product = inventory.find((p: any) => p.name === item.productName);
          const itemCost = product?.costPrice || 0;
          cost += itemCost * item.quantity;
        });
      });

      return {
        month,
        revenue,
        cost,
        profit: revenue - cost,
        invoiceCount: monthInvoices.length,
        productCount,
      };
    });

    setMonthlyData(data);
  };

  const getTotalStats = () => {
    const totalRevenue = monthlyData.reduce((sum, m) => sum + m.revenue, 0);
    const totalCost = monthlyData.reduce((sum, m) => sum + m.cost, 0);
    const totalProfit = totalRevenue - totalCost;
    const totalInvoices = monthlyData.reduce((sum, m) => sum + m.invoiceCount, 0);
    const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;

    return { totalRevenue, totalCost, totalProfit, totalInvoices, profitMargin };
  };

  const stats = getTotalStats();
  const years = Array.from(new Set(invoices.map((inv) => new Date(inv.date).getFullYear())))
    .sort((a, b) => b - a);

  if (years.length === 0) {
    years.push(new Date().getFullYear());
  }

  return (
    <div className="grid gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl mb-1">Báo Cáo Doanh Thu & Lợi Nhuận</h2>
          <p className="text-gray-600">Theo dõi hiệu quả kinh doanh theo tháng</p>
        </div>
        <div className="w-[180px]">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger>
              <SelectValue placeholder="Chọn năm" />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  Năm {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Tổng Doanh Thu</CardTitle>
              <DollarSign className="w-4 h-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl mb-1">{stats.totalRevenue.toLocaleString('vi-VN')} đ</div>
            <p className="text-xs text-gray-500">Năm {selectedYear}</p>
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
            <div className="text-2xl mb-1">{stats.totalProfit.toLocaleString('vi-VN')} đ</div>
            <p className="text-xs text-gray-500">Biên lợi nhuận: {stats.profitMargin}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Giá Vốn</CardTitle>
              <Package className="w-4 h-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl mb-1">{stats.totalCost.toLocaleString('vi-VN')} đ</div>
            <p className="text-xs text-gray-500">Tổng chi phí</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Số Hóa Đơn</CardTitle>
              <ShoppingBag className="w-4 h-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl mb-1">{stats.totalInvoices}</div>
            <p className="text-xs text-gray-500">Hóa đơn trong năm</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chi Tiết Theo Tháng</CardTitle>
          <CardDescription>Doanh thu và lợi nhuận chi tiết từng tháng năm {selectedYear}</CardDescription>
        </CardHeader>
        <CardContent>
          {monthlyData.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Chưa có dữ liệu cho năm {selectedYear}
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tháng</TableHead>
                    <TableHead className="text-right">Doanh Thu</TableHead>
                    <TableHead className="text-right">Giá Vốn</TableHead>
                    <TableHead className="text-right">Lợi Nhuận</TableHead>
                    <TableHead className="text-center">Biên LN %</TableHead>
                    <TableHead className="text-center">Số HĐ</TableHead>
                    <TableHead className="text-center">Số SP Bán</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthlyData.map((data, index) => {
                    const profitMargin = data.revenue > 0 
                      ? ((data.profit / data.revenue) * 100).toFixed(1) 
                      : '0';
                    const isPositive = data.profit >= 0;

                    return (
                      <TableRow key={index} className={data.invoiceCount === 0 ? 'opacity-50' : ''}>
                        <TableCell>{data.month}</TableCell>
                        <TableCell className="text-right">
                          {data.revenue > 0 ? `${data.revenue.toLocaleString('vi-VN')} đ` : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          {data.cost > 0 ? `${data.cost.toLocaleString('vi-VN')} đ` : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
                            {data.profit !== 0 ? `${data.profit.toLocaleString('vi-VN')} đ` : '-'}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          {data.revenue > 0 ? (
                            <Badge variant={parseFloat(profitMargin) >= 20 ? 'default' : 'outline'}>
                              {profitMargin}%
                            </Badge>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell className="text-center">{data.invoiceCount || '-'}</TableCell>
                        <TableCell className="text-center">{data.productCount || '-'}</TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow className="bg-gray-50">
                    <TableCell><strong>Tổng Cộng</strong></TableCell>
                    <TableCell className="text-right">
                      <strong>{stats.totalRevenue.toLocaleString('vi-VN')} đ</strong>
                    </TableCell>
                    <TableCell className="text-right">
                      <strong>{stats.totalCost.toLocaleString('vi-VN')} đ</strong>
                    </TableCell>
                    <TableCell className="text-right">
                      <strong className={stats.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {stats.totalProfit.toLocaleString('vi-VN')} đ
                      </strong>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge>{stats.profitMargin}%</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <strong>{stats.totalInvoices}</strong>
                    </TableCell>
                    <TableCell className="text-center">
                      <strong>{monthlyData.reduce((sum, m) => sum + m.productCount, 0)}</strong>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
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
            <p className="text-orange-600">⚠️ Để tính được lợi nhuận chính xác, hãy nhập đầy đủ giá nhập (giá vốn) cho mỗi sản phẩm trong mục Tồn Kho</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
