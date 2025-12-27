import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { TrendingUp, DollarSign, Package, Trophy, Crown, FileText, Loader2 } from 'lucide-react';
import { Badge } from './ui/badge';

const PORT = 8000;
// Khai báo kiểu dữ liệu khớp với kết quả từ Aggregate Backend
interface ReportData {
  summary: {
    totalRevenue: number;
    totalProfit: number;
    totalOrders: number;
    totalProductsSold: number;
    profitMargin: number;
  };
  topProducts: Array<{
    name: string;
    totalQuantity: number;
    totalRevenue: number;
  }>;
  topCustomers: Array<{
    name: string;
    orderCount: number;
    totalRevenue: number;
  }>;
}

export function RevenueReport() {
  // 1. Quản lý trạng thái
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ReportData | null>(null);
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // 2. Hàm lấy dữ liệu từ Backend (Mongoose API)
  const fetchReportData = async () => {
    setLoading(true);
    try {
      // Gọi tới route report đã khai báo ở backend
      const response = await fetch(
        `http://localhost:${PORT}/api/reports/revenue?startDate=${startDate}&endDate=${endDate}`
      );
      if (!response.ok) throw new Error('Không thể tải dữ liệu báo cáo');
      
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setLoading(false);
    }
  };

  // Tự động tải lại khi ngày thay đổi
  useEffect(() => {
    fetchReportData();
  }, [startDate, endDate]);

  // Giao diện chờ
  if (loading || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Đang tính toán dữ liệu từ hệ thống...</span>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {/* Bộ lọc thời gian */}
      <Card>
        <CardHeader>
          <CardTitle>Báo Cáo Doanh Thu & Lợi Nhuận</CardTitle>
          <CardDescription>Số liệu được tổng hợp trực tiếp từ cơ sở dữ liệu MongoDB</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

      {/* Các thẻ chỉ số chính (KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Doanh Thu</CardTitle>
              <DollarSign className="w-4 h-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent className="px-4">
           <div className="text-2xl font-bold">
            {(data?.summary?.totalRevenue || 0).toLocaleString('vi-VN')} đ
          </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Lợi Nhuận</CardTitle>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="px-4">
            {(data?.summary?.totalProfit || 0).toLocaleString('vi-VN')} đa
            <p className="text-xs text-gray-500 mt-1">Biên LN: {data.summary.profitMargin.toFixed(1)}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Số Đơn Hàng</CardTitle>
              <FileText className="w-4 h-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent className="px-4">
            <div className="text-2xl font-bold">{data.summary.totalOrders} đơn</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Sản Phẩm Bán</CardTitle>
              <Package className="w-4 h-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent className="px-4">
            <div className="text-2xl font-bold">{data.summary.totalProductsSold} món</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Sản Phẩm */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-600" />
              <CardTitle className="text-lg">Top Sản Phẩm Bán Chạy</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản Phẩm</TableHead>
                  <TableHead className="text-right">SL</TableHead>
                  <TableHead className="text-right">Doanh Thu</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.topProducts.map((p) => (
                  <TableRow key={p.name}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-right"><Badge variant="secondary">{p.totalQuantity}</Badge></TableCell>
                    <TableCell className="text-right">{p.totalRevenue.toLocaleString()} đ</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Top 5 Khách Hàng */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-purple-600" />
              <CardTitle className="text-lg">Top Khách Hàng VIP</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Khách Hàng</TableHead>
                  <TableHead className="text-right">Đơn</TableHead>
                  <TableHead className="text-right">Tổng Chi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.topCustomers.map((c) => (
                  <TableRow key={c.name}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="text-right">{c.orderCount}</TableCell>
                    <TableCell className="text-right font-bold text-blue-700">{c.totalRevenue.toLocaleString()} đ</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}