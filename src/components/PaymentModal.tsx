'use client';

import React, { useMemo, useState } from 'react';
import {
  Banknote,
  CreditCard,
  QrCode,
  X,
  CheckCircle2,
  Loader2,
  Utensils,
  Package,
  User,
  Percent,
  BookmarkPlus,
  ChefHat,
} from 'lucide-react';
import { SHOP_CONFIG, TABLE_NUMBERS } from '@/lib/config';
import { formatIDR } from '@/lib/format';
import { OrderType, PaymentMethod } from '@/lib/types';

interface PaymentModalProps {
  subtotal: number;
  initialOrderType: OrderType;
  initialTableNumber: string;
  initialCustomerName: string;
  initialDiscountPct: string;
  activeBillId: string | null;
  isSplitPayment?: boolean;
  hasActiveShift: boolean;
  onClose: () => void;
  onSaveOpenBill?: (payload: {
    orderType: OrderType;
    tableNumber: string;
    customerName: string;
    discountCode: string;
    discountAmount: number;
  }) => Promise<void>;
  onPrintKot?: (payload: {
    orderType: OrderType;
    tableNumber: string;
    customerName: string;
  }) => void;
  onCompletePayment: (payload: {
    orderType: OrderType;
    tableNumber: string;
    customerName: string;
    discountCode: string;
    discountAmount: number;
    paymentMethod: PaymentMethod;
    amountPaid: number;
    paymentRef?: string;
  }) => Promise<void>;
}

export function PaymentModal({
  subtotal,
  initialOrderType,
  initialTableNumber,
  initialCustomerName,
  initialDiscountPct,
  activeBillId,
  isSplitPayment = false,
  hasActiveShift,
  onClose,
  onSaveOpenBill,
  onPrintKot,
  onCompletePayment,
}: PaymentModalProps) {
  const [orderType, setOrderType] = useState<OrderType>(initialOrderType);
  const [tableNumber, setTableNumber] = useState<string>(initialTableNumber || TABLE_NUMBERS[0]);
  const [customerName, setCustomerName] = useState<string>(initialCustomerName);
  const [discountPctInput, setDiscountPctInput] = useState<string>(initialDiscountPct);

  const [method, setMethod] = useState<PaymentMethod>('Tunai');
  const [cashInput, setCashInput] = useState<string>('');
  const [cardRef, setCardRef] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [savingBill, setSavingBill] = useState(false);

  const pct = useMemo(
    () => Math.min(100, Math.max(0, Number(discountPctInput) || 0)),
    [discountPctInput]
  );
  const discountAmount = useMemo(
    () => (subtotal > 0 ? Math.round((subtotal * pct) / 100) : 0),
    [subtotal, pct]
  );
  const discountedBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(discountedBase * SHOP_CONFIG.taxRate);
  const grandTotal = discountedBase + taxAmount;

  const effectiveCash = cashInput === '' ? grandTotal : Number(cashInput.replace(/\D/g, '')) || 0;
  const changeAmount = Math.max(0, effectiveCash - grandTotal);
  const canPayCash = effectiveCash >= grandTotal;

  const quickAmounts = Array.from(
    new Set([
      grandTotal,
      Math.ceil(grandTotal / 10000) * 10000,
      Math.ceil(grandTotal / 50000) * 50000,
      100000,
      200000,
    ])
  )
    .filter((v) => v >= grandTotal)
    .sort((a, b) => a - b)
    .slice(0, 4);

  const handleConfirm = async () => {
    if (!hasActiveShift) return;
    if (method === 'Tunai' && !canPayCash) return;
    setSubmitting(true);
    try {
      await onCompletePayment({
        orderType,
        tableNumber: orderType === 'Dine-in' ? tableNumber : '',
        customerName: customerName.trim(),
        discountCode: discountAmount > 0 ? `${pct}%` : '',
        discountAmount,
        paymentMethod: method,
        amountPaid: method === 'Tunai' ? effectiveCash : grandTotal,
        paymentRef:
          method === 'QRIS'
            ? `QRIS-${Date.now().toString().slice(-6)}`
            : method === 'Kartu'
              ? cardRef.trim() || 'EDC-APPROVED'
              : undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveBill = async () => {
    if (!onSaveOpenBill) return;
    setSavingBill(true);
    try {
      await onSaveOpenBill({
        orderType,
        tableNumber: orderType === 'Dine-in' ? tableNumber : '',
        customerName: customerName.trim(),
        discountCode: discountAmount > 0 ? `${pct}%` : '',
        discountAmount,
      });
    } finally {
      setSavingBill(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-3 sm:p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-[#EFEBDA] border-b border-[#E5DBBF]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#89895D]">
              {isSplitPayment ? 'Pembayaran Split Bill' : 'Penyelesaian Pesanan & Pembayaran'}
            </p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#3D190B] font-mono">
                {formatIDR(grandTotal)}
              </h3>
              {discountAmount > 0 && (
                <span className="text-[11px] font-bold text-emerald-700">
                  (Hemat {formatIDR(discountAmount)})
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#6B5344] hover:bg-[#E5DBBF]/70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Dine-in / Takeaway, Meja, Tamu & Diskon */}
          {!isSplitPayment && (
            <div className="rounded-xl border border-[#E5DBBF] bg-[#F7F4E9]/80 p-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOrderType('Dine-in')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    orderType === 'Dine-in'
                      ? 'bg-[#601923] text-white border-[#601923]'
                      : 'bg-white text-[#543A2C] border-[#E5DBBF] hover:border-[#89895D]'
                  }`}
                >
                  <Utensils className="w-3.5 h-3.5" />
                  Dine-in
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('Takeaway')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    orderType === 'Takeaway'
                      ? 'bg-[#601923] text-white border-[#601923]'
                      : 'bg-white text-[#543A2C] border-[#E5DBBF] hover:border-[#89895D]'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  Takeaway
                </button>
              </div>

              <div className="grid grid-cols-12 gap-2">
                {orderType === 'Dine-in' && (
                  <select
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="col-span-4 rounded-xl border border-[#E5DBBF] bg-white px-2.5 py-1.5 text-xs font-bold text-[#3D190B] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
                  >
                    {TABLE_NUMBERS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                )}

                <div className={`relative ${orderType === 'Dine-in' ? 'col-span-5' : 'col-span-8'}`}>
                  <User className="w-3.5 h-3.5 text-[#89895D] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama tamu"
                    className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-[#E5DBBF] bg-white text-xs text-[#3D190B] placeholder:text-[#89895D] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
                  />
                </div>

                <div className={`${orderType === 'Dine-in' ? 'col-span-3' : 'col-span-4'} relative`}>
                  <Percent className="w-3 h-3 text-[#89895D] absolute left-2 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="Diskon"
                    value={discountPctInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '') {
                        setDiscountPctInput('');
                        return;
                      }
                      const num = Math.min(100, Math.max(0, Number(val) || 0));
                      setDiscountPctInput(String(num));
                    }}
                    className="w-full pl-6 pr-2 py-1.5 rounded-xl border border-[#E5DBBF] bg-white text-xs font-mono font-bold text-[#3D190B] placeholder:text-[#89895D] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#6B5344] pt-1 border-t border-[#E5DBBF]/70">
                <span>Subtotal: <strong className="font-mono">{formatIDR(subtotal)}</strong></span>
                {SHOP_CONFIG.taxRate > 0 && (
                  <span>Pajak: <strong className="font-mono">{formatIDR(taxAmount)}</strong></span>
                )}
                {discountAmount > 0 && (
                  <span className="text-emerald-700 font-bold">
                    Diskon {pct}%: -{formatIDR(discountAmount)}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Method Tabs */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'Tunai', label: 'Tunai', Icon: Banknote },
                { id: 'QRIS', label: 'QRIS', Icon: QrCode },
                { id: 'Kartu', label: 'Debit/Kredit', Icon: CreditCard },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = method === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMethod(id)}
                  className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#601923] text-white border-[#601923] shadow-sm'
                      : 'bg-[#EFEBDA] text-[#543A2C] border-[#E5DBBF] hover:border-[#89895D]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {method === 'Tunai' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B5344] mb-1">
                  Uang Diterima (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={cashInput === '' ? String(grandTotal) : cashInput}
                  onChange={(e) => setCashInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-base font-mono font-bold text-[#3D190B] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30 focus:border-[#89895D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {quickAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCashInput(String(amt))}
                    className="py-1.5 px-2.5 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] hover:bg-[#E5DBBF]/60 text-xs font-mono font-semibold text-[#601923] transition cursor-pointer"
                  >
                    {amt === grandTotal ? `Uang Pas (${formatIDR(amt)})` : formatIDR(amt)}
                  </button>
                ))}
              </div>

              <div
                className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between ${
                  canPayCash
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                <span className="text-xs font-semibold">
                  {canPayCash ? 'Kembalian' : 'Uang Kurang'}
                </span>
                <span className="text-base font-mono font-extrabold">
                  {canPayCash
                    ? formatIDR(changeAmount)
                    : `-${formatIDR(grandTotal - effectiveCash)}`}
                </span>
              </div>
            </div>
          )}

          {method === 'QRIS' && (
            <div className="rounded-2xl border border-[#E5DBBF] bg-[#EFEBDA] p-4 flex flex-col items-center text-center space-y-2.5">
              <div className="bg-white p-3 rounded-xl border border-[#E5DBBF] shadow-xs">
                <svg viewBox="0 0 100 100" className="w-28 h-28 text-[#3D190B]" fill="currentColor">
                  <rect x="6" y="6" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                  <rect x="13" y="13" width="12" height="12" rx="1" />
                  <rect x="68" y="6" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                  <rect x="75" y="13" width="12" height="12" rx="1" />
                  <rect x="6" y="68" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                  <rect x="13" y="75" width="12" height="12" rx="1" />
                  <rect x="40" y="10" width="6" height="6" />
                  <rect x="52" y="10" width="8" height="6" />
                  <rect x="42" y="22" width="10" height="6" />
                  <rect x="10" y="42" width="8" height="6" />
                  <rect x="24" y="44" width="10" height="8" />
                  <rect x="42" y="38" width="16" height="16" rx="2" />
                  <rect x="66" y="42" width="8" height="6" />
                  <rect x="80" y="40" width="12" height="10" />
                  <rect x="42" y="64" width="6" height="10" />
                  <rect x="54" y="62" width="10" height="8" />
                  <rect x="70" y="66" width="8" height="8" />
                  <rect x="84" y="64" width="8" height="14" />
                  <rect x="44" y="82" width="14" height="8" />
                  <rect x="66" y="82" width="12" height="8" />
                  <rect x="82" y="84" width="10" height="8" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#3D190B]">
                  QRIS Nasional — {SHOP_CONFIG.name}
                </p>
                <p className="text-[11px] text-[#6B5344]">
                  Minta pelanggan memindai QR, lalu tekan konfirmasi setelah notifikasi masuk.
                </p>
              </div>
            </div>
          )}

          {method === 'Kartu' && (
            <div className="space-y-2.5 rounded-2xl border border-[#E5DBBF] bg-[#EFEBDA] p-3.5">
              <p className="text-xs text-[#6B5344]">
                Proses transaksi di mesin EDC Debit/Kredit, lalu masukkan kode approval (opsional).
              </p>
              <input
                type="text"
                value={cardRef}
                onChange={(e) => setCardRef(e.target.value)}
                placeholder="Contoh: EDC-4821 / Approval 902114"
                className="w-full rounded-xl border border-[#E5DBBF] bg-white px-3 py-2 text-xs text-[#3D190B] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
              />
            </div>
          )}
        </div>

        {/* Footer Actions: Simpan Bill, KOT, Bayar */}
        <div className="px-4 sm:px-5 py-3 bg-[#EFEBDA] border-t border-[#E5DBBF] space-y-2">
          {!isSplitPayment && (onSaveOpenBill || onPrintKot) && (
            <div className="grid grid-cols-2 gap-2">
              {onSaveOpenBill && (
                <button
                  type="button"
                  disabled={savingBill}
                  onClick={handleSaveBill}
                  className="py-2 px-3 rounded-xl border border-[#601923] bg-white hover:bg-[#F7F4E9] text-[#601923] font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>{savingBill ? 'Menyimpan...' : activeBillId ? 'Update Open Bill' : 'Simpan Open Bill'}</span>
                </button>
              )}
              {onPrintKot && (
                <button
                  type="button"
                  onClick={() =>
                    onPrintKot({
                      orderType,
                      tableNumber: orderType === 'Dine-in' ? tableNumber : '',
                      customerName: customerName.trim(),
                    })
                  }
                  className="py-2 px-3 rounded-xl border border-[#89895D] bg-white hover:bg-[#F7F4E9] text-[#3D190B] font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <ChefHat className="w-3.5 h-3.5 text-[#601923]" />
                  <span>Cetak Tiket Bar (KOT)</span>
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={!hasActiveShift || submitting || (method === 'Tunai' && !canPayCash)}
            onClick={handleConfirm}
            className="w-full py-3 px-4 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>
              {!hasActiveShift
                ? 'Buka Shift Terlebih Dahulu untuk Bayar'
                : submitting
                  ? 'Menyimpan Transaksi...'
                  : `Konfirmasi Bayar · ${formatIDR(grandTotal)}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
