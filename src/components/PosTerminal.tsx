'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  AlertTriangle,
  Receipt,
  Sparkles,
  ClipboardList,
  Split,
  X,
  Clock,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Star,
} from 'lucide-react';
import { SHOP_CONFIG, TABLE_NUMBERS } from '@/lib/config';
import { formatIDR, formatTimeID } from '@/lib/format';
import {
  CartItem,
  OpenBill,
  OrderType,
  PaymentMethod,
  Product,
  Shift,
  Transaction,
} from '@/lib/types';
import { ModifierModal } from './ModifierModal';
import { PaymentModal } from './PaymentModal';
import { ReceiptModal } from './ReceiptModal';
import { KotModal } from './KotModal';

interface PosTerminalProps {
  products: Product[];
  openBills: OpenBill[];
  activeShift: Shift | null;
  onCheckoutSuccess: (payload: {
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
  }) => Promise<Transaction>;
  onSaveOpenBill: (payload: {
    id?: string;
    customerName: string;
    orderType: OrderType;
    tableNumber: string;
    items: CartItem[];
    discountCode: string;
    discountAmount: number;
  }) => Promise<OpenBill>;
  onDeleteOpenBill: (id: string) => Promise<void>;
  onNavigateToShift: () => void;
}

const BEST_SELLER_STORAGE_KEY = 'reramu_best_seller_skus';
const DEFAULT_BEST_SELLER_SKUS = [
  'COF-001', // Ramuan Sukma
  'COF-002', // Ramuan Candala
  'COF-006', // Americano (Iced)
  'COF-011', // Latte (Iced)
  'NCF-001', // Matcha Latte (Iced)
  'TEA-001', // Reramu Rempah Arum
];

export function PosTerminal({
  products,
  openBills,
  activeShift,
  onCheckoutSuccess,
  onSaveOpenBill,
  onDeleteOpenBill,
  onNavigateToShift,
}: PosTerminalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const [bestSellerSkus, setBestSellerSkus] = useState<string[]>(DEFAULT_BEST_SELLER_SKUS);
  const [showBestSellerModal, setShowBestSellerModal] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BEST_SELLER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setBestSellerSkus(parsed.filter((s): s is string => typeof s === 'string'));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleBestSellerSku = (sku: string) => {
    setBestSellerSkus((prev) => {
      const next = prev.includes(sku) ? prev.filter((s) => s !== sku) : [...prev, sku];
      try {
        window.localStorage.setItem(BEST_SELLER_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('Dine-in');
  const [tableNumber, setTableNumber] = useState<string>(TABLE_NUMBERS[0]);
  const [customerName, setCustomerName] = useState<string>('');
  const [activeBillId, setActiveBillId] = useState<string | null>(null);

  const [manualDiscount, setManualDiscount] = useState<string>('');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [completedTx, setCompletedTx] = useState<Transaction | null>(null);
  const [kotPayload, setKotPayload] = useState<{
    title?: string;
    orderType: OrderType;
    tableNumber: string;
    customerName: string;
    items: CartItem[];
  } | null>(null);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  // Open Bills & Split Bill Modals
  const [showOpenBillsModal, setShowOpenBillsModal] = useState(false);
  const [savingBill, setSavingBill] = useState(false);
  const [splitTargetBill, setSplitTargetBill] = useState<OpenBill | null>(null);
  const [splitQuantities, setSplitQuantities] = useState<Record<string, number>>({});
  const [pendingSplitPayload, setPendingSplitPayload] = useState<{
    bill: OpenBill;
    payItems: CartItem[];
    remainingItems: CartItem[];
    grandTotal: number;
  } | null>(null);

  const activeBill = useMemo(
    () => openBills.find((b) => b.id === activeBillId) ?? null,
    [openBills, activeBillId]
  );

  const sortedProducts = useMemo(
    () => [...products].sort((a, b) => a.name.localeCompare(b.name, 'id')),
    [products]
  );

  const slideGroups = useMemo(() => {
    const byName = (arr: Product[]) => [...arr].sort((a, b) => a.name.localeCompare(b.name, 'id'));
    const bestSellerSet = new Set(bestSellerSkus);
    const bestSellers = byName(sortedProducts.filter((p) => bestSellerSet.has(p.sku)));
    const coffee = byName(sortedProducts.filter((p) => p.category === 'Coffee'));
    const nonCoffee = byName(
      sortedProducts.filter((p) => p.category === 'Non-Coffee' && !p.sku.startsWith('TEA-'))
    );
    const tea = byName(sortedProducts.filter((p) => p.sku.startsWith('TEA-')));
    const others = byName(
      sortedProducts.filter(
        (p) => p.category !== 'Coffee' && p.category !== 'Non-Coffee' && !p.sku.startsWith('TEA-')
      )
    );
    const groups = [
      { key: 'best-seller', label: 'Best Seller', accent: 'bg-[#C4821D]', items: bestSellers, alwaysShow: true },
      { key: 'coffee', label: 'Coffee', accent: 'bg-[#601923]', items: coffee, alwaysShow: false },
      { key: 'non-coffee', label: 'Non-Coffee', accent: 'bg-[#487643]', items: nonCoffee, alwaysShow: false },
      { key: 'tea', label: 'Tea Series', accent: 'bg-[#B37A1E]', items: tea, alwaysShow: false },
    ];
    if (others.length > 0) {
      groups.push({ key: 'others', label: 'Lainnya', accent: 'bg-[#89895D]', items: others, alwaysShow: false });
    }
    return groups.filter((g) => g.alwaysShow || g.items.length > 0);
  }, [sortedProducts, bestSellerSkus]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return sortedProducts.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [sortedProducts, searchQuery]);

  const goToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(slideGroups.length - 1, idx));
    setActiveSlide(clamped);
    const el = sliderRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    }
  };

  const handleSliderScroll = () => {
    const el = sliderRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide && idx >= 0 && idx < slideGroups.length) {
      setActiveSlide(idx);
    }
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );


  const totalCartItems = cart.reduce((s, it) => s + it.quantity, 0);

  const resetCartState = () => {
    setCart([]);
    setCustomerName('');
    setActiveBillId(null);
    setManualDiscount('');
  };

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (c) => c.productId === item.productId && c.modifierSummary === item.modifierSummary
      );
      if (existingIdx !== -1) {
        const product = products.find((p) => p.id === item.productId);
        const maxStock = product?.stock ?? 999;
        const currentQtyForProduct = prev
          .filter((c) => c.productId === item.productId)
          .reduce((s, c) => s + c.quantity, 0);
        const addable = Math.min(item.quantity, Math.max(0, maxStock - currentQtyForProduct));
        if (addable <= 0) return prev;
        return prev.map((c, idx) =>
          idx === existingIdx ? { ...c, quantity: c.quantity + addable } : c
        );
      }
      return [...prev, item];
    });
    setSelectedProduct(null);
  };

  const updateCartQty = (cartId: string, delta: number) => {
    setCart((prev) => {
      const target = prev.find((c) => c.cartId === cartId);
      if (!target) return prev;
      if (delta > 0) {
        const product = products.find((p) => p.id === target.productId);
        const totalInCart = prev
          .filter((c) => c.productId === target.productId)
          .reduce((s, c) => s + c.quantity, 0);
        if (product && totalInCart >= product.stock) return prev;
      }
      return prev
        .map((c) => (c.cartId === cartId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0);
    });
  };

  const handleSaveBillFromPayment = async (billDetails: {
    orderType: OrderType;
    tableNumber: string;
    customerName: string;
    discountCode: string;
    discountAmount: number;
  }) => {
    if (cart.length === 0 || savingBill) return;
    setSavingBill(true);
    try {
      await onSaveOpenBill({
        id: activeBillId ?? undefined,
        customerName: billDetails.customerName,
        orderType: billDetails.orderType,
        tableNumber: billDetails.tableNumber,
        items: cart,
        discountCode: billDetails.discountCode,
        discountAmount: billDetails.discountAmount,
      });
      setShowPaymentModal(false);
      setMobileCartOpen(false);
      resetCartState();
    } finally {
      setSavingBill(false);
    }
  };

  const handleLoadBillIntoCart = (bill: OpenBill) => {
    setCart(bill.items);
    setOrderType(bill.orderType);
    if (bill.tableNumber) setTableNumber(bill.tableNumber);
    setCustomerName(bill.customerName);
    setActiveBillId(bill.id);
    const isPercentCode = Boolean(bill.discountCode && bill.discountCode.endsWith('%'));
    if (isPercentCode) {
      setManualDiscount(bill.discountCode.replace('%', ''));
    } else if (bill.discountCode === 'MANUAL' && bill.discountAmount > 0) {
      const billSub = bill.items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
      setManualDiscount(billSub > 0 ? String(Math.round((bill.discountAmount / billSub) * 100)) : '');
    } else {
      setManualDiscount('');
    }
    setShowOpenBillsModal(false);
    setMobileCartOpen(true);
  };

  const openSplitModalForBill = (bill: OpenBill) => {
    const initial: Record<string, number> = {};
    for (const item of bill.items) {
      initial[item.cartId] = 0;
    }
    setSplitQuantities(initial);
    setSplitTargetBill(bill);
    setShowOpenBillsModal(false);
  };

  const splitComputation = useMemo(() => {
    if (!splitTargetBill) return null;
    const payItems: CartItem[] = [];
    const remainingItems: CartItem[] = [];

    for (const item of splitTargetBill.items) {
      const payQty = Math.min(item.quantity, Math.max(0, splitQuantities[item.cartId] ?? 0));
      const remQty = item.quantity - payQty;
      if (payQty > 0) {
        payItems.push({ ...item, quantity: payQty });
      }
      if (remQty > 0) {
        remainingItems.push({ ...item, quantity: remQty });
      }
    }

    const sub = payItems.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
    const tax = Math.round(sub * SHOP_CONFIG.taxRate);
    const total = sub + tax;
    return { payItems, remainingItems, subtotal: sub, tax, grandTotal: total };
  }, [splitTargetBill, splitQuantities]);

  const handleProceedSplitPayment = () => {
    if (!splitTargetBill || !splitComputation || splitComputation.payItems.length === 0) return;
    setPendingSplitPayload({
      bill: splitTargetBill,
      payItems: splitComputation.payItems,
      remainingItems: splitComputation.remainingItems,
      grandTotal: splitComputation.grandTotal,
    });
    setSplitTargetBill(null);
    setShowPaymentModal(true);
  };

  const handleCompletePayment = async (paymentPayload: {
    orderType: OrderType;
    tableNumber: string;
    customerName: string;
    discountCode: string;
    discountAmount: number;
    paymentMethod: PaymentMethod;
    amountPaid: number;
    paymentRef?: string;
  }) => {
    if (pendingSplitPayload) {
      const tx = await onCheckoutSuccess({
        items: pendingSplitPayload.payItems,
        orderType: pendingSplitPayload.bill.orderType,
        tableNumber: pendingSplitPayload.bill.tableNumber,
        discountCode: '',
        discountAmount: 0,
        openBillId: pendingSplitPayload.bill.id,
        remainingOpenBillItems: pendingSplitPayload.remainingItems,
        paymentMethod: paymentPayload.paymentMethod,
        amountPaid: paymentPayload.amountPaid,
        paymentRef: paymentPayload.paymentRef,
      });
      if (activeBillId === pendingSplitPayload.bill.id) {
        if (pendingSplitPayload.remainingItems.length > 0) {
          setCart(pendingSplitPayload.remainingItems);
        } else {
          resetCartState();
        }
      }
      setPendingSplitPayload(null);
      setShowPaymentModal(false);
      setCompletedTx(tx);
      return;
    }

    const tx = await onCheckoutSuccess({
      items: cart,
      orderType: paymentPayload.orderType,
      tableNumber: paymentPayload.tableNumber,
      discountCode: paymentPayload.discountCode,
      discountAmount: paymentPayload.discountAmount,
      openBillId: activeBillId ?? undefined,
      paymentMethod: paymentPayload.paymentMethod,
      amountPaid: paymentPayload.amountPaid,
      paymentRef: paymentPayload.paymentRef,
    });
    setShowPaymentModal(false);
    setMobileCartOpen(false);
    resetCartState();
    setCompletedTx(tx);
  };

  const cartPanel = (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-[#E5DBBF] shadow-sm overflow-hidden">
      {/* Cart Header */}
      <div className="px-4 py-3 bg-[#EFEBDA] border-b border-[#E5DBBF] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#601923] text-white flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#3D190B]">Keranjang Pesanan</h2>
              <p className="text-[11px] text-[#6B5344]">
                {totalCartItems} item dipilih
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMobileCartOpen(false);
                setShowOpenBillsModal(true);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E5DBBF] hover:border-[#89895D] text-xs font-bold text-[#601923] flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#89895D]" />
              <span>Open Bill</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#601923] text-white text-[10px] font-mono">
                {openBills.length}
              </span>
            </button>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={resetCartState}
                className="text-xs font-semibold text-rose-700 hover:bg-rose-50 px-2 py-1.5 rounded-lg transition cursor-pointer"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileCartOpen(false)}
              className="p-1.5 rounded-xl text-[#6B5344] hover:bg-[#E5DBBF]/70 cursor-pointer"
              aria-label="Tutup Keranjang"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Active Open Bill Banner */}
        {activeBill && (
          <div className="rounded-xl bg-[#EFE2D2] border border-[#D4B99B] px-3 py-2 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <p className="font-extrabold text-[#601923] truncate">
                {activeBill.billNumber} · {activeBill.tableNumber || activeBill.orderType}
              </p>
              {activeBill.customerName && (
                <p className="text-[10px] text-[#6F4E37] truncate">
                  Tamu: {activeBill.customerName}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => openSplitModalForBill(activeBill)}
              className="px-2.5 py-1 rounded-lg bg-[#601923] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Split className="w-3 h-3" />
              Split Bill
            </button>
          </div>
        )}
      </div>

      {/* Spacious Cart Items */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 min-h-[200px]">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EFEBDA] border border-[#E5DBBF] flex items-center justify-center text-[#89895D] mb-3">
              <Sparkles className="w-7 h-7" />
            </div>
            <p className="text-sm font-bold text-[#3D190B]">Keranjang masih kosong</p>
            <p className="text-xs text-[#6B5344] mt-1 max-w-xs">
              Pilih menu minuman terlebih dahulu, lalu atur Dine-in/Takeaway, Diskon, atau Open Bill saat pembayaran.
            </p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.cartId}
              className="rounded-xl border border-[#E5DBBF] bg-[#EFEBDA]/60 p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#3D190B] truncate">{item.productName}</p>
                  {item.modifierSummary && (
                    <p className="text-[11px] text-[#6B5344] leading-snug mt-0.5">
                      {item.modifierSummary}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => updateCartQty(item.cartId, -item.quantity)}
                  className="text-[#89895D] hover:text-rose-600 p-1 rounded-lg transition cursor-pointer"
                  title="Hapus item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.cartId, -1)}
                    className="w-7 h-7 rounded-lg bg-white border border-[#E5DBBF] flex items-center justify-center text-[#601923] hover:bg-[#E5DBBF]/60 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.cartId, 1)}
                    className="w-7 h-7 rounded-lg bg-white border border-[#E5DBBF] flex items-center justify-center text-[#601923] hover:bg-[#E5DBBF]/60 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="text-sm font-mono font-bold text-[#3D190B]">
                  {formatIDR(item.unitPrice * item.quantity)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer: Subtotal + Lanjut ke Pembayaran */}
      <div className="p-4 bg-[#EFEBDA] border-t border-[#E5DBBF] space-y-3">
        <div className="flex justify-between items-center text-sm font-extrabold text-[#3D190B]">
          <span>Subtotal ({totalCartItems} item)</span>
          <span className="font-mono text-base text-[#601923]">{formatIDR(subtotal)}</span>
        </div>

        <button
          type="button"
          disabled={cart.length === 0}
          onClick={() => {
            setPendingSplitPayload(null);
            setMobileCartOpen(false);
            setShowPaymentModal(true);
          }}
          className="w-full py-3 px-4 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
        >
          <Receipt className="w-4 h-4 shrink-0" />
          <span>Lanjut Pembayaran / Open Bill · {formatIDR(subtotal)}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Full-Width Catalog */}
      <div className="flex-1 flex flex-col min-w-0">
        {!activeShift && (
          <div className="mb-3 rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-amber-900 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Shift kasir belum dibuka. Buka shift dengan modal awal laci sebelum menerima pembayaran.
              </span>
            </div>
            <button
              type="button"
              onClick={onNavigateToShift}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition cursor-pointer"
            >
              Buka Shift Sekarang
            </button>
          </div>
        )}

        {/* Compact Search, Slide Tabs & Open Bill in 1 Bar */}
        <div className="bg-white/95 backdrop-blur-xs rounded-2xl border border-[#E5DBBF] p-2 mb-2.5 flex flex-wrap items-center gap-1.5 shadow-xs">
          <div className="relative flex-1 min-w-[150px]">
            <Search className="w-3.5 h-3.5 text-[#89895D] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari menu..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA]/70 text-xs text-[#3D190B] placeholder:text-[#89895D] focus:outline-none focus:ring-2 focus:ring-[#601923]/20 focus:border-[#601923]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#89895D] hover:text-[#601923] cursor-pointer"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {slideGroups.map((group, idx) => {
              const active = !searchQuery.trim() && activeSlide === idx;
              return (
                <button
                  key={group.key}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    goToSlide(idx);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-[#601923] text-[#EFEBDA] shadow-xs'
                      : 'bg-[#F7F4E9] text-[#6B5344] border border-[#E5DBBF] hover:border-[#601923]/40'
                  }`}
                >
                  <span>{group.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[9px] ${
                      active ? 'bg-white/20 text-white' : 'bg-[#E5DBBF]/80 text-[#3D190B]'
                    }`}
                  >
                    {group.items.length}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowOpenBillsModal(true)}
            className="px-2.5 py-1.5 rounded-full bg-[#EFEBDA] border border-[#E5DBBF] hover:border-[#601923] text-[#601923] text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Bill ({openBills.length})</span>
          </button>
        </div>

        {/* Search Results or Horizontal Slideable Menu List (Non-Boxy) */}
        {searchQuery.trim() ? (
          <div className="bg-white rounded-2xl border border-[#E5DBBF] shadow-xs overflow-hidden mb-16">
            <div className="px-4 py-2 bg-[#EFEBDA]/70 border-b border-[#E5DBBF] flex items-center justify-between text-xs font-bold text-[#601923]">
              <span>Hasil Pencarian &ldquo;{searchQuery.trim()}&rdquo;</span>
              <span className="text-[11px] text-[#6B5344]">{filteredProducts.length} menu</span>
            </div>
            {filteredProducts.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#6B5344]">
                Tidak ada menu yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-x-6 px-3 py-1">
                {filteredProducts.map((product) => {
                  const isOutOfStock = !product.isAvailable || product.stock <= 0;
                  const isLowStock = !isOutOfStock && product.stock <= product.minStock;
                  const inCartQty = cart
                    .filter((c) => c.productId === product.id)
                    .reduce((s, c) => s + c.quantity, 0);
                  const dotColor =
                    product.category === 'Coffee'
                      ? 'bg-[#601923]'
                      : product.sku.startsWith('TEA-')
                        ? 'bg-[#B37A1E]'
                        : 'bg-[#487643]';
                  return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => setSelectedProduct(product)}
                      className={`w-full text-left py-2.5 px-2.5 border-b border-[#EFEBDA] flex items-center justify-between gap-3 transition rounded-xl ${
                        isOutOfStock
                          ? 'opacity-50 cursor-not-allowed'
                          : inCartQty > 0
                            ? 'bg-[#EFEBDA]/75 cursor-pointer'
                            : 'hover:bg-[#EFEBDA]/50 active:bg-[#EFEBDA] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#3D190B] truncate">
                            {product.name}
                          </p>
                          <p className="text-[10px] text-[#89895D]">
                            {isOutOfStock ? 'Habis' : isLowStock ? `Menipis (${product.stock})` : `Stok ${product.stock}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs sm:text-sm font-mono font-extrabold text-[#601923]">
                          {formatIDR(product.price)}
                        </span>
                        {inCartQty > 0 ? (
                          <span className="min-w-[24px] h-6 px-1.5 rounded-full bg-[#601923] text-white text-[11px] font-extrabold flex items-center justify-center">
                            {inCartQty}
                          </span>
                        ) : (
                          <span className="w-6 h-6 rounded-full bg-[#EFEBDA] text-[#601923] flex items-center justify-center">
                            <Plus className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="pb-16">
            {/* Subtle Slide Indicator & Nav */}
            <div className="flex items-center justify-between px-1 mb-1.5">
              <div className="flex items-center gap-1.5">
                {slideGroups.map((g, idx) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      activeSlide === idx ? 'w-6 bg-[#601923]' : 'w-2 bg-[#D6CCB2]'
                    }`}
                    aria-label={`Slide ${g.label}`}
                  />
                ))}
                <span className="text-[11px] text-[#6B5344] font-medium ml-1">
                  Geser kanan/kiri untuk ganti kategori
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => goToSlide(activeSlide - 1)}
                  disabled={activeSlide === 0}
                  className="p-1 rounded-full bg-white border border-[#E5DBBF] text-[#601923] disabled:opacity-35 cursor-pointer"
                  aria-label="Kategori sebelumnya"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => goToSlide(activeSlide + 1)}
                  disabled={activeSlide >= slideGroups.length - 1}
                  className="p-1 rounded-full bg-white border border-[#E5DBBF] text-[#601923] disabled:opacity-35 cursor-pointer"
                  aria-label="Kategori berikutnya"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Horizontal Snap Slides */}
            <div
              ref={sliderRef}
              onScroll={handleSliderScroll}
              className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar gap-3"
            >
              {slideGroups.map((group) => (
                <div
                  key={group.key}
                  className="w-full shrink-0 snap-start bg-white rounded-2xl border border-[#E5DBBF] shadow-xs overflow-hidden"
                >
                  <div className="px-4 py-2 bg-[#EFEBDA]/70 border-b border-[#E5DBBF] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {group.key === 'best-seller' ? (
                        <Star className="w-3.5 h-3.5 text-[#C4821D] fill-[#C4821D]" />
                      ) : (
                        <span className={`w-2.5 h-2.5 rounded-full ${group.accent}`} />
                      )}
                      <h2 className="text-xs sm:text-sm font-extrabold text-[#3D190B] uppercase tracking-wide">
                        {group.label} · A–Z
                      </h2>
                      <span className="text-[11px] font-semibold text-[#6B5344]">
                        ({group.items.length})
                      </span>
                    </div>
                    {group.key === 'best-seller' && (
                      <button
                        type="button"
                        onClick={() => setShowBestSellerModal(true)}
                        className="px-2.5 py-1 rounded-full bg-white border border-[#E5DBBF] hover:border-[#601923] text-[11px] font-bold text-[#601923] flex items-center gap-1 cursor-pointer"
                      >
                        <Star className="w-3 h-3 text-[#C4821D]" />
                        <span>Atur Best Seller</span>
                      </button>
                    )}
                  </div>

                  {group.items.length === 0 ? (
                    <div className="p-8 text-center text-xs text-[#6B5344] space-y-2">
                      <p>Belum ada menu di kategori Best Seller.</p>
                      <button
                        type="button"
                        onClick={() => setShowBestSellerModal(true)}
                        className="px-3 py-1.5 rounded-full bg-[#601923] text-white font-bold text-xs cursor-pointer"
                      >
                        + Pilih Menu Best Seller
                      </button>
                    </div>
                  ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-6 px-3 py-1">
                    {group.items.map((product) => {
                      const isOutOfStock = !product.isAvailable || product.stock <= 0;
                      const isLowStock = !isOutOfStock && product.stock <= product.minStock;
                      const inCartQty = cart
                        .filter((c) => c.productId === product.id)
                        .reduce((s, c) => s + c.quantity, 0);

                      return (
                        <button
                          key={product.id}
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => setSelectedProduct(product)}
                          className={`w-full text-left py-2.5 px-2.5 border-b border-[#EFEBDA] flex items-center justify-between gap-3 transition rounded-xl ${
                            isOutOfStock
                              ? 'opacity-50 cursor-not-allowed'
                              : inCartQty > 0
                                ? 'bg-[#EFEBDA]/80 cursor-pointer'
                                : 'hover:bg-[#EFEBDA]/45 active:bg-[#EFEBDA] cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${group.accent}`} />
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#3D190B] truncate">
                                {product.name}
                              </p>
                              <p className="text-[10px] text-[#89895D]">
                                {isOutOfStock
                                  ? 'Habis'
                                  : isLowStock
                                    ? `Stok menipis (${product.stock})`
                                    : `Stok ${product.stock}`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs sm:text-sm font-mono font-extrabold text-[#601923]">
                              {formatIDR(product.price)}
                            </span>
                            {inCartQty > 0 ? (
                              <span className="min-w-[24px] h-6 px-1.5 rounded-full bg-[#601923] text-white text-[11px] font-extrabold flex items-center justify-center">
                                {inCartQty}
                              </span>
                            ) : (
                              <span className="w-6 h-6 rounded-full bg-[#EFEBDA] text-[#601923] flex items-center justify-center">
                                <Plus className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating Cart Button (All Screen Sizes) */}
      <div className="fixed bottom-[76px] md:bottom-4 left-3 right-3 md:left-auto md:right-5 md:w-[360px] z-30">
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="w-full py-2.5 px-4 rounded-2xl bg-[#601923]/95 hover:bg-[#3D190B] backdrop-blur-md text-white shadow-2xl border border-white/15 flex items-center justify-between font-bold text-xs sm:text-sm active:scale-[0.99] transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-white/15 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <span>
              Keranjang · <strong>{totalCartItems}</strong> item
            </span>
          </span>
          <span className="font-mono text-sm font-extrabold text-[#EFEBDA]">
            {formatIDR(subtotal)}
          </span>
        </button>
      </div>

      {/* Cart Pop-up Modal (Spacious & Clean) */}
      {mobileCartOpen && (
        <div className="fixed inset-0 z-50 bg-[#3D190B]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-lg h-[86dvh] flex flex-col shadow-2xl">
            {cartPanel}
          </div>
        </div>
      )}

      {/* Open Bills List Modal */}
      {showOpenBillsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-[#89895D]" />
                <div>
                  <h3 className="text-base font-extrabold text-[#3D190B]">
                    Daftar Open Bill ({openBills.length})
                  </h3>
                  <p className="text-xs text-[#6B5344]">
                    Pesanan meja yang belum dibayar. Pilih untuk menambah pesanan, bayar penuh, atau Split Bill.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowOpenBillsModal(false)}
                className="p-2 rounded-xl text-[#6B5344] hover:bg-[#E5DBBF]/70"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {openBills.length === 0 ? (
                <div className="text-center py-10 text-sm text-[#6B5344]">
                  Belum ada Open Bill aktif. Klik <strong>Simpan Bill</strong> di keranjang untuk menyimpan pesanan meja.
                </div>
              ) : (
                openBills.map((bill) => {
                  const billSub = bill.items.reduce(
                    (s, it) => s + it.unitPrice * it.quantity,
                    0
                  );
                  const billBase = Math.max(0, billSub - bill.discountAmount);
                  const billTotal = billBase + Math.round(billBase * SHOP_CONFIG.taxRate);
                  const itemCount = bill.items.reduce((s, it) => s + it.quantity, 0);

                  return (
                    <div
                      key={bill.id}
                      className="rounded-2xl border border-[#E5DBBF] bg-[#EFEBDA]/70 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#601923] text-white text-[11px] font-bold">
                              {bill.tableNumber || bill.orderType}
                            </span>
                            <span className="font-mono text-xs font-bold text-[#6B5344]">
                              {bill.billNumber}
                            </span>
                            {bill.customerName && (
                              <span className="text-xs font-extrabold text-[#3D190B]">
                                · {bill.customerName}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#6B5344] flex items-center gap-1 mt-1">
                            <Clock className="w-3 h-3" />
                            Disimpan pukul {formatTimeID(bill.updatedAt)} oleh {bill.cashierName} ·{' '}
                            {itemCount} item
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] text-[#6B5344] block">
                            Est. Total
                          </span>
                          <span className="font-mono font-extrabold text-sm text-[#601923]">
                            {formatIDR(billTotal)}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-[#543A2C] bg-white rounded-xl border border-[#E5DBBF] p-2.5 space-y-1">
                        {bill.items.map((it) => (
                          <div key={it.cartId} className="flex justify-between gap-2">
                            <span className="truncate">
                              <strong>{it.quantity}x</strong> {it.productName}{' '}
                              {it.modifierSummary ? (
                                <span className="text-[10px] text-[#89895D]">
                                  ({it.modifierSummary})
                                </span>
                              ) : null}
                            </span>
                            <span className="font-mono shrink-0">
                              {formatIDR(it.unitPrice * it.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setKotPayload({
                              title: `Tiket KOT · ${bill.billNumber}`,
                              orderType: bill.orderType,
                              tableNumber: bill.tableNumber,
                              customerName: bill.customerName,
                              items: bill.items,
                            })
                          }
                          className="px-3 py-1.5 rounded-xl border border-[#89895D] bg-white hover:bg-[#EFEBDA] text-[#3D190B] text-xs font-bold flex items-center gap-1 cursor-pointer"
                          title="Cetak Tiket Bar/Dapur"
                        >
                          <ChefHat className="w-3.5 h-3.5 text-[#601923]" />
                          KOT
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteOpenBill(bill.id)}
                          className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                        >
                          Batalkan Bill
                        </button>
                        <button
                          type="button"
                          onClick={() => openSplitModalForBill(bill)}
                          disabled={!activeShift}
                          className="px-3 py-1.5 rounded-xl border border-[#89895D] bg-white hover:bg-[#EFEBDA] disabled:opacity-50 text-[#89895D] text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Split className="w-3.5 h-3.5" />
                          Split Bill
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLoadBillIntoCart(bill)}
                          className="px-4 py-1.5 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold cursor-pointer"
                        >
                          Buka di Kasir / Bayar
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Split Bill Modal */}
      {splitTargetBill && splitComputation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-6 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Split className="w-5 h-5 text-[#89895D]" />
                <div>
                  <h3 className="text-base font-extrabold text-[#3D190B]">
                    Split Bill — {splitTargetBill.tableNumber || splitTargetBill.billNumber}
                  </h3>
                  <p className="text-xs text-[#6B5344]">
                    Pilih jumlah item yang ingin dibayar sekarang. Sisa item tetap tersimpan di Open Bill.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSplitTargetBill(null)}
                className="p-2 rounded-xl text-[#6B5344] hover:bg-[#E5DBBF]/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-2.5">
              {splitTargetBill.items.map((item) => {
                const chosen = splitQuantities[item.cartId] ?? 0;
                return (
                  <div
                    key={item.cartId}
                    className="rounded-xl border border-[#E5DBBF] bg-[#EFEBDA]/70 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#3D190B] truncate">
                        {item.productName}{' '}
                        <span className="font-mono text-[#6B5344]">(Total {item.quantity}x)</span>
                      </p>
                      <p className="text-[11px] font-mono text-[#89895D]">
                        {formatIDR(item.unitPrice)} / pcs
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setSplitQuantities((prev) => ({
                            ...prev,
                            [item.cartId]: Math.max(0, (prev[item.cartId] ?? 0) - 1),
                          }))
                        }
                        className="w-7 h-7 rounded-lg bg-white border border-[#E5DBBF] flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-bold">
                        {chosen}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSplitQuantities((prev) => ({
                            ...prev,
                            [item.cartId]: Math.min(item.quantity, (prev[item.cartId] ?? 0) + 1),
                          }))
                        }
                        className="w-7 h-7 rounded-lg bg-white border border-[#E5DBBF] flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-5 bg-[#EFEBDA] border-t border-[#E5DBBF] space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[#6B5344]">
                  <span>Subtotal Split</span>
                  <span className="font-mono font-semibold">
                    {formatIDR(splitComputation.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#3D190B] pt-1 border-t border-[#E5DBBF]">
                  <span>Total Dibayar Sekarang</span>
                  <span className="font-mono text-[#601923]">
                    {formatIDR(splitComputation.grandTotal)}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B5344]">
                  Sisa di Open Bill setelah bayar:{' '}
                  <strong>
                    {splitComputation.remainingItems.reduce((s, i) => s + i.quantity, 0)} item
                  </strong>
                </p>
              </div>

              <button
                type="button"
                disabled={splitComputation.payItems.length === 0}
                onClick={handleProceedSplitPayment}
                className="w-full py-3 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white text-xs font-bold cursor-pointer"
              >
                Lanjut Bayar Split Bill ({formatIDR(splitComputation.grandTotal)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedProduct && (
        <ModifierModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onConfirm={handleAddToCart}
        />
      )}

      {showPaymentModal && (
        <PaymentModal
          subtotal={
            pendingSplitPayload
              ? pendingSplitPayload.payItems.reduce((s, it) => s + it.unitPrice * it.quantity, 0)
              : subtotal
          }
          initialOrderType={orderType}
          initialTableNumber={tableNumber}
          initialCustomerName={customerName}
          initialDiscountPct={manualDiscount}
          activeBillId={activeBillId}
          isSplitPayment={Boolean(pendingSplitPayload)}
          hasActiveShift={Boolean(activeShift)}
          onClose={() => {
            setShowPaymentModal(false);
            setPendingSplitPayload(null);
          }}
          onSaveOpenBill={pendingSplitPayload ? undefined : handleSaveBillFromPayment}
          onPrintKot={
            pendingSplitPayload
              ? undefined
              : (details) => {
                  setKotPayload({
                    title: 'Tiket Pesanan Bar & Dapur',
                    orderType: details.orderType,
                    tableNumber: details.tableNumber,
                    customerName: details.customerName,
                    items: cart,
                  });
                }
          }
          onCompletePayment={handleCompletePayment}
        />
      )}

      {kotPayload && (
        <KotModal
          title={kotPayload.title}
          orderType={kotPayload.orderType}
          tableNumber={kotPayload.tableNumber}
          customerName={kotPayload.customerName}
          cashierName={activeShift?.cashierName || SHOP_CONFIG.defaultCashier}
          items={kotPayload.items}
          onClose={() => setKotPayload(null)}
        />
      )}

      {completedTx && (
        <ReceiptModal transaction={completedTx} onClose={() => setCompletedTx(null)} />
      )}

      {/* Best Seller Picker Modal */}
      {showBestSellerModal && (
        <div className="fixed inset-0 z-50 bg-[#3D190B]/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-2xl max-h-[88vh] bg-white rounded-2xl border border-[#E5DBBF] shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-[#EFEBDA] border-b border-[#E5DBBF] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#C4821D] fill-[#C4821D]" />
                <div>
                  <h3 className="text-sm font-extrabold text-[#3D190B]">Atur Menu Best Seller</h3>
                  <p className="text-[11px] text-[#6B5344]">
                    Ketuk menu untuk memasukkan atau menghapus dari tab Best Seller ({bestSellerSkus.length} dipilih)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBestSellerModal(false)}
                className="px-3 py-1.5 rounded-xl bg-[#601923] text-white text-xs font-bold cursor-pointer"
              >
                Selesai
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {sortedProducts.map((p) => {
                const isSelected = bestSellerSkus.includes(p.sku);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleBestSellerSku(p.sku)}
                    className={`w-full text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF8E6] border-[#C4821D] text-[#3D190B]'
                        : 'bg-white border-[#E5DBBF] text-[#6B5344] hover:bg-[#EFEBDA]/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-[#3D190B]">{p.name}</p>
                      <p className="text-[10px] text-[#89895D]">{formatIDR(p.price)}</p>
                    </div>
                    <Star
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[#C4821D] fill-[#C4821D]' : 'text-[#D6CCB2]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
