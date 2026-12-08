'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  LayoutGrid,
  BarChart3,
  Package,
  History,
  Users,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  LogOut,
  Settings,
  Database,
} from 'lucide-react';
import { SHOP_CONFIG } from '@/lib/config';
import { formatIDR } from '@/lib/format';
import {
  CartItem,
  ExpenseCategory,
  OpenBill,
  OrderType,
  PaymentMethod,
  PosClientState,
  Product,
  StaffRole,
  Transaction,
} from '@/lib/types';
import { PosTerminal } from '@/components/PosTerminal';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { ProductManagement } from '@/components/ProductManagement';
import { ShiftHistoryView } from '@/components/ShiftHistoryView';
import { StaffManagement } from '@/components/StaffManagement';
import { LoggedInUser, LoginScreen } from '@/components/LoginScreen';
import { SettingsModal } from '@/components/SettingsModal';

type TabId = 'pos' | 'analytics' | 'products' | 'shifts' | 'staff';

export default function CoffeePosApp() {
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [storageMode, setStorageMode] = useState<'supabase' | 'local'>('local');
  const [activeTab, setActiveTab] = useState<TabId>('pos');
  const [dbState, setDbState] = useState<PosClientState | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  const loadPosState = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      if (res.status === 401) {
        setUser(null);
        setDbState(null);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as PosClientState;
      setDbState(data);
    } catch {
      if (!silent) {
        showToast('error', 'Gagal memuat data POS dari server.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: { user: LoggedInUser | null; storageMode: 'supabase' | 'local' }) => {
        if (!active) return;
        setStorageMode(data.storageMode);
        setUser(data.user);
        setAuthChecked(true);
        if (data.user) {
          loadPosState();
        }
      })
      .catch(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [loadPosState]);

  // Auto-sync data setiap 10 detik & saat jendela kembali aktif (tanpa refresh)
  useEffect(() => {
    if (!user) return;
    const syncNow = () => {
      if (document.visibilityState === 'visible') {
        loadPosState(true);
      }
    };
    const timer = window.setInterval(syncNow, 10000);
    window.addEventListener('focus', syncNow);
    document.addEventListener('visibilitychange', syncNow);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncNow);
      document.removeEventListener('visibilitychange', syncNow);
    };
  }, [user, loadPosState]);

  const handleLoginSuccess = (loggedUser: LoggedInUser) => {
    setUser(loggedUser);
    setActiveTab('pos');
    loadPosState();
    showToast('success', `Selamat datang, ${loggedUser.displayName}!`);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setDbState(null);
    setActiveTab('pos');
  };

  const handleCheckoutSuccess = async (payload: {
    items: CartItem[];
    orderType: OrderType;
    tableNumber: string;
    discountCode: string;
    discountAmount: number;
    paymentMethod: PaymentMethod;
    amountPaid: number;
    paymentRef?: string;
    openBillId?: string;
    remainingOpenBillItems?: CartItem[];
  }): Promise<Transaction> => {
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Transaksi gagal.');
      throw new Error(data.error || 'Transaksi gagal');
    }
    setDbState(data.state);
    showToast('success', `Transaksi ${data.transaction.invoiceNumber} berhasil!`);
    return data.transaction as Transaction;
  };

  const handleSaveOpenBill = async (payload: {
    id?: string;
    customerName: string;
    orderType: OrderType;
    tableNumber: string;
    items: CartItem[];
    discountCode: string;
    discountAmount: number;
  }): Promise<OpenBill> => {
    const res = await fetch('/api/open-bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal menyimpan Open Bill.');
      throw new Error(data.error);
    }
    setDbState(data.state);
    showToast(
      'success',
      `Open Bill ${data.bill.billNumber} (${data.bill.tableNumber || data.bill.orderType}) tersimpan!`
    );
    return data.bill as OpenBill;
  };

  const handleDeleteOpenBill = async (id: string) => {
    const res = await fetch(`/api/open-bills?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal membatalkan Open Bill.');
      return;
    }
    setDbState(data.state);
    showToast('success', 'Open Bill dibatalkan.');
  };

  const handleSaveProduct = async (product: Partial<Product>, isEdit: boolean) => {
    const res = await fetch('/api/products', {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal menyimpan produk.');
      throw new Error(data.error);
    }
    setDbState((prev) => (prev ? { ...prev, products: data.products } : prev));
    showToast('success', isEdit ? 'Menu & resep HPP diperbarui.' : 'Menu baru ditambahkan.');
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal menghapus produk.');
      return;
    }
    setDbState((prev) => (prev ? { ...prev, products: data.products } : prev));
    showToast('success', 'Menu berhasil dihapus.');
  };

  const handleAddExpense = async (payload: {
    title: string;
    category: ExpenseCategory;
    amount: number;
    paidFromDrawer: boolean;
    expenseDate: string;
    notes?: string;
  }) => {
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal mencatat pengeluaran.');
      return;
    }
    setDbState(data.state);
    showToast('success', 'Pengeluaran operasional berhasil dicatat.');
  };

  const handleDeleteExpense = async (id: string) => {
    const res = await fetch(`/api/expenses?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal menghapus pengeluaran.');
      return;
    }
    setDbState(data.state);
    showToast('success', 'Pengeluaran dihapus dari laporan.');
  };

  const handleOpenShift = async (payload: {
    cashierName: string;
    openingCash: number;
    notes?: string;
  }) => {
    const res = await fetch('/api/shifts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal membuka shift.');
      return;
    }
    setDbState(data.state);
    showToast('success', `Shift dibuka oleh ${payload.cashierName}.`);
  };

  const handleCloseShift = async (payload: {
    shiftId: string;
    actualCash: number;
    notes?: string;
  }) => {
    const res = await fetch('/api/shifts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal menutup shift.');
      return;
    }
    setDbState(data.state);
    showToast('success', 'Shift kasir berhasil ditutup & direkonsiliasi.');
  };

  const handleRefundTransaction = async (payload: {
    transactionId: string;
    pin: string;
    reason: string;
  }) => {
    const res = await fetch('/api/transactions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Gagal memproses refund.');
    }
    setDbState(data.state);
    showToast('success', `Transaksi ${data.transaction.invoiceNumber} berhasil di-Void/Refund.`);
  };

  const handleCreateStaff = async (payload: {
    username: string;
    displayName: string;
    role: StaffRole;
    password: string;
  }) => {
    const res = await fetch('/api/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Gagal membuat akun staff.');
    }
    setDbState(data.state);
    showToast('success', `Akun staff @${payload.username} berhasil ditambahkan.`);
  };

  const handleUpdateStaff = async (payload: {
    id: string;
    displayName?: string;
    role?: StaffRole;
    isActive?: boolean;
    password?: string;
  }) => {
    const res = await fetch('/api/staff', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal memperbarui akun staff.');
      throw new Error(data.error);
    }
    setDbState(data.state);
    showToast('success', 'Data akun staff diperbarui.');
  };

  const handleDeleteStaff = async (id: string) => {
    const res = await fetch(`/api/staff?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('error', data.error || 'Gagal menghapus akun staff.');
      return;
    }
    setDbState(data.state);
    showToast('success', 'Akun staff dihapus.');
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#EFEBDA] text-[#601923] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#89895D]" />
        <p className="text-sm font-bold">Memeriksa sesi {SHOP_CONFIG.name}...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen storageMode={storageMode} onLoginSuccess={handleLoginSuccess} />;
  }

  if (loading || !dbState) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#EFEBDA] text-[#601923] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#89895D]" />
        <p className="text-sm font-bold">Memuat data {SHOP_CONFIG.name}...</p>
      </div>
    );
  }

  const activeShift = dbState.shifts.find((s) => s.status === 'OPEN') ?? null;
  const lowStockCount = dbState.products.filter((p) => p.stock <= p.minStock).length;
  const isOwner = user.role === 'OWNER';

  const allNavItems: Array<{
    id: TabId;
    label: string;
    shortLabel: string;
    Icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    ownerOnly?: boolean;
  }> = [
    {
      id: 'pos',
      label: 'Kasir POS',
      shortLabel: 'Kasir',
      Icon: LayoutGrid,
      badge: dbState.openBills.length > 0 ? dbState.openBills.length : undefined,
    },
    {
      id: 'analytics',
      label: 'Laba Rugi',
      shortLabel: 'Laba Rugi',
      Icon: BarChart3,
      ownerOnly: true,
    },
    {
      id: 'products',
      label: 'Menu & HPP',
      shortLabel: 'Menu/HPP',
      Icon: Package,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      ownerOnly: true,
    },
    { id: 'shifts', label: 'Shift & Harian', shortLabel: 'Shift', Icon: History },
    {
      id: 'staff',
      label: 'Staff',
      shortLabel: 'Staff',
      Icon: Users,
      ownerOnly: true,
    },
  ];

  const navItems = allNavItems.filter((item) => !item.ownerOnly || isOwner);

  return (
    <div className="min-h-screen flex flex-col bg-[#EFEBDA]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#601923] text-white border-b border-[#4A121A] shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-full bg-[#EFEBDA] p-0.5 flex items-center justify-center shadow-inner overflow-hidden shrink-0">
              <Image
                src="/reramu-logo.png"
                alt={SHOP_CONFIG.name}
                width={36}
                height={36}
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight leading-none whitespace-nowrap">
                  {SHOP_CONFIG.name}
                </h1>
                <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold text-[#EFEBDA] whitespace-nowrap">
                  <Database className="w-2.5 h-2.5" />
                  {storageMode === 'supabase' ? 'Supabase' : 'Lokal'}
                </span>
              </div>
              <p className="text-[11px] text-[#EFEBDA] mt-0.5 hidden sm:block whitespace-nowrap">
                {user.displayName} ({user.role})
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-[#3D190B]/60 p-1 rounded-xl overflow-x-auto">
            {navItems.map(({ id, label, Icon, badge }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#EFEBDA] text-[#3D190B] shadow-xs'
                      : 'text-[#EFEBDA] hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                  {badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        id === 'pos'
                          ? 'bg-[#89895D] text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Shift Status & Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('shifts')}
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition cursor-pointer ${
                activeShift
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  activeShift ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span>
                {activeShift
                  ? `${activeShift.cashierName} · ${formatIDR(activeShift.expectedCash)}`
                  : 'Shift Tutup'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              title="Pengaturan Printer & Backup"
              className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#EFEBDA] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden lg:inline">Pengaturan</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Keluar (Logout)"
              className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-rose-600/80 text-[#EFEBDA] hover:text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5">
        {activeTab === 'pos' && (
          <PosTerminal
            products={dbState.products}
            openBills={dbState.openBills}
            activeShift={activeShift}
            onCheckoutSuccess={handleCheckoutSuccess}
            onSaveOpenBill={handleSaveOpenBill}
            onDeleteOpenBill={handleDeleteOpenBill}
            onNavigateToShift={() => setActiveTab('shifts')}
          />
        )}

        {activeTab === 'analytics' && isOwner && (
          <AnalyticsDashboard
            state={dbState}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === 'products' && isOwner && (
          <ProductManagement
            products={dbState.products}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        )}

        {activeTab === 'shifts' && (
          <ShiftHistoryView
            shifts={dbState.shifts}
            transactions={dbState.transactions}
            onOpenShift={handleOpenShift}
            onCloseShift={handleCloseShift}
            onRefundTransaction={handleRefundTransaction}
          />
        )}

        {activeTab === 'staff' && isOwner && (
          <StaffManagement
            staffUsers={dbState.staffUsers ?? []}
            currentUserId={user.id}
            onCreateStaff={handleCreateStaff}
            onUpdateStaff={handleUpdateStaff}
            onDeleteStaff={handleDeleteStaff}
          />
        )}
      </main>

      {/* Mobile / Tablet Bottom Nav */}
      <nav
        className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E5DBBF] grid h-16 px-2 shadow-lg ${
          navItems.length === 2 ? 'grid-cols-2' : 'grid-cols-5'
        }`}
      >
        {navItems.map(({ id, shortLabel, Icon, badge }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center justify-center gap-1 text-[10px] font-bold ${
                active ? 'text-[#601923]' : 'text-[#89895D]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{shortLabel}</span>
              {badge !== undefined && (
                <span className="absolute top-1.5 right-3 px-1.5 rounded-full text-[9px] font-extrabold bg-amber-500 text-white">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          state={dbState}
          onClose={() => setShowSettings(false)}
          onNotify={showToast}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-5 z-50 animate-in fade-in slide-in-from-top-2">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-[#1F7A54] text-white border-[#175E40]'
                : 'bg-rose-700 text-white border-rose-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
