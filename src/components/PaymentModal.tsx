'use client';

import React, { useState } from 'react';
import { Banknote, CreditCard, QrCode, X, CheckCircle2, Loader2 } from 'lucide-react';
import { SHOP_CONFIG } from '@/lib/config';
import { formatIDR } from '@/lib/format';
import { PaymentMethod } from '@/lib/types';

interface PaymentModalProps {
  grandTotal: number;
  onClose: () => void;
  onCompletePayment: (payload: {
    paymentMethod: PaymentMethod;
    amountPaid: number;
    paymentRef?: string;
  }) => Promise<void>;
}

export function PaymentModal({
  grandTotal,
  onClose,
  onCompletePayment,
}: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('Tunai');
  const [cashInput, setCashInput] = useState<string>(String(grandTotal));
  const [cardRef, setCardRef] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const numericCash = Number(cashInput.replace(/\D/g, '')) || 0;
  const changeAmount = Math.max(0, numericCash - grandTotal);
  const canPayCash = numericCash >= grandTotal;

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
    if (method === 'Tunai' && !canPayCash) return;
    setSubmitting(true);
    try {
      await onCompletePayment({
        paymentMethod: method,
        amountPaid: method === 'Tunai' ? numericCash : grandTotal,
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#89895D]">
              Penyelesaian Pembayaran
            </p>
            <h3 className="text-xl font-extrabold text-[#3D190B] font-mono">
              {formatIDR(grandTotal)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#6B5344] hover:bg-[#E5DBBF]/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Method Tabs */}
          <div className="grid grid-cols-3 gap-2.5">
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
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#601923] text-white border-[#601923] shadow-sm'
                      : 'bg-[#EFEBDA] text-[#543A2C] border-[#E5DBBF] hover:border-[#89895D]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {method === 'Tunai' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5344] mb-1.5">
                  Uang Diterima (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={cashInput}
                  onChange={(e) => setCashInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-4 py-3 text-lg font-mono font-bold text-[#3D190B] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30 focus:border-[#89895D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {quickAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCashInput(String(amt))}
                    className="py-2 px-3 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] hover:bg-[#E5DBBF]/60 text-xs font-mono font-semibold text-[#601923] transition"
                  >
                    {amt === grandTotal ? `Uang Pas (${formatIDR(amt)})` : formatIDR(amt)}
                  </button>
                ))}
              </div>

              <div
                className={`rounded-xl p-4 border flex items-center justify-between ${
                  canPayCash
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                <span className="text-sm font-semibold">
                  {canPayCash ? 'Kembalian' : 'Uang Kurang'}
                </span>
                <span className="text-lg font-mono font-extrabold">
                  {canPayCash
                    ? formatIDR(changeAmount)
                    : `-${formatIDR(grandTotal - numericCash)}`}
                </span>
              </div>
            </div>
          )}

          {method === 'QRIS' && (
            <div className="rounded-2xl border border-[#E5DBBF] bg-[#EFEBDA] p-5 flex flex-col items-center text-center space-y-3">
              <div className="bg-white p-3.5 rounded-xl border border-[#E5DBBF] shadow-xs">
                {/* Deterministic crisp QR SVG */}
                <svg viewBox="0 0 100 100" className="w-36 h-36 text-[#3D190B]" fill="currentColor">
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
                <p className="text-sm font-bold text-[#3D190B]">
                  QRIS Nasional — {SHOP_CONFIG.name}
                </p>
                <p className="text-xs text-[#6B5344]">
                  Minta pelanggan memindai kode QR di atas, lalu tekan konfirmasi setelah notifikasi masuk.
                </p>
              </div>
            </div>
          )}

          {method === 'Kartu' && (
            <div className="space-y-3 rounded-2xl border border-[#E5DBBF] bg-[#EFEBDA] p-4">
              <p className="text-xs text-[#6B5344]">
                Proses transaksi di mesin EDC Debit/Kredit, lalu masukkan kode approval atau 4 digit terakhir kartu (opsional).
              </p>
              <input
                type="text"
                value={cardRef}
                onChange={(e) => setCardRef(e.target.value)}
                placeholder="Contoh: EDC-4821 / Approval 902114"
                className="w-full rounded-xl border border-[#E5DBBF] bg-white px-3.5 py-2.5 text-sm text-[#3D190B] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
              />
            </div>
          )}

          <button
            type="button"
            disabled={submitting || (method === 'Tunai' && !canPayCash)}
            onClick={handleConfirm}
            className="w-full py-3.5 px-5 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>
              {submitting ? 'Menyimpan Transaksi...' : 'Konfirmasi & Cetak Struk'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
