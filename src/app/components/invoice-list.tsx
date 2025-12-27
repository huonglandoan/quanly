import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Eye, Trash2, FileText, Filter, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';

const PORT = 8000;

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
  totalAmount: number;
  oldDebt: number;       
  finalTotal: number;    
  status: 'paid' | 'unpaid'; 
  date: string;
}

export function InvoiceList() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  
  // States cho Bộ lọc
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      const response = await fetch(`http://localhost:${PORT}/api/invoices`);
      const data = await response.json();
      setInvoices(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Không thể tải danh sách hóa đơn');
    } finally {
      setLoading(false);
    }
  };

  // Logic lọc hóa đơn
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const invDate = new Date(inv.date).getTime();
      const start = startDate ? new Date(startDate).setHours(0,0,0,0) : null;
      const end = endDate ? new Date(endDate).setHours(23,59,59,999) : null;
      
      const matchDate = (!start || invDate >= start) && (!end || invDate <= end);
      const matchStatus = statusFilter === 'all' || inv.status === statusFilter;
      
      return matchDate && matchStatus;
    });
  }, [invoices, startDate, endDate, statusFilter]);

  const deleteInvoice = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa hóa đơn này?')) return;
    try {
      const response = await fetch(`http://localhost:${PORT}/api/invoices/${id}`, { method: 'DELETE' });
      if (response.ok) {
        toast.success('Đã xóa hóa đơn');
        loadInvoices(); 
      }
    } catch (error) { toast.error('Lỗi khi xóa'); }
  };

  const getTotalRevenue = () => filteredInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

  if (loading) return <div className="text-center py-10">Đang tải dữ liệu...</div>;

  return (
    <div className="grid gap-6">
      {/* --- BỘ LỌC (FILTER SECTION) --- */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-md flex items-center gap-2">
            <Filter className="w-4 h-4" /> Bộ lọc hóa đơn
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Từ ngày</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Đến ngày</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <select 
                className="w-full h-10 px-3 py-2 border rounded-md text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="paid">Đã thanh toán</option>
                <option value="unpaid">Chưa thanh toán (Nợ)</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" className="w-full" onClick={() => { setStartDate(''); setEndDate(''); setStatusFilter('all'); }}>
                Xóa lọc
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* --- STATS CARDS --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-50/50">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-gray-500">Số đơn lọc được</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{filteredInvoices.length}</div></CardContent>
        </Card>
        <Card className="bg-green-50/50">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-gray-500">Doanh thu kỳ này</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-green-700">{getTotalRevenue().toLocaleString('vi-VN')} đ</div></CardContent>
        </Card>
        <Card className="bg-orange-50/50">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-gray-500">Tổng nợ chưa thu</CardTitle></CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700">
              {filteredInvoices.filter(i => i.status === 'unpaid').reduce((sum, i) => sum + (i.totalAmount || 0), 0).toLocaleString('vi-VN')} đ
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- INVOICE TABLE --- */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch Sử Hóa Đơn</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Khách Hàng</TableHead>
                  <TableHead>Thời gian</TableHead>
                  <TableHead className="text-center">Trạng thái</TableHead>
                  <TableHead className="text-right">Thành tiền</TableHead>
                  <TableHead className="text-right">Thao Tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice._id}>
                    <TableCell className="font-medium">{invoice.customerName}</TableCell>
                    <TableCell className="text-sm">{new Date(invoice.date).toLocaleDateString('vi-VN')}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={invoice.status === 'paid' ? 'default' : 'destructive'} className={invoice.status === 'paid' ? 'bg-green-600' : ''}>
                        {invoice.status === 'paid' ? 'Đã thu tiền' : 'Ghi nợ'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-bold text-blue-600">
                      {(invoice.totalAmount || 0).toLocaleString('vi-VN')} đ
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Dialog>
                          <DialogTrigger asChild><Button variant="ghost" size="icon"><Eye className="w-4 h-4 text-blue-500" /></Button></DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>CHI TIẾT HÓA ĐƠN</DialogTitle>
                              <DialogDescription>Ngày lập: {new Date(invoice.date).toLocaleString('vi-VN')}</DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-4 pt-4">
                               <div className="flex justify-between p-3 bg-muted/30 rounded-lg">
                                  <div>
                                    <p className="text-xs text-muted-foreground uppercase">Khách hàng</p>
                                    <p className="font-bold">{invoice.customerName}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-xs text-muted-foreground uppercase">Trạng thái</p>
                                    <p className={`font-bold ${invoice.status === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                                      {invoice.status === 'paid' ? 'ĐÃ THANH TOÁN' : 'CÒN NỢ'}
                                    </p>
                                  </div>
                               </div>

                               <Table className="border">
                                  <TableHeader><TableRow><TableHead>Sản phẩm</TableHead><TableHead className="text-center">SL</TableHead><TableHead className="text-right">Đơn giá</TableHead><TableHead className="text-right">Tổng</TableHead></TableRow></TableHeader>
                                  <TableBody>
                                    {invoice.items.map((item, idx) => (
                                      <TableRow key={idx}>
                                        <TableCell>{item.productName}</TableCell>
                                        <TableCell className="text-center">{item.quantity}</TableCell>
                                        <TableCell className="text-right">{item.price.toLocaleString('vi-VN')}</TableCell>
                                        <TableCell className="text-right font-medium">{item.total.toLocaleString('vi-VN')}</TableCell>
                                      </TableRow>
                                    ))}
                                    {/* PHẦN CẬP NHẬT NỢ CŨ VÀ TỔNG CUỐI */}
                                    <TableRow className="border-t-2">
                                      <TableCell colSpan={3} className="text-right text-muted-foreground">Tổng tiền hàng:</TableCell>
                                      <TableCell className="text-right font-bold">{invoice.totalAmount.toLocaleString('vi-VN')} đ</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell colSpan={3} className="text-right text-red-500 flex items-center justify-end gap-1">
                                        <CreditCard className="w-3 h-3" /> Nợ cũ cộng thêm:
                                      </TableCell>
                                      <TableCell className="text-right text-red-500 font-bold">{(invoice.oldDebt || 0).toLocaleString('vi-VN')} đ</TableCell>
                                    </TableRow>
                                    <TableRow className="bg-blue-600 text-white font-bold">
                                      <TableCell colSpan={3} className="text-right uppercase">Tổng thanh toán cuối cùng:</TableCell>
                                      <TableCell className="text-right text-lg">
                                        {((invoice.totalAmount || 0) + (invoice.oldDebt || 0)).toLocaleString('vi-VN')} đ
                                      </TableCell>
                                    </TableRow>
                                  </TableBody>
                               </Table>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button variant="ghost" size="icon" onClick={() => deleteInvoice(invoice._id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}