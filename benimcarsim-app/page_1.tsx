'use client';

import React, { useState, useMemo } from 'react';
import { Download, LogOut, Eye, EyeOff, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

type UserRole = 'ADMIN' | 'BRANCH_MANAGER' | 'WAREHOUSE_MANAGER' | 'EXECUTIVE' | null;

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branchId?: string;
  branchName?: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  currentStock: number;
}

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  requestedQty: number;
  sentQty: number;
}

interface Order {
  id: string;
  branchId: string;
  branchName: string;
  items: OrderItem[];
  status: 'SUBMITTED' | 'VIEWED' | 'PREPARING' | 'IN_TRANSIT' | 'DELIVERED';
  createdAt: string;
  updatedAt: string;
}

interface PendingStaff {
  id: string;
  name: string;
  email: string;
  applied_at: string;
}

// ============================================================================
// INITIAL DATA
// ============================================================================

const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Porselen Tabak', sku: 'PORT-001', currentStock: 450 },
  { id: 'p2', name: 'Cam Bardak', sku: 'CAM-002', currentStock: 320 },
  { id: 'p3', name: 'Çatal Kaşık Seti', sku: 'CKS-003', currentStock: 180 },
  { id: 'p4', name: 'Demir Tava', sku: 'TAVA-004', currentStock: 95 },
  { id: 'p5', name: 'Ahşap Kesme Tahtası', sku: 'TAH-005', currentStock: 140 },
  { id: 'p6', name: 'Cam Salatanık', sku: 'SAL-006', currentStock: 210 },
  { id: 'p7', name: 'Seramik Çay Takımı', sku: 'CEAY-007', currentStock: 75 },
  { id: 'p8', name: 'Paslanmaz Çöp Kovası', sku: 'KOV-008', currentStock: 160 },
  { id: 'p9', name: 'Plastik Tabak (Renkli)', sku: 'PLAK-009', currentStock: 580 },
  { id: 'p10', name: 'Cam Şişe Seti', sku: 'SIS-010', currentStock: 220 },
];

const PENDING_STAFF: PendingStaff[] = [
  { id: 'st1', name: 'Ahmet Yılmaz', email: 'ahmet.yilmaz@benimcarsim.com', applied_at: '2024-01-10' },
  { id: 'st2', name: 'Fatima Demir', email: 'fatima.demir@benimcarsim.com', applied_at: '2024-01-12' },
  { id: 'st3', name: 'Mehmet Çelik', email: 'mehmet.celik@benimcarsim.com', applied_at: '2024-01-15' },
  { id: 'st4', name: 'Ayşe Kaya', email: 'ayse.kaya@benimcarsim.com', applied_at: '2024-01-18' },
];

const BRANCHES = [
  { id: 'br1', name: 'İstanbul Merkez' },
  { id: 'br2', name: 'Ankara Şubesi' },
  { id: 'br3', name: 'İzmir Sahil' },
  { id: 'br4', name: 'Bursa Nilüfer' },
  { id: 'br5', name: 'Adana Seyhan' },
  { id: 'br6', name: 'Gaziantep Kemah' },
  { id: 'br7', name: 'Konya Merkez' },
  { id: 'br8', name: 'Kayseri Erciyes' },
  { id: 'br9', name: 'Diyarbakır Dicle' },
  { id: 'br10', name: 'Antalya Muratpaşa' },
  { id: 'br11', name: 'Balıkesir Karesi' },
  { id: 'br12', name: 'Erzurum Yakutiye' },
  { id: 'br13', name: 'Mersin Akdeniz' },
  { id: 'br14', name: 'Samsun Canik' },
  { id: 'br15', name: 'Trabzon Ortahisar' },
];

// Sample orders for demo
const SAMPLE_ORDERS: Order[] = [
  {
    id: 'ord1',
    branchId: 'br1',
    branchName: 'İstanbul Merkez',
    items: [
      { id: 'oi1', productId: 'p1', productName: 'Porselen Tabak', requestedQty: 100, sentQty: 100 },
      { id: 'oi2', productId: 'p2', productName: 'Cam Bardak', requestedQty: 50, sentQty: 50 },
    ],
    status: 'DELIVERED',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-05',
  },
  {
    id: 'ord2',
    branchId: 'br2',
    branchName: 'Ankara Şubesi',
    items: [
      { id: 'oi3', productId: 'p3', productName: 'Çatal Kaşık Seti', requestedQty: 75, sentQty: 70 },
    ],
    status: 'IN_TRANSIT',
    createdAt: '2024-01-08',
    updatedAt: '2024-01-12',
  },
  {
    id: 'ord3',
    branchId: 'br3',
    branchName: 'İzmir Sahil',
    items: [
      { id: 'oi4', productId: 'p4', productName: 'Demir Tava', requestedQty: 40, sentQty: 35 },
      { id: 'oi5', productId: 'p5', productName: 'Ahşap Kesme Tahtası', requestedQty: 30, sentQty: 30 },
    ],
    status: 'PREPARING',
    createdAt: '2024-01-14',
    updatedAt: '2024-01-16',
  },
];

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

export default function InventoryApp() {
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Role and user state
  const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Data state
  const [pendingStaff, setPendingStaff] = useState(PENDING_STAFF);
  const [activatedUsers, setActivatedUsers] = useState<User[]>([]);
  const [products, setProducts] = useState(PRODUCTS);
  const [orders, setOrders] = useState(SAMPLE_ORDERS);

  // Branch manager state
  const [branchCart, setBranchCart] = useState<OrderItem[]>([]);
  const [showCart, setShowCart] = useState(false);

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Show toast temporarily
  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handle login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (username === 'admin' && password === '12345') {
      setIsLoggedIn(true);
      setCurrentUser({ id: 'admin', name: 'Sistem Yöneticisi', email: 'admin@benimcarsim.com', role: 'ADMIN' });
      setUsername('');
      setPassword('');
    } else {
      setLoginError('Geçersiz kullanıcı adı veya şifre');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setSelectedRole('ADMIN');
    setUsername('');
    setPassword('');
    setLoginError('');
    setBranchCart([]);
  };

  // Admin: Activate staff
  const handleActivateStaff = (staffId: string, role: UserRole, branchName: string) => {
    const staff = pendingStaff.find((s) => s.id === staffId);
    if (!staff) return;

    const newUser: User = {
      id: staff.id,
      name: staff.name,
      email: staff.email,
      role: role,
      branchId: BRANCHES.find((b) => b.name === branchName)?.id,
      branchName: branchName,
    };

    setActivatedUsers([...activatedUsers, newUser]);
    setPendingStaff(pendingStaff.filter((s) => s.id !== staffId));
    showToast(`${staff.name} hesabı aktif edildi!`, 'success');
  };

  // Branch Manager: Add random product to cart
  const handleScanBarcode = () => {
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    const existingItem = branchCart.find((item) => item.productId === randomProduct.id);

    if (existingItem) {
      setBranchCart(
        branchCart.map((item) =>
          item.productId === randomProduct.id
            ? { ...item, requestedQty: item.requestedQty + 1 }
            : item
        )
      );
    } else {
      setBranchCart([
        ...branchCart,
        {
          id: `cart-${Date.now()}`,
          productId: randomProduct.id,
          productName: randomProduct.name,
          requestedQty: 1,
          sentQty: 0,
        },
      ]);
    }
  };

  // Branch Manager: Remove from cart
  const handleRemoveFromCart = (itemId: string) => {
    setBranchCart(branchCart.filter((item) => item.id !== itemId));
  };

  // Branch Manager: Update quantity in cart
  const handleUpdateCartQty = (itemId: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveFromCart(itemId);
    } else {
      setBranchCart(
        branchCart.map((item) =>
          item.id === itemId ? { ...item, requestedQty: qty } : item
        )
      );
    }
  };

  // Branch Manager: Submit order
  const handleSubmitOrder = () => {
    if (branchCart.length === 0) {
      showToast('Sepet boş. Lütfen ürün ekleyin.', 'info');
      return;
    }

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      branchId: currentUser?.branchId || 'br1',
      branchName: currentUser?.branchName || 'Şube',
      items: branchCart.map((item) => ({
        ...item,
        id: `oi-${Date.now()}-${Math.random()}`,
        sentQty: 0,
      })),
      status: 'SUBMITTED',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };

    setOrders([...orders, newOrder]);
    setBranchCart([]);
    setShowCart(false);
    showToast('Talep başarıyla gönderildi!', 'success');
  };

  // Branch Manager: Cancel order
  const handleCancelOrder = (orderId: string) => {
    setOrders(orders.filter((order) => order.id !== orderId));
    showToast('Talep iptal edildi.', 'success');
  };

  // Warehouse Manager: Update order status
  const handleUpdateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus, updatedAt: new Date().toISOString().split('T')[0] } : order
      )
    );
    const statusLabels: Record<Order['status'], string> = {
      SUBMITTED: 'Gönderildi',
      VIEWED: 'Görüldü',
      PREPARING: 'Hazırlanıyor',
      IN_TRANSIT: 'Yola Çıktı',
      DELIVERED: 'Teslim Edildi',
    };
    showToast(`Sipariş durumu "${statusLabels[newStatus]}" olarak güncellendi.`, 'success');
  };

  // Warehouse Manager: Update order quantity
  const handleUpdateOrderQty = (orderId: string, itemId: string, newQty: number) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              items: order.items.map((item) =>
                item.id === itemId
                  ? { ...item, sentQty: Math.max(0, Math.min(newQty, item.requestedQty)) }
                  : item
              ),
            }
          : order
      )
    );
  };

  // Warehouse Manager: Delete order item
  const handleDeleteOrderItem = (orderId: string, itemId: string) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId
          ? { ...order, items: order.items.filter((item) => item.id !== itemId) }
          : order
      )
    );
  };

  // Export to Excel
  const handleExportExcel = (dataType: string) => {
    showToast(`${dataType} Excel dosyası olarak indirildi!`, 'success');
  };

  // Export to PDF
  const handleExportPDF = (dataType: string) => {
    showToast(`${dataType} PDF dosyası olarak indirildi!`, 'success');
  };

  // Get branch orders for current user
  const getBranchOrders = () => {
    return orders.filter((order) => order.branchId === currentUser?.branchId);
  };

  // Get all orders submitted from this branch that are still SUBMITTED or VIEWED
  const getEditableOrders = () => {
    return getBranchOrders().filter((order) => order.status === 'SUBMITTED' || order.status === 'VIEWED');
  };

  // Check if order can be cancelled (only if status is SUBMITTED)
  const canCancelOrder = (order: Order) => {
    return order.status === 'SUBMITTED';
  };

  // Calculate performance metrics for executive
  const getPerformanceMetrics = useMemo(() => {
    const metrics: Array<{ branch: string; requested: number; sent: number; difference: number; percentage: number }> = [];

    orders.forEach((order) => {
      const totalRequested = order.items.reduce((sum, item) => sum + item.requestedQty, 0);
      const totalSent = order.items.reduce((sum, item) => sum + item.sentQty, 0);
      const difference = totalRequested - totalSent;
      const percentage = totalRequested > 0 ? Math.round((totalSent / totalRequested) * 100) : 0;

      metrics.push({
        branch: order.branchName,
        requested: totalRequested,
        sent: totalSent,
        difference,
        percentage,
      });
    });

    return metrics;
  }, [orders]);

  // ============================================================================
  // LOGIN SCREEN
  // ============================================================================

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo / Branding */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl shadow-lg mb-4">
              <span className="text-2xl font-bold text-white">BC</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Benim Çarşım</h1>
            <p className="text-slate-600">Stok ve Talep Yönetim Sistemi</p>
          </div>

          {/* Login Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Kullanıcı Adı</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Şifre</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {loginError && (
                <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle size={18} className="text-red-600" />
                  <span className="text-sm text-red-700">{loginError}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                Giriş Yap
              </button>
            </form>

            {/* Demo Credentials */}
            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs text-slate-500 text-center mb-3">Demo Kimlik Bilgileri</p>
              <div className="bg-slate-50 rounded-lg p-3 space-y-1">
                <p className="text-xs text-slate-600"><span className="font-semibold">Kullanıcı:</span> admin</p>
                <p className="text-xs text-slate-600"><span className="font-semibold">Şifre:</span> 12345</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN APPLICATION SCREEN
  // ============================================================================

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <span className="text-lg font-bold text-white">BC</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Benim Çarşım</h1>
              <p className="text-xs text-slate-500">MVP Demo</p>
            </div>
          </div>

          {/* Role Selector */}
          <div className="flex items-center space-x-4">
            <select
              value={selectedRole || ''}
              onChange={(e) => setSelectedRole(e.target.value as UserRole)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer"
            >
              <option value="ADMIN">👨‍💼 Sistem Yöneticisi</option>
              <option value="BRANCH_MANAGER">🏪 Şube Müdürü</option>
              <option value="WAREHOUSE_MANAGER">📦 Depo Sorumlusu</option>
              <option value="EXECUTIVE">📊 Üst Yönetici</option>
            </select>

            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-all"
            >
              <LogOut size={18} />
              <span>Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 px-6 py-4 rounded-lg shadow-lg text-white font-semibold flex items-center space-x-2 animate-pulse z-50 ${
          toast.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
        }`}>
          {toast.type === 'success' && <CheckCircle size={20} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* ADMIN PANEL */}
        {selectedRole === 'ADMIN' && (
          <div className="space-y-8">
            {/* Page Title */}
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Sistem Yöneticisi Paneli</h2>
              <p className="text-slate-600 mt-1">Personel yönetimi ve sistem konfigürasyonu</p>
            </div>

            {/* Pending Staff Approvals */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Onay Bekleyen Personel</h3>
                  <p className="text-sm text-slate-600 mt-1">{pendingStaff.length} kişi aktivasyon bekliyor</p>
                </div>
                <button
                  onClick={() => handleExportExcel('Personel Listesi')}
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold rounded-lg transition-all"
                >
                  <Download size={18} />
                  <span>Excel İndir</span>
                </button>
              </div>

              {pendingStaff.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Ad Soyad</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">E-Posta</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Rol Seçimi</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Şube Seçimi</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingStaff.map((staff) => (
                        <tr key={staff.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="font-semibold text-slate-900">{staff.name}</span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{staff.email}</td>
                          <td className="px-6 py-4">
                            <select
                              defaultValue="BRANCH_MANAGER"
                              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer"
                            >
                              <option value="BRANCH_MANAGER">Şube Müdürü</option>
                              <option value="WAREHOUSE_MANAGER">Depo Sorumlusu</option>
                              <option value="EXECUTIVE">Üst Yönetici</option>
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <select
                              defaultValue="br1"
                              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer"
                            >
                              {BRANCHES.map((branch) => (
                                <option key={branch.id} value={branch.name}>
                                  {branch.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={(e) => {
                                const roleSelect = (e.currentTarget.parentElement?.parentElement?.querySelector('select:first-of-type') as HTMLSelectElement);
                                const branchSelect = (e.currentTarget.parentElement?.parentElement?.querySelector('select:last-of-type') as HTMLSelectElement);
                                handleActivateStaff(
                                  staff.id,
                                  roleSelect?.value as UserRole,
                                  branchSelect?.value || ''
                                );
                              }}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-all transform hover:scale-105"
                            >
                              Hesabı Aktif Et
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="px-8 py-12 text-center">
                  <p className="text-slate-600 font-semibold">Onay bekleyen personel bulunmamaktadır.</p>
                </div>
              )}
            </div>

            {/* Activated Users */}
            {activatedUsers.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-200">
                  <h3 className="text-xl font-bold text-slate-900">Aktif Personel</h3>
                  <p className="text-sm text-slate-600 mt-1">{activatedUsers.length} kişi sisteme katılmış</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Ad Soyad</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">E-Posta</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Rol</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Şube</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activatedUsers.map((user) => (
                        <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-semibold text-slate-900">{user.name}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{user.email}</td>
                          <td className="px-6 py-4">
                            <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 font-semibold rounded-full text-xs">
                              {user.role === 'BRANCH_MANAGER' && 'Şube Müdürü'}
                              {user.role === 'WAREHOUSE_MANAGER' && 'Depo Sorumlusu'}
                              {user.role === 'EXECUTIVE' && 'Üst Yönetici'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{user.branchName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BRANCH MANAGER PANEL */}
        {selectedRole === 'BRANCH_MANAGER' && (
          <div className="space-y-8">
            {/* Page Title */}
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Şube Müdürü Paneli</h2>
              <p className="text-slate-600 mt-1">Merkez depodan ürün talep ediniz</p>
            </div>

            {/* Current Stock Status */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Merkez Depo Güncel Stok Durumu</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="bg-gradient-to-br from-indigo-50 to-slate-50 rounded-xl p-4 border border-indigo-100">
                    <p className="text-xs font-semibold text-indigo-700 uppercase mb-2">{product.sku}</p>
                    <p className="text-sm font-semibold text-slate-900 mb-2">{product.name}</p>
                    <p className="text-2xl font-bold text-indigo-600">{product.currentStock}</p>
                    <p className="text-xs text-slate-500 mt-1">Adet</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Barcode Scanner */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Barkod Tara</h3>
              <button
                onClick={handleScanBarcode}
                className="w-full px-8 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg text-lg"
              >
                📱 Barkod Tara
              </button>
            </div>

            {/* Shopping Cart */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Talep Sepeti</h3>
                  <p className="text-sm text-slate-600 mt-1">{branchCart.length} ürün seçilmiş</p>
                </div>
                {branchCart.length > 0 && (
                  <button
                    onClick={() => setBranchCart([])}
                    className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-lg transition-all"
                  >
                    Sepeti Temizle
                  </button>
                )}
              </div>

              {branchCart.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Ürün Adı</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">İstenen Adet</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branchCart.map((item) => (
                        <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-semibold text-slate-900">{item.productName}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleUpdateCartQty(item.id, item.requestedQty - 1)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-bold"
                              >
                                −
                              </button>
                              <input
                                type="number"
                                value={item.requestedQty}
                                onChange={(e) => handleUpdateCartQty(item.id, parseInt(e.target.value) || 0)}
                                className="w-16 text-center border border-slate-200 rounded px-2 py-1 font-semibold"
                              />
                              <button
                                onClick={() => handleUpdateCartQty(item.id, item.requestedQty + 1)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-bold"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleRemoveFromCart(item.id)}
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-lg transition-all text-sm"
                            >
                              Sil
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="px-8 py-12 text-center">
                  <p className="text-slate-600 font-semibold">Sepet boş. Barkod tarayarak ürün ekleyin.</p>
                </div>
              )}

              {branchCart.length > 0 && (
                <div className="px-8 py-6 border-t border-slate-200 flex justify-end">
                  <button
                    onClick={handleSubmitOrder}
                    className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all transform hover:scale-105"
                  >
                    ✓ Talep Gönder
                  </button>
                </div>
              )}
            </div>

            {/* Submitted Orders */}
            {getBranchOrders().length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Gönderilen Talepler</h3>
                    <p className="text-sm text-slate-600 mt-1">{getBranchOrders().length} talep</p>
                  </div>
                  <button
                    onClick={() => handleExportPDF('Talep Listesi')}
                    className="flex items-center space-x-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold rounded-lg transition-all"
                  >
                    <Download size={18} />
                    <span>PDF İndir</span>
                  </button>
                </div>

                <div className="space-y-4 p-8">
                  {getBranchOrders().map((order) => (
                    <div key={order.id} className="border border-slate-200 rounded-xl p-6 hover:shadow-md transition-all">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-bold text-slate-900">Talep #{order.id}</h4>
                          <p className="text-sm text-slate-600 mt-1">{order.createdAt}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`px-4 py-2 rounded-full text-xs font-bold ${
                            order.status === 'SUBMITTED' ? 'bg-blue-50 text-blue-700' :
                            order.status === 'VIEWED' ? 'bg-purple-50 text-purple-700' :
                            order.status === 'PREPARING' ? 'bg-amber-50 text-amber-700' :
                            order.status === 'IN_TRANSIT' ? 'bg-orange-50 text-orange-700' :
                            'bg-green-50 text-green-700'
                          }`}>
                            {order.status === 'SUBMITTED' && 'Gönderildi'}
                            {order.status === 'VIEWED' && 'Görüldü'}
                            {order.status === 'PREPARING' && 'Hazırlanıyor'}
                            {order.status === 'IN_TRANSIT' && 'Yola Çıktı'}
                            {order.status === 'DELIVERED' && 'Teslim Edildi'}
                          </span>
                          {canCancelOrder(order) && (
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-lg transition-all text-sm"
                            >
                              ✕ İptal Et
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex justify-between text-sm p-2 bg-slate-50 rounded">
                            <span className="font-semibold text-slate-900">{item.productName}</span>
                            <span className="text-slate-600">İstenen: <span className="font-bold">{item.requestedQty}</span> | Gönderilen: <span className="font-bold text-indigo-600">{item.sentQty}</span></span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* WAREHOUSE MANAGER PANEL */}
        {selectedRole === 'WAREHOUSE_MANAGER' && (
          <div className="space-y-8">
            {/* Page Title */}
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Depo & Stok Sorumlusu Paneli</h2>
              <p className="text-slate-600 mt-1">Şubelerden gelen talepleri yönetin</p>
            </div>

            {/* Orders Management */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Tüm Talepler</h3>
                  <p className="text-sm text-slate-600 mt-1">{orders.length} toplam talep</p>
                </div>
                <button
                  onClick={() => handleExportExcel('Talep Listesi')}
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold rounded-lg transition-all"
                >
                  <Download size={18} />
                  <span>Excel İndir</span>
                </button>
              </div>

              <div className="space-y-6 p-8">
                {orders.map((order) => (
                  <div key={order.id} className="border border-slate-200 rounded-xl p-6 hover:shadow-md transition-all">
                    {/* Order Header */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
                      <div>
                        <h4 className="font-bold text-lg text-slate-900">📍 {order.branchName}</h4>
                        <p className="text-sm text-slate-600 mt-1">Talep ID: {order.id} | {order.createdAt}</p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                          className="px-4 py-2 border border-slate-200 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer"
                        >
                          <option value="SUBMITTED">Gönderildi</option>
                          <option value="VIEWED">Görüldü</option>
                          <option value="PREPARING">Hazırlanıyor</option>
                          <option value="IN_TRANSIT">Yola Çıktı</option>
                          <option value="DELIVERED">Teslim Edildi</option>
                        </select>
                      </div>
                    </div>

                    {/* Order Items Table */}
                    <div className="overflow-x-auto mb-4">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3 text-left font-bold text-slate-700">Ürün Adı</th>
                            <th className="px-4 py-3 text-center font-bold text-slate-700">İstenen Adet</th>
                            <th className="px-4 py-3 text-center font-bold text-slate-700">Gönderilen Adet</th>
                            <th className="px-4 py-3 text-center font-bold text-slate-700">Fark</th>
                            <th className="px-4 py-3 text-center font-bold text-slate-700">İşlem</th>
                          </tr>
                        </thead>
                        <tbody>
                          {order.items.map((item) => (
                            <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                              <td className="px-4 py-3 font-semibold text-slate-900">{item.productName}</td>
                              <td className="px-4 py-3 text-center font-bold text-slate-900">{item.requestedQty}</td>
                              <td className="px-4 py-3 text-center">
                                <div className="flex items-center justify-center space-x-1">
                                  <button
                                    onClick={() => handleUpdateOrderQty(order.id, item.id, item.sentQty - 1)}
                                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-slate-700 font-bold text-xs"
                                  >
                                    −
                                  </button>
                                  <input
                                    type="number"
                                    value={item.sentQty}
                                    onChange={(e) => handleUpdateOrderQty(order.id, item.id, parseInt(e.target.value) || 0)}
                                    className="w-12 text-center border border-slate-300 rounded px-2 py-1 font-bold"
                                  />
                                  <button
                                    onClick={() => handleUpdateOrderQty(order.id, item.id, item.sentQty + 1)}
                                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-slate-700 font-bold text-xs"
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className={`inline-block px-3 py-1 rounded font-bold text-xs ${
                                  item.sentQty === item.requestedQty
                                    ? 'bg-green-50 text-green-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {item.requestedQty - item.sentQty}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <button
                                  onClick={() => handleDeleteOrderItem(order.id, item.id)}
                                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded text-xs transition-all"
                                >
                                  Sil
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {order.items.length === 0 && (
                      <div className="text-center py-6 text-slate-600">Talep içinde ürün bulunmamaktadır.</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* EXECUTIVE PANEL */}
        {selectedRole === 'EXECUTIVE' && (
          <div className="space-y-8">
            {/* Page Title */}
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Üst Yönetici Paneli</h2>
              <p className="text-slate-600 mt-1">Operasyonel analitik ve performans metrikleri</p>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 font-semibold">Toplam Talep</p>
                    <p className="text-4xl font-bold text-slate-900 mt-2">{orders.length}</p>
                  </div>
                  <div className="text-4xl">📋</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 font-semibold">Teslim Edilen</p>
                    <p className="text-4xl font-bold text-green-600 mt-2">{orders.filter(o => o.status === 'DELIVERED').length}</p>
                  </div>
                  <div className="text-4xl">✓</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 font-semibold">Ortalama Yerine Getirme</p>
                    <p className="text-4xl font-bold text-indigo-600 mt-2">
                      {getPerformanceMetrics.length > 0 ? Math.round(getPerformanceMetrics.reduce((sum, m) => sum + m.percentage, 0) / getPerformanceMetrics.length) : 0}%
                    </p>
                  </div>
                  <div className="text-4xl"><TrendingUp className="text-indigo-600" size={40} /></div>
                </div>
              </div>
            </div>

            {/* Performance Analytics Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Şube Performans Analizi</h3>
                  <p className="text-sm text-slate-600 mt-1">İstenen vs Gönderilen Adet Karşılaştırması</p>
                </div>
                <button
                  onClick={() => handleExportPDF('Performans Raporu')}
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold rounded-lg transition-all"
                >
                  <Download size={18} />
                  <span>PDF İndir</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Şube Adı</th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-slate-700 uppercase tracking-wider">İstenen Toplam</th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-slate-700 uppercase tracking-wider">Gönderilen Toplam</th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-slate-700 uppercase tracking-wider">Fark</th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-slate-700 uppercase tracking-wider">Yerine Getirme %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getPerformanceMetrics.map((metric, idx) => (
                      <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-900">{metric.branch}</td>
                        <td className="px-6 py-4 text-center font-bold text-slate-900">{metric.requested}</td>
                        <td className="px-6 py-4 text-center font-bold text-indigo-600">{metric.sent}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-block px-3 py-1 rounded font-bold text-sm ${
                            metric.difference === 0
                              ? 'bg-green-50 text-green-700'
                              : metric.difference > 0
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                          }`}>
                            {metric.difference > 0 ? '+' : ''}{metric.difference}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-indigo-600 rounded-full"
                                style={{ width: `${metric.percentage}%` }}
                              />
                            </div>
                            <span className="font-bold text-slate-900 w-12 text-right">{metric.percentage}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {getPerformanceMetrics.length === 0 && (
                <div className="px-8 py-12 text-center">
                  <p className="text-slate-600 font-semibold">Henüz talep bulunmamaktadır.</p>
                </div>
              )}
            </div>

            {/* Order Status Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Talep Durumu Özeti</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-blue-50 rounded-xl p-4 text-center border border-blue-100">
                  <p className="text-2xl font-bold text-blue-600">{orders.filter(o => o.status === 'SUBMITTED').length}</p>
                  <p className="text-xs text-blue-700 font-semibold mt-2">Gönderildi</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 text-center border border-purple-100">
                  <p className="text-2xl font-bold text-purple-600">{orders.filter(o => o.status === 'VIEWED').length}</p>
                  <p className="text-xs text-purple-700 font-semibold mt-2">Görüldü</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-4 text-center border border-amber-100">
                  <p className="text-2xl font-bold text-amber-600">{orders.filter(o => o.status === 'PREPARING').length}</p>
                  <p className="text-xs text-amber-700 font-semibold mt-2">Hazırlanıyor</p>
                </div>
                <div className="bg-orange-50 rounded-xl p-4 text-center border border-orange-100">
                  <p className="text-2xl font-bold text-orange-600">{orders.filter(o => o.status === 'IN_TRANSIT').length}</p>
                  <p className="text-xs text-orange-700 font-semibold mt-2">Yola Çıktı</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4 text-center border border-green-100">
                  <p className="text-2xl font-bold text-green-600">{orders.filter(o => o.status === 'DELIVERED').length}</p>
                  <p className="text-xs text-green-700 font-semibold mt-2">Teslim Edildi</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}