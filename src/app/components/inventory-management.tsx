import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Plus, Trash2, Edit, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from './ui/badge';

interface Product {
  _id: string;
  name: string;
  systemQuantity: number;
  actualQuantity: number;
  costPrice: number;
}

export function InventoryManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState({
    name: '',
    quantity: 0,
    costPrice: 0,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Product | null>(null);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const response = await fetch('https://quanly-api.onrender.com/api/products');
      const data = await response.json();
      const sortedData = data.sort((a, b) => 
        a.name.localeCompare(b.name, 'vi', { sensitivity: 'base', numeric: true })
      );
      setProducts(data);
    } catch (error) {
      toast.error('Không thể kết nối Server');
    }
  };

  const addProduct = async () => {
  if (!newProduct.name || newProduct.quantity <= 0) {
    toast.error('Vui lòng nhập tên và số lượng hợp lệ');
    return;
  }

  // 1. Tìm xem tên này đã có trong danh sách sản phẩm chưa
  const existingProduct = products.find(
    (p) => p.name.toLowerCase() === newProduct.name.trim().toLowerCase()
  );

  try {
    if (existingProduct) {
      // 2. NẾU TRÙNG TÊN: Cập nhật (Cộng dồn số lượng)
      const response = await fetch(`https://quanly-api.onrender.com/api/products/${existingProduct._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: existingProduct.name, // Giữ nguyên tên cũ
          systemQuantity: existingProduct.systemQuantity + newProduct.quantity, // Lấy cũ + mới
          costPrice: newProduct.costPrice || existingProduct.costPrice // Ưu tiên giá mới nhập
        }),
      });

      if (response.ok) {
        toast.success(`Đã cộng thêm ${newProduct.quantity} vào sản phẩm "${existingProduct.name}"`);
        loadInventory();
      } else {
        toast.error('Không thể cập nhật số lượng cộng dồn');
      }
    } else {
      // 3. NẾU TÊN MỚI: Tạo mới sản phẩm (POST)
      const response = await fetch('https://quanly-api.onrender.com/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newProduct.name.trim(),
          systemQuantity: newProduct.quantity,
          costPrice: newProduct.costPrice
        }),
      });

      if (response.ok) {
        toast.success('Đã thêm sản phẩm mới thành công');
        loadInventory();
      }
    }

    // Reset form sau khi hoàn tất
    setNewProduct({ name: '', quantity: 0, costPrice: 0 });
    
  } catch (error) {
    console.error("Lỗi addProduct:", error);
    toast.error('Lỗi kết nối server');
  }
};

  const deleteProduct = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;

    try {
      const response = await fetch(`https://quanly-api.onrender.com/api/products/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        toast.success('Đã xóa sản phẩm');
        loadInventory();
      }
    } catch (error) {
      toast.error('Lỗi khi xóa');
    }
  };

  const startEdit = (product: Product) => {
    setEditingId(product._id);
    setEditForm({ ...product });
  };

  const saveEdit = async () => {
  if (!editForm || !editingId) return;

  try {
    const response = await fetch(`https://quanly-api.onrender.com/api/products/${editingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editForm.name,      
        costPrice: editForm.costPrice 
        
      }),
    });

    if (response.ok) {
      toast.success('Đã cập nhật thông tin');
      setEditingId(null);
      setEditForm(null);
      loadInventory(); 
    }
  } catch (error) {
    toast.error('Lỗi khi lưu chỉnh sửa');
  }
};

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(null);
  };

  const getStockStatus = (systemQty: number, actualQty: number) => {
    const diff = actualQty - systemQty;
    if (diff === 0) return { label: 'Khớp', variant: 'default' as const };
    if (diff > 0) return { label: `Thừa ${diff}`, variant: 'default' as const };
    return { label: `Thiếu ${Math.abs(diff)}`, variant: 'destructive' as const };
  };

return (
  <div className="grid gap-6">
    {/* CARD THÊM SẢN PHẨM */}
    <Card>
      <CardHeader>
        <CardTitle>Thêm Sản Phẩm Mới</CardTitle>
        <CardDescription>Nhập thông tin sản phẩm để thêm vào kho</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <Label htmlFor="new-product-name">Tên Sản Phẩm</Label>
            <Input
              id="new-product-name"
              list="product-suggestions" // Kết nối với datalist bên dưới
              placeholder="Nhập tên sản phẩm..."
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            />
            {/* Danh sách gợi ý từ những tên đã có trong DB */}
            <datalist id="product-suggestions">
              {products.map((p) => (
                <option key={p._id} value={p.name} />
              ))}
            </datalist>
          </div>
          <div>
            <Label htmlFor="new-quantity">Số Lượng</Label>
            <Input
              id="new-quantity"
              type="number"
              min="0"
              placeholder="0"
              value={newProduct.quantity || ''}
              onChange={(e) => setNewProduct({ ...newProduct, quantity: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div>
            <Label htmlFor="new-price">Giá Bán (VNĐ)</Label>
            <Input
              id="new-price"
              type="number"
              min="0"
              placeholder="0"
              value={newProduct.costPrice || ''} 
              onChange={(e) => setNewProduct({ ...newProduct, costPrice: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="md:col-span-4 flex justify-end">
            <Button onClick={addProduct} className="w-full md:w-auto px-8">
              <Plus className="w-4 h-4 mr-2" />
              Thêm Sản Phẩm
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    {/* BẢNG DANH SÁCH TỒN KHO */}
    <Card>
      <CardHeader>
        <CardTitle>Danh Sách Tồn Kho</CardTitle>
        <CardDescription>Quản lý và theo dõi thông tin sản phẩm</CardDescription>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Chưa có sản phẩm nào trong kho. Hãy thêm sản phẩm mới.
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[40%]">Tên Sản Phẩm</TableHead>
                  <TableHead className="text-center">Số lượng</TableHead>
                  <TableHead className="text-right">Giá Bán</TableHead>
                  <TableHead className="text-right">Thao Tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product._id}>
                    {editingId === product._id && editForm ? (
                      // CHẾ ĐỘ CHỈNH SỬA
                      <>
                        <TableCell>
                          <Input
                            value={editForm.name}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            className="w-24 mx-auto text-center"
                            value={editForm.systemQuantity}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            className="text-right"
                            value={editForm.costPrice}
                            onChange={(e) => setEditForm({ ...editForm, costPrice: parseFloat(e.target.value) || 0 })}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button variant="ghost" size="sm" onClick={saveEdit}>
                              <Check className="w-4 h-4 text-green-600" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={cancelEdit}>
                              <X className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </>
                    ) : (
                      // CHẾ ĐỘ HIỂN THỊ
                      <>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="text-center font-semibold text-black-600">
                          {product.systemQuantity}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {(product.costPrice || 0).toLocaleString('vi-VN')} đ
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button variant="ghost" size="sm" onClick={() => startEdit(product)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => deleteProduct(product._id)}>
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </>
                    )}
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