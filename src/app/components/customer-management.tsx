import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Plus, Trash2, Edit, Check, X, Phone, CreditCard, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from './ui/badge';

const PORT = 8000;
// --- INTERFACES ---
interface Customer {
  _id: string;
  name: string;
  phone: string;
  currentDebt: number; 
  address: string;
  totalPurchases: number;
  lastPurchaseDate?: string;
}

export function CustomerManagement() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    currentDebt: 0,
    address: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Customer | null>(null);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const response = await fetch(`http://localhost:${PORT}/api/customers`);
      // 'https://quanly-api.onrender.com/api/customers'
      const data = await response.json();
      const sortedData = data.sort((a: Customer, b: Customer) => 
        a.name.localeCompare(b.name, 'vi', { sensitivity: 'base', numeric: true })
      );
      setCustomers(sortedData);
    } catch (error) {
      toast.error('Không thể tải danh sách khách hàng');
    }
  };

  const addCustomer = async () => {
    if (!newCustomer.name || !newCustomer.phone) {
      toast.error('Vui lòng nhập tên và số điện thoại');
      return;
    }

    try {
      const response = await fetch(`http://localhost:${PORT}/api/customers`, {
        // 'https://quanly-api.onrender.com/api/customers'
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newCustomer,
          currentDebt: Number(newCustomer.currentDebt) || 0
        }),
      });

      if (response.ok) {
        toast.success('Đã thêm khách hàng');
        setNewCustomer({ name: '', phone: '', currentDebt: 0, address: '' });
        loadCustomers();
      } else {
        const errorData = await response.json();
        toast.error(errorData.message);
      }
    } catch (error) {
      toast.error('Lỗi kết nối server');
    }
  };

 const saveEdit = async () => {
  if (!editForm || !editingId) return;

  try {
    const response = await fetch(`http://localhost:${PORT}/api/customers/${editingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editForm.name,
        phone: editForm.phone,
        address: editForm.address,
        currentDebt: editForm.currentDebt 
      }),
    });

    if (response.ok) {
      toast.success('Cập nhật thành công');
      setEditingId(null);
      loadCustomers(); 
    }
  } catch (error) {
    toast.error('Lỗi lưu dữ liệu');
  }
};
  const deleteCustomer = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa khách hàng này?')) return;

    try {
      const response = await fetch(`http://localhost:${PORT}/api/customers/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        toast.success('Đã xóa khách hàng');
        loadCustomers();
      }
    } catch (error) {
      toast.error('Lỗi khi xóa');
    }
  };

  const startEdit = (customer: Customer) => {
    setEditingId(customer._id);
    setEditForm({ 
      ...customer,
      currentDebt: customer.currentDebt ?? 0, 
      address: customer.address ?? '',
      phone: customer.phone ?? ''
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(null);
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thêm Khách Hàng Mới</CardTitle>
          <CardDescription>Nhập thông tin khách hàng và số nợ đầu kỳ (nếu có)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <Label htmlFor="customer-name">Tên Khách Hàng *</Label>
              <Input
                id="customer-name"
                placeholder="Nhập tên"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="customer-phone">Số Điện Thoại *</Label>
              <Input
                id="customer-phone"
                placeholder="0123456789"
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="customer-address">Địa Chỉ</Label>
              <Input
                id="customer-address"
                placeholder="Nhập địa chỉ"
                value={newCustomer.address}
                onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="customer-debt">Nợ Đầu Kỳ (đ)</Label>
              <Input
                id="customer-debt"
                type="number"
                placeholder="0"
                value={newCustomer.currentDebt}
                onChange={(e) => setNewCustomer({ ...newCustomer, currentDebt: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addCustomer} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Thêm
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Danh Sách Khách Hàng</CardTitle>
              <CardDescription>Tổng: {customers.length} khách hàng</CardDescription>
            </div>
            <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
              Tổng nợ: {customers.reduce((sum, c) => sum + (c.currentDebt || 0), 0).toLocaleString('vi-VN')} đ
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {customers.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Chưa có khách hàng nào. Hãy thêm khách hàng mới.
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Tên Khách Hàng</TableHead>
                    <TableHead>Số Điện Thoại</TableHead>
                    <TableHead>Địa Chỉ</TableHead>
                    <TableHead className="text-right">Dư Nợ Hiện Tại</TableHead>
                    <TableHead className="text-center">Số Đơn</TableHead>
                    <TableHead className="text-right">Thao Tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer._id}>
                      {editingId === customer._id && editForm ? (
                        <>
                          <TableCell><Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} /></TableCell>
                          <TableCell><Input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} /></TableCell>
                          <TableCell><Input value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} /></TableCell>
                          <TableCell><Input type="number" value={editForm.currentDebt} onChange={(e) => setEditForm({ ...editForm, currentDebt: parseInt(e.target.value) || 0 })} /></TableCell>
                          <TableCell className="text-center"><Badge>{customer.totalPurchases}</Badge></TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button variant="ghost" size="sm" onClick={saveEdit}><Check className="w-4 h-4 text-green-600" /></Button>
                              <Button variant="ghost" size="sm" onClick={cancelEdit}><X className="w-4 h-4 text-red-500" /></Button>
                            </div>
                          </TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="font-medium">{customer.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="w-3 h-3 text-muted-foreground" />
                              {customer.phone}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate text-sm">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                                {customer.address || '-'}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <span className={`font-bold ${customer.currentDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {(customer.currentDebt || 0).toLocaleString('vi-VN')} đ
                              </span>
                              <CreditCard className="w-3 h-3 text-muted-foreground" />
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary">{customer.totalPurchases} đơn</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-1 justify-end">
                              <Button variant="ghost" size="icon" onClick={() => startEdit(customer)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => deleteCustomer(customer._id)}>
                                <Trash2 className="w-4 h-4 text-destructive" />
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