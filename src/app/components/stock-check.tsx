import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Save, AlertTriangle, CheckCircle2, XCircle, PackageSearch, History, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from './ui/badge';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const PORT = 8000;
// --- Interfaces ---
interface Product {
  _id: string; 
  name: string;
  systemQuantity: number;
  actualQuantity: number;
  costPrice: number;
}

interface StockCheckItem extends Product {
  id: string; // Dùng cho UI logic
  countedQuantity: number;
  isChecked: boolean;
  hasDiscrepancy: boolean;
}

interface StockCheckRecord {
  id: string;
  date: string;
  checkDate: string;
  products: {
    name: string;
    systemQuantity: number;
    countedQuantity: number;
    difference: number;
  }[];
  totalDiscrepancies: number;
}

export function StockCheck() {
  const [products, setProducts] = useState<StockCheckItem[]>([]);
  const [isCheckingMode, setIsCheckingMode] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [checkDate, setCheckDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'check' | 'history'>('check');
  const [stockHistory, setStockHistory] = useState<StockCheckRecord[]>([]);
  const [selectedHistoryDate, setSelectedHistoryDate] = useState('');

  useEffect(() => {
    loadInventory();
    loadHistory();
  }, []);

  // --- Logic Tải Dữ Liệu ---
  const loadInventory = async () => {
    try {
      const response = await fetch(`http://localhost:${PORT}/api/products`);
      const inventory: Product[] = await response.json();
      
      // Sắp xếp Alphabet tiếng Việt ngay tại Frontend
      const sortedInventory = inventory.sort((a, b) => 
        a.name.localeCompare(b.name, 'vi', { sensitivity: 'base', numeric: true })
      );

      const checkItems: StockCheckItem[] = sortedInventory.map((p) => ({
        ...p,
        id: p._id, // Map _id của MongoDB vào id của Interface
        countedQuantity: 0,
        isChecked: false,
        hasDiscrepancy: false,
      }));

      setProducts(checkItems);
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
      toast.error('Không thể tải dữ liệu kho từ Server');
    }
  };

  const loadHistory = () => {
    const history = JSON.parse(localStorage.getItem('stockCheckHistory') || '[]');
    setStockHistory(history.sort((a: StockCheckRecord, b: StockCheckRecord) => 
      new Date(b.checkDate).getTime() - new Date(a.checkDate).getTime()
    ));
  };

  // --- Logic Kiểm Kho ---
  const startStockCheck = () => {
    const resetProducts = products.map((p) => ({
      ...p,
      countedQuantity: 0,
      isChecked: false,
      hasDiscrepancy: false,
    }));
    setProducts(resetProducts);
    setIsCheckingMode(true);
    setCheckDate(new Date().toISOString().split('T')[0]);
    toast.info('Bắt đầu kiểm kho. Hãy nhập số lượng thực tế.');
  };

  const updateCountedQuantity = (id: string, value: number) => {
    const updatedProducts = products.map((p) => {
      if (p._id === id) {
        return {
          ...p,
          countedQuantity: value,
          isChecked: true,
          hasDiscrepancy: value !== p.systemQuantity,
        };
      }
      return p;
    });
    setProducts(updatedProducts);
    setHasUnsavedChanges(true);
  };

  const confirmStockCheck = async () => {
    // 1. Thay vì chặn người dùng, chúng ta tự động điền số lượng hệ thống cho các mục chưa check
    const finalProducts = products.map(p => {
      if (!p.isChecked) {
        return {
          ...p,
          countedQuantity: p.systemQuantity, // Mặc định không thay đổi
          isChecked: true,
          hasDiscrepancy: false
        };
      }
      return p;
    });

    const discrepancies = finalProducts.filter((p) => p.hasDiscrepancy);
    if (discrepancies.length > 0) {
      if (!window.confirm(`Phát hiện ${discrepancies.length} sai sót ở các mục đã kiểm. Xác nhận cập nhật vào Database?`)) return;
    } else {
      // Nếu không có sai sót nào cả (kể cả những mục tự động điền), vẫn nên xác nhận chốt
      if (!window.confirm("Xác nhận chốt kiểm kho? Các mục chưa đếm sẽ giữ nguyên số lượng cũ.")) return;
    }

    try {
      // 2. Gửi dữ liệu đã được xử lý (bao gồm các mục mặc định) lên Server
      const itemsToUpdate = finalProducts.map(p => ({
        id: p._id,
        newQty: p.countedQuantity
      }));

      const response = await fetch(`http://localhost:${PORT}/api/products/bulk-update-stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: itemsToUpdate }),
      });

      if (!response.ok) throw new Error('Cập nhật thất bại');

      // 3. Lưu vào lịch sử (dùng finalProducts để lưu đúng trạng thái thực tế đã chốt)
      const checkRecord: StockCheckRecord = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        checkDate: checkDate,
        products: finalProducts.map((p) => ({
          name: p.name,
          systemQuantity: p.systemQuantity,
          countedQuantity: p.countedQuantity,
          difference: p.countedQuantity - p.systemQuantity,
        })),
        totalDiscrepancies: discrepancies.length,
      };
      
      const newHistory = [...stockHistory, checkRecord];
      localStorage.setItem('stockCheckHistory', JSON.stringify(newHistory));

      toast.success('Đã chốt kiểm kho! Các sản phẩm chưa kiểm tra được giữ nguyên số lượng.');
      setIsCheckingMode(false);
      setHasUnsavedChanges(false);
      loadInventory();
      loadHistory();
    } catch (error) {
      console.error(error);
      toast.error('Lỗi khi lưu dữ liệu lên Server');
    }
  };

  const cancelStockCheck = () => {
    if (hasUnsavedChanges && !window.confirm('Dữ liệu chưa lưu sẽ bị mất. Hủy?')) return;
    setIsCheckingMode(false);
    setHasUnsavedChanges(false);
    loadInventory();
    toast.info('Đã hủy kiểm kho');
  };

  const recountProduct = (id: string) => {
    setProducts(products.map(p => p._id === id ? { ...p, countedQuantity: 0, isChecked: false, hasDiscrepancy: false } : p));
    toast.info('Vui lòng nhập lại số lượng.');
  };

  // --- Helpers ---
  const stats = useMemo(() => {
    const total = products.length;
    const checked = products.filter((p) => p.isChecked).length;
    const discrepancies = products.filter((p) => p.hasDiscrepancy).length;
    return { total, checked, discrepancies };
  }, [products]);

  const uniqueCheckDates = [...new Set(stockHistory.map((r) => r.checkDate))];

  return (
    <div className="grid gap-6">
      {!isCheckingMode && viewMode === 'check' ? (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Kiểm Kho Thực Tế</CardTitle>
                <CardDescription>Cập nhật số lượng thực tế từ kho vào hệ thống</CardDescription>
              </div>
              <Button variant="outline" onClick={() => setViewMode('history')}>
                <History className="w-4 h-4 mr-2" /> Xem Lịch Sử
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert>
              <PackageSearch className="h-4 w-4" />
              <AlertTitle>Quy trình kiểm kho</AlertTitle>
              <AlertDescription className="mt-2 space-y-1">
                <p>1. Nhấn nút bắt đầu phía dưới.</p>
                <p>2. Nhập số lượng thực tế đếm được cho từng sản phẩm.</p>
                <p>3. Chốt kiểm kho để cập nhật dữ liệu Server.</p>
              </AlertDescription>
            </Alert>
            <div className="flex justify-center">
              <Button onClick={startStockCheck} size="lg" className="gap-2">
                <CheckCircle2 className="w-5 h-5" /> Bắt Đầu Kiểm Kho
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : viewMode === 'history' ? (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Lịch Sử Kiểm Kho</CardTitle>
              <Button variant="outline" onClick={() => setViewMode('check')}>
                <PackageSearch className="w-4 h-4 mr-2" /> Quay Lại
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Label>Chọn Ngày Xem Lại</Label>
            <select className="w-full p-2 border rounded-md" value={selectedHistoryDate} onChange={e => setSelectedHistoryDate(e.target.value)}>
              <option value="">-- Chọn ngày --</option>
              {uniqueCheckDates.map(d => <option key={d} value={d}>{new Date(d).toLocaleDateString('vi-VN')}</option>)}
            </select>
            {stockHistory.filter(r => r.checkDate === selectedHistoryDate).map(record => (
              <div key={record.id} className="border p-4 rounded-lg space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-bold">Lần kiểm: {new Date(record.date).toLocaleTimeString('vi-VN')}</span>
                  <Badge variant={record.totalDiscrepancies > 0 ? 'destructive' : 'default'}>{record.totalDiscrepancies} sai sót</Badge>
                </div>
                <Table>
                  <TableHeader><TableRow><TableHead>Sản phẩm</TableHead><TableHead className="text-center">Hệ thống</TableHead><TableHead className="text-center">Thực tế</TableHead><TableHead className="text-center">Lệch</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {record.products.map((p, i) => (
                      <TableRow key={i}>
                        <TableCell>{p.name}</TableCell>
                        <TableCell className="text-center">{p.systemQuantity}</TableCell>
                        <TableCell className="text-center">{p.countedQuantity}</TableCell>
                        <TableCell className={`text-center font-bold ${p.difference < 0 ? 'text-red-500' : 'text-green-500'}`}>{p.difference}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader><CardTitle>Đang Kiểm Kho</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg text-center">
                  <div className="text-xl font-bold">{stats.total}</div>
                  <div className="text-xs">Sản phẩm</div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <div className="text-xl font-bold">{stats.checked}</div>
                  <div className="text-xs">Đã kiểm</div>
                </div>
                <div className="p-4 bg-red-50 rounded-lg text-center">
                  <div className="text-xl font-bold">{stats.discrepancies}</div>
                  <div className="text-xs">Sai sót</div>
                </div>
              </div>
              <div>
                <Label>Ngày ghi nhận</Label>
                <Input type="date" value={checkDate} onChange={e => setCheckDate(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sản Phẩm</TableHead>
                    <TableHead className="text-center w-24">Hệ Thống</TableHead>
                    <TableHead className="text-center w-32">Thực Tế</TableHead>
                    <TableHead className="text-center w-24">Lệch</TableHead>
                    <TableHead className="text-center">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p._id} className={p.hasDiscrepancy ? 'bg-red-50' : p.isChecked ? 'bg-green-50' : ''}>
                      <TableCell className="font-medium text-sm">{p.name}</TableCell>
                      <TableCell className="text-center"><Badge variant="outline">{p.systemQuantity}</Badge></TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          className="text-center h-8"
                          value={p.countedQuantity || ''} 
                          onChange={e => updateCountedQuantity(p._id, parseInt(e.target.value) || 0)} 
                        />
                      </TableCell>
                      <TableCell className="text-center font-bold">
                        {p.isChecked && (
                          <span className={p.countedQuantity - p.systemQuantity < 0 ? 'text-red-600' : 'text-green-600'}>
                            {p.countedQuantity - p.systemQuantity}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {p.isChecked && <Button variant="ghost" size="sm" onClick={() => recountProduct(p._id)}>Nhập lại</Button>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" onClick={cancelStockCheck}><XCircle className="w-4 h-4 mr-2" /> Hủy</Button>
                <Button onClick={confirmStockCheck}><Save className="w-4 h-4 mr-2" /> Chốt Kiểm Kho</Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}