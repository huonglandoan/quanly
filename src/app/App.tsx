import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Toaster } from './components/ui/sonner';
import { InvoiceForm } from './components/invoice-form';
import { InventoryManagement } from './components/inventory-management';
import { StockCheck } from './components/stock-check';
import { InvoiceList } from './components/invoice-list';
import { RevenueReport } from './components/revenue-report';
import { CustomerManagement } from './components/customer-management';
import { ShoppingCart, Package, ClipboardCheck, FileText, TrendingUp, Users } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('invoice');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl mb-2">Quản Lý Bán Hàng</h1>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6 mb-8">
            <TabsTrigger value="invoice" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Tạo Hóa Đơn
            </TabsTrigger>
            <TabsTrigger value="customers" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Khách Hàng
            </TabsTrigger>
            <TabsTrigger value="inventory" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              Kho hàng
            </TabsTrigger>
            <TabsTrigger value="stock-check" className="flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4" />
              Kiểm Kho
            </TabsTrigger>
            <TabsTrigger value="invoices" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Danh Sách HĐ
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Báo Cáo
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invoice">
            <InvoiceForm />
          </TabsContent>

          <TabsContent value="customers">
            <CustomerManagement />
          </TabsContent>

          <TabsContent value="inventory">
            <InventoryManagement />
          </TabsContent>

          <TabsContent value="stock-check">
            <StockCheck />
          </TabsContent>

          <TabsContent value="invoices">
            <InvoiceList />
          </TabsContent>

          <TabsContent value="reports">
            <RevenueReport />
          </TabsContent>
        </Tabs>
      </div>
      <Toaster />
    </div>
  );
}