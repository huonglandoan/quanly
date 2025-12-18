import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Plus, Trash2, Save, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface InvoiceItem {
  id: string; 
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export function InvoiceForm() {
  const [customerName, setCustomerName] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [currentItem, setCurrentItem] = useState({
    productName: '',
    quantity: 1,
    price: 0,
  });

  // State lưu dữ liệu lấy từ MongoDB
  const [dbCustomers, setDbCustomers] = useState<any[]>([]);
  const [dbProducts, setDbProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resCust, resProd] = await Promise.all([
          fetch('https://quanly-api.onrender.com/api/customers'),
          fetch('https://quanly-api.onrender.com/api/products')
        ]);
        const customers = await resCust.json();
        const products = await resProd.json();
        setDbCustomers(Array.isArray(customers) ? customers : []);
        setDbProducts(Array.isArray(products) ? products : []);
      } catch (err) {
        toast.error('Không thể tải dữ liệu từ Server');
      }
    };
    fetchData();
  }, []);

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.total, 0);
  };

  const addItem = () => {
  // 1. Kiểm tra nhập liệu cơ bản
  if (!currentItem.productName || currentItem.quantity <= 0) {
    toast.error('Vui lòng nhập tên sản phẩm và số lượng');
    return;
  }

  // 2. Tìm thông tin sản phẩm này trong kho (từ dbProducts đã load)
  const productInStock = dbProducts.find(p => p.name === currentItem.productName);

  if (!productInStock) {
    toast.error('Sản phẩm không tồn tại trong danh sách kho!');
    return;
  }

  // 3. Tính tổng số lượng sản phẩm này ĐÃ CÓ trong danh sách chờ (items)
  const quantityInCart = items
    .filter(item => item.productName === currentItem.productName)
    .reduce((sum, item) => sum + item.quantity, 0);

  // 4. Tổng số lượng sau khi thêm mới
  const totalPlannedQuantity = quantityInCart + currentItem.quantity;

  // 5. So sánh với tồn kho (systemQuantity hoặc actualQuantity)
  if (totalPlannedQuantity > productInStock.systemQuantity) {
    toast.error(
      `Không đủ hàng! Kho còn: ${productInStock.systemQuantity}. ` +
      (quantityInCart > 0 ? `(Trong đơn đã có ${quantityInCart})` : '')
    );
    return; // Chặn lại, không chạy tiếp xuống lệnh thêm
  }

  // 6. Nếu đủ hàng thì mới thực hiện thêm
  const newItem: InvoiceItem = {
    id: Date.now().toString(),
    productName: currentItem.productName,
    quantity: currentItem.quantity,
    price: currentItem.price,
    total: currentItem.quantity * currentItem.price,
  };

  setItems([...items, newItem]);
  setCurrentItem({ productName: '', quantity: 1, price: 0 }); // Reset form nhập
  toast.success(`Đã thêm ${currentItem.productName} vào đơn hàng`);
};

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const saveInvoice = async () => {
    if (!customerName || items.length === 0) {
      toast.error('Vui lòng chọn khách hàng và thêm ít nhất một sản phẩm');
      return;
    }

    // Xử lý thời gian chính xác (Ngày chọn + Giờ hiện tại)
    const selectedDate = new Date(invoiceDate);
    const now = new Date();
    selectedDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds());

    // Chuẩn bị Payload cho Backend
    const payload = {
      customerName,
      items: items.map(({ productName, quantity, price, total }) => ({
        productName, 
        quantity, 
        price, 
        total
      })),
      total: calculateTotal(),
      date: selectedDate.toISOString(),
    };

    try {
      const response = await fetch('https://quanly-api.onrender.com/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success('Hóa đơn đã được lưu và kho đã tự động cập nhật!');
        
        // Reset toàn bộ trang về trạng thái trống
        setCustomerName('');
        setItems([]);
        setInvoiceDate(new Date().toISOString().split('T')[0]);
      } else {
        const err = await response.json();
        toast.error(err.message || 'Lỗi khi lưu hóa đơn');
      }
    } catch (error) {
      toast.error('Lỗi kết nối Server');
    }
  };
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông Tin Hóa Đơn</CardTitle>
          <CardDescription>Nhập thông tin khách hàng và ngày hóa đơn</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customer-name">Tên Khách Hàng</Label>
              <div className="relative">
                <Input
                  id="customer-name"
                  placeholder="Gõ để tìm hoặc nhập tên khách mới..."
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  list="customer-suggestions" // Kết nối với datalist bên dưới
                  className="w-full"
                />
                <datalist id="customer-suggestions">
                {dbCustomers.map((c) => (
                  <option key={c._id} value={c.name} />
                ))}
            </datalist>
              </div>
            </div>
            <div>
              <Label htmlFor="invoice-date">Ngày Hóa Đơn</Label>
              <div className="relative">
                <Input
                  id="invoice-date"
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Chi Tiết Sản Phẩm</CardTitle>
              <CardDescription>Thêm sản phẩm vào hóa đơn</CardDescription>
            </div>
            {items.length > 0 && (
              <div className="text-right">
                <div className="text-sm text-gray-600">Tổng tiền hàng</div>
                <div className="text-2xl text-blue-600">
                  {calculateTotal().toLocaleString('vi-VN')} đ
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="md:col-span-1">
              <Label htmlFor="product-name">Tên Sản Phẩm</Label>
              <Input
                list="invoice-products"
                value={currentItem.productName}
                onChange={(e) => {
                const name = e.target.value;
                const matched = dbProducts.find(p => p.name === name);
                setCurrentItem({ 
                  ...currentItem, 
                  productName: name, 
                  price: matched ? matched.costPrice : currentItem.price // Gợi ý giá gốc nếu tìm thấy
                });
              }}
              placeholder="Tìm hoặc nhập mới..."
              />
              <datalist id="invoice-products">
              {dbProducts.map(p => <option key={p._id} value={p.name} />)}
            </datalist>
            
            </div>
            
            <div>
              <Label htmlFor="quantity">Số Lượng</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                placeholder="0"
                value={currentItem.quantity || ''}
                onChange={(e) => setCurrentItem({ ...currentItem, quantity: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label htmlFor="price">Đơn Giá (VNĐ)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                placeholder="0"
                value={currentItem.price || ''}
                onChange={(e) => setCurrentItem({ ...currentItem, price: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addItem} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Thêm
              </Button>
            </div>
          </div>

          {items.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên Sản Phẩm</TableHead>
                    <TableHead className="text-right">Số Lượng</TableHead>
                    <TableHead className="text-right">Đơn Giá</TableHead>
                    <TableHead className="text-right">Thành Tiền</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.productName}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{item.price.toLocaleString('vi-VN')} đ</TableCell>
                      <TableCell className="text-right">{item.total.toLocaleString('vi-VN')} đ</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-blue-50">
                    <TableCell colSpan={3} className="text-right">
                      <strong>Tổng Tiền Hàng:</strong>
                    </TableCell>
                    <TableCell className="text-right">
                      <strong className="text-blue-600">{calculateTotal().toLocaleString('vi-VN')} đ</strong>
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button onClick={saveInvoice} size="lg" className="gap-2">
              <Save className="w-4 h-4" />
              Lưu Hóa Đơn
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
