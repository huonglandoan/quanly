import { useState, useEffect, useMemo} from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Save, AlertTriangle, CheckCircle2, XCircle, PackageSearch } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from './ui/badge';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface Product {
  _id: string;
  name: string;
  systemQuantity: number;
  actualQuantity: number;
  costPrice: number;
}

interface StockCheckItem extends Product {
  countedQuantity: number;
  isChecked: boolean;
  hasDiscrepancy: boolean;
}

export function StockCheck() {
  const [products, setProducts] = useState<StockCheckItem[]>([]);
  const [isCheckingMode, setIsCheckingMode] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    console.log("1. useEffect gọi loadInventory");
    loadInventory();
  }, []);

  const loadInventory = async () => {
    console.log("2. Hàm loadInventory bắt đầu chạy...");
    try {
      const response = await fetch('https://quanly-api.onrender.com/api/products');
      console.log("3. Đã nhận phản hồi từ Server:", response.status);
      
      const inventory: Product[] = await response.json();
      console.log("4. Dữ liệu JSON nhận được:", inventory);
      
      const checkItems: StockCheckItem[] = inventory.map((p) => ({
        ...p,
        // Chú ý: MongoDB dùng _id, nếu Interface StockCheckItem của bạn dùng id
        // thì dòng dưới này rất quan trọng để tránh lỗi undefined
        id: p._id, 
        countedQuantity: 0, 
        isChecked: false,
        hasDiscrepancy: false,
      }));

      console.log("5. Dữ liệu sau khi Map:", checkItems);
      setProducts(checkItems);
    } catch (error) {
      console.error("Lỗi chi tiết:", error);
      toast.error('Không thể tải dữ liệu kho');
    }
  };

  const startStockCheck = () => {
    // Reset lại số lượng đếm về 0
    const resetProducts = products.map((p) => ({
      ...p,
      countedQuantity: 0,
      isChecked: false,
      hasDiscrepancy: false,
    }));
    setProducts(resetProducts);
    setIsCheckingMode(true);
    toast.info('Bắt đầu kiểm kho. Hãy đếm thực tế và nhập số lượng.');
  };

  const updateCountedQuantity = (id: string, value: number) => {
    const updatedProducts = products.map((p) => {
      // MongoDB dùng _id nên ta so sánh với _id
      if (p._id === id) {
        const hasDiscrepancy = value !== p.systemQuantity;
        return {
          ...p,
          countedQuantity: value,
          isChecked: true,
          hasDiscrepancy,
        };
      }
      return p;
    });
    setProducts(updatedProducts);
    setHasUnsavedChanges(true);
  };

  const confirmStockCheck = async () => {
    const uncheckedProducts = products.filter((p) => !p.isChecked);
    
    if (uncheckedProducts.length > 0) {
      toast.error(`Còn ${uncheckedProducts.length} sản phẩm chưa kiểm tra!`);
      return;
    }

    const discrepancies = products.filter((p) => p.hasDiscrepancy);
    if (discrepancies.length > 0) {
      const confirmMsg = `Phát hiện ${discrepancies.length} sản phẩm sai sót. Xác nhận cập nhật số lượng thực tế vào Database?`;
      if (!window.confirm(confirmMsg)) return;
    }

    // Chuẩn bị dữ liệu gửi lên API bulk-update
    const itemsToUpdate = products.map(p => ({
      id: p._id,
      newQty: p.countedQuantity
    }));

    try {
      const response = await fetch('https://quanly-api.onrender.com/api/products/bulk-update-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: itemsToUpdate }),
      });

      if (response.ok) {
        toast.success('Đã chốt kiểm kho và cập nhật Database!');
        setIsCheckingMode(false);
        setHasUnsavedChanges(false);
        loadInventory(); // Tải lại dữ liệu mới nhất từ DB
      } else {
        throw new Error('Cập nhật thất bại');
      }
    } catch (error) {
      toast.error('Lỗi khi kết nối server');
    }
  };

  const cancelStockCheck = () => {
    if (hasUnsavedChanges) {
      if (!window.confirm('Dữ liệu chưa lưu sẽ bị mất. Bạn muốn hủy?')) return;
    }
    setIsCheckingMode(false);
    setHasUnsavedChanges(false);
    loadInventory();
    toast.info('Đã hủy kiểm kho');
  };

  const recountProduct = (id: string) => {
    const updatedProducts = products.map((p) => {
      if (p._id === id) {
        return {
          ...p,
          countedQuantity: 0,
          isChecked: false,
          hasDiscrepancy: false,
        };
      }
      return p;
    });
    setProducts(updatedProducts);
    toast.info('Vui lòng nhập lại số lượng thực tế.');
  };

  const stats = useMemo(() => {
  const total = products.length;
  const checked = products.filter((p) => p.isChecked).length;
  const discrepancies = products.filter((p) => p.hasDiscrepancy).length;
  
  return { total, checked, discrepancies };
}, [products]);

  return (
    <div className="grid gap-6">
      {!isCheckingMode ? (
        <Card>
          <CardHeader>
            <CardTitle>Kiểm Kho Thực Tế</CardTitle>
            <CardDescription>Đếm số lượng thực tế trong kho và cập nhật hệ thống</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Alert>
                <PackageSearch className="h-4 w-4" />
                <AlertTitle>Quy trình kiểm kho</AlertTitle>
                <AlertDescription>
                  <div className="space-y-2 mt-2">
                    <p><strong>Bước 1:</strong> Nhấn "Bắt Đầu Kiểm Kho" để bắt đầu</p>
                    <p><strong>Bước 2:</strong> Đi vào kho và đếm số lượng thực tế từng sản phẩm</p>
                    <p><strong>Bước 3:</strong> Nhập số lượng đã đếm được vào cột "Số Lượng Đếm Được"</p>
                    <p><strong>Bước 4:</strong> Nếu sai sót, nhấn "Nhập Lại" để đếm lại</p>
                    <p><strong>Bước 5:</strong> Khi hoàn tất, nhấn "Chốt Kiểm Kho" để cập nhật</p>
                    <p className="text-orange-600 mt-3">⚠️ <strong>Lưu ý:</strong> Sau khi chốt, số lượng hệ thống sẽ được cập nhật theo số lượng thực tế đã đếm</p>
                  </div>
                </AlertDescription>
              </Alert>

              <div className="flex justify-center">
                <Button onClick={startStockCheck} size="lg" className="gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Bắt Đầu Kiểm Kho
                </Button>
              </div>

              {products.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Chưa có sản phẩm nào trong kho để kiểm tra
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Đang Kiểm Kho - Đếm Thực Tế</CardTitle>
              <CardDescription>Đi vào kho đếm thực tế và nhập số lượng vào bảng dưới</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl mb-1">{stats.total}</div>
                  <div className="text-sm text-gray-600">Tổng Sản Phẩm</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl mb-1">{stats.checked}</div>
                  <div className="text-sm text-gray-600">Đã Kiểm Tra</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl mb-1">{stats.discrepancies}</div>
                  <div className="text-sm text-gray-600">Có Sai Sót</div>
                </div>
              </div>

              {stats.discrepancies > 0 && (
                <Alert variant="destructive" className="mb-6">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Phát hiện sai sót!</AlertTitle>
                  <AlertDescription>
                    Có {stats.discrepancies} sản phẩm có sự chênh lệch giữa số lượng hệ thống và thực tế đếm được.
                    Hãy kiểm tra lại hoặc nhấn "Nhập Lại" để đếm lại.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bảng Kiểm Kho</CardTitle>
              <CardDescription>
                Cột "SL Hệ Thống" hiển thị số lượng trong hệ thống. 
                Hãy đếm thực tế và nhập vào cột "Số Lượng Đếm Được"
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sản Phẩm</TableHead>
                      <TableHead className="text-center">SL Hệ Thống</TableHead>
                      <TableHead className="text-center">Số Lượng Đếm Được</TableHead>
                      <TableHead className="text-center">Chênh Lệch</TableHead>
                      <TableHead className="text-center">Trạng Thái</TableHead>
                      <TableHead className="text-center">Thao Tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => {
                      const difference = product.countedQuantity - product.systemQuantity;
                      return (
                        <TableRow key={product._id} className={product.hasDiscrepancy ? 'bg-red-50' : product.isChecked ? 'bg-green-50' : ''}>
                          <TableCell>{product.name}</TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline">{product.systemQuantity}</Badge>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              placeholder="Nhập số lượng đếm được"
                              value={product.countedQuantity || ''}
                              onChange={(e) => updateCountedQuantity(product._id, parseInt(e.target.value) || 0)}
                              className={`text-center ${product.hasDiscrepancy ? 'border-red-500 border-2' : product.isChecked ? 'border-green-500' : ''}`}
                            />
                          </TableCell>
                          <TableCell className="text-center">
                            {product.isChecked && (
                              <>
                                {difference !== 0 ? (
                                  <span className={difference > 0 ? 'text-green-600' : 'text-red-600'}>
                                    {difference > 0 ? '+' : ''}{difference}
                                  </span>
                                ) : (
                                  <span className="text-green-600">0</span>
                                )}
                              </>
                            )}
                            {!product.isChecked && <span className="text-gray-400">-</span>}
                          </TableCell>
                          <TableCell className="text-center">
                            {product.isChecked ? (
                              product.hasDiscrepancy ? (
                                <Badge variant="destructive">Sai sót</Badge>
                              ) : (
                                <Badge variant="default" className="bg-green-600">Khớp</Badge>
                              )
                            ) : (
                              <Badge variant="outline">Chưa đếm</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {product.isChecked && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => recountProduct(product._id)}
                              >
                                Nhập lại
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-6 flex gap-4 justify-end">
                <Button variant="outline" onClick={cancelStockCheck}>
                  <XCircle className="w-4 h-4 mr-2" />
                  Hủy
                </Button>
                <Button onClick={confirmStockCheck} size="lg" className="gap-2">
                  <Save className="w-4 h-4" />
                  Chốt Kiểm Kho
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
