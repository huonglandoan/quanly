import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Eye, Trash2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';

// --- INTERFACES ---
interface InvoiceItem {
  _id: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

interface Invoice {
  _id: string; 
  customerName: string;
  items: InvoiceItem[];
  total: number;
  date: string;
}

export function InvoiceList() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      const response = await fetch('https://quanly-api.onrender.com/api/invoices');
      const data = await response.json();
      setInvoices(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Không thể tải danh sách hóa đơn');
    } finally {
      setLoading(false);
    }
  };

  const deleteInvoice = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa hóa đơn này?')) return;

    try {
      const response = await fetch(`https://quanly-api.onrender.com/api/invoices/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        toast.success('Đã xóa hóa đơn');
        loadInvoices(); 
      }
    } catch (error) {
      toast.error('Lỗi khi xóa hóa đơn');
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('vi-VN');
    } catch (e) {
      return 'Không xác định';
    }
  };

  const getTotalRevenue = () => {
    return invoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
  };

  if (loading) return <div className="text-center py-10">Đang tải dữ liệu...</div>;

  return (
    <div className="grid gap-6">
      {/* --- STATS CARDS --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tổng Hóa Đơn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invoices.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tổng Doanh Thu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {getTotalRevenue().toLocaleString('vi-VN')} đ
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Trung Bình/Đơn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {invoices.length > 0
                ? Math.round(getTotalRevenue() / invoices.length).toLocaleString('vi-VN')
                : 0}{' '}
              đ
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- INVOICE TABLE --- */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch Sử Hóa Đơn</CardTitle>
          <CardDescription>Quản lý và xem chi tiết các giao dịch đã thực hiện</CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Chưa có hóa đơn nào được ghi nhận.</p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-[120px]">Mã đơn</TableHead>
                    <TableHead>Khách Hàng</TableHead>
                    <TableHead>Thời gian</TableHead>
                    <TableHead className="text-right">SL mặt hàng</TableHead>
                    <TableHead className="text-right">Thành tiền</TableHead>
                    <TableHead className="text-right">Thao Tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice._id}>
                      <TableCell>
                        <Badge variant="secondary">
                          #{invoice._id ? invoice._id.slice(-6).toUpperCase() : 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{invoice.customerName || 'Khách vãng lai'}</TableCell>
                      <TableCell>{formatDate(invoice.date)}</TableCell>
                      <TableCell className="text-right">{(invoice.items || []).length}</TableCell>
                      <TableCell className="text-right font-bold">
                        {(invoice.total || 0).toLocaleString('vi-VN')} đ
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-1 justify-end">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Eye className="w-4 h-4 text-blue-500" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>
                                  Chi Tiết Hóa Đơn #{invoice._id ? invoice._id.slice(-6).toUpperCase() : 'N/A'}
                                </DialogTitle>
                                <DialogDescription>
                                  Ngày lập: {formatDate(invoice.date)}
                                </DialogDescription>
                              </DialogHeader>
                              
                              <div className="space-y-6 pt-4">
                                <div className="flex justify-between border-b pb-4">
                                  <div>
                                    <p className="text-xs text-muted-foreground uppercase">Khách hàng</p>
                                    <p className="font-bold text-lg">{invoice.customerName}</p>
                                  </div>
                                  <div className="text-right">
                                    <Badge className="bg-green-100 text-green-700">Đã thanh toán</Badge>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <div className="border rounded-md overflow-hidden">
                                    <Table>
                                      <TableHeader className="bg-muted/30">
                                        <TableRow>
                                          <TableHead>Tên sản phẩm</TableHead>
                                          <TableHead className="text-center">SL</TableHead>
                                          <TableHead className="text-right">Đơn giá</TableHead>
                                          <TableHead className="text-right">Tổng</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {(invoice.items || []).map((item, index) => (
                                          <TableRow key={item._id || index}>
                                            <TableCell>{item.productName}</TableCell>
                                            <TableCell className="text-center">{item.quantity || 0}</TableCell>
                                            <TableCell className="text-right">
                                              {(item.price || 0).toLocaleString('vi-VN')} đ
                                            </TableCell>
                                            <TableCell className="text-right font-medium">
                                              {(item.total || 0).toLocaleString('vi-VN')} đ
                                            </TableCell>
                                          </TableRow>
                                        ))}
                                        <TableRow className="bg-muted/20 font-bold">
                                          <TableCell colSpan={3} className="text-right">TỔNG CỘNG</TableCell>
                                          <TableCell className="text-right text-blue-600">
                                            {/* Sửa quan trọng: bọc (invoice.total || 0) */}
                                            {(invoice.total || 0).toLocaleString('vi-VN')} đ
                                          </TableCell>
                                        </TableRow>
                                      </TableBody>
                                    </Table>
                                  </div>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                          
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteInvoice(invoice._id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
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
  );
}