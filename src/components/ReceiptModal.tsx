'use client';

import React, { useState } from 'react';
import { Printer, MessageCircle, X } from 'lucide-react';
import { SHOP_CONFIG } from '@/lib/config';
import { buildWhatsAppReceiptText, formatDateTimeID, formatIDR, formatTimeID } from '@/lib/format';
import { Transaction } from '@/lib/types';
import {
  getConnectedBluetoothPrinterName,
  loadPrinterSettings,
  printEscPosReceipt,
  printKotEscPos,
} from '@/lib/printer';

interface ReceiptModalProps {
  transaction: Transaction;
  onClose: () => void;
}

export function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  const printerCfg = loadPrinterSettings();
  const [paperSize, setPaperSize] = useState<'58mm' | '80mm'>(printerCfg.paperSize);
  const [printingBt, setPrintingBt] = useState(false);
  const [btError, setBtError] = useState('');

  const barItems = transaction.items.filter(
    (i) => i.category === 'Coffee' || i.category === 'Non-Coffee'
  );
  const kitchenItems = transaction.items.filter(
    (i) => i.category === 'Snack' || i.category === 'Main Course'
  );

  const handlePrint = async () => {
    setBtError('');
    if (printerCfg.printMode === 'bluetooth' && getConnectedBluetoothPrinterName()) {
      setPrintingBt(true);
      try {
        await printEscPosReceipt(transaction, paperSize);
        await printKotEscPos(
          {
            invoiceNumber: transaction.invoiceNumber,
            orderType: transaction.orderType,
            tableNumber: transaction.tableNumber,
            cashierName: transaction.cashierName,
            items: transaction.items,
          },
          paperSize
        );
        return;
      } catch (err) {
        setBtError(
          err instanceof Error
            ? err.message
            : 'Gagal cetak Bluetooth, silakan cek koneksi di Pengaturan.'
        );
        return;
      } finally {
        setPrintingBt(false);
      }
    }
    window.print();
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(buildWhatsAppReceiptText(transaction));
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Controls */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#EFEBDA] border-b border-[#E5DBBF]">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-[#3D190B]">Pratinjau Struk &amp; KOT</span>
            <div className="flex rounded-lg bg-[#E5DBBF]/60 p-0.5 text-xs font-semibold">
              {(['58mm', '80mm'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPaperSize(sz)}
                  className={`px-2.5 py-1 rounded-md transition ${
                    paperSize === sz
                      ? 'bg-[#601923] text-white'
                      : 'text-[#6B5344] hover:text-[#3D190B]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B5344] hover:bg-[#E5DBBF]/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Thermal Receipt + Captain Order / KOT Preview */}
        <div className="flex-1 overflow-y-auto bg-[#F3ECE4] p-6 flex justify-center">
          <div
            id="thermal-receipt-print"
            className={`bg-white text-[#1E140E] font-mono text-xs p-5 shadow-md border border-[#E6DACD] transition-all h-fit ${
              paperSize === '58mm' ? 'w-[240px]' : 'w-[320px]'
            }`}
          >
            {/* 1. STRUK PELANGGAN */}
            <div className="text-center space-y-1 pb-3 border-b border-dashed border-[#9C9678]">
              <div className="flex justify-center">
                <img
                  src="/reramu-logo.png"
                  alt={SHOP_CONFIG.name}
                  className="w-11 h-11 object-contain"
                />
              </div>
              <p className="font-bold text-sm uppercase tracking-wide">{SHOP_CONFIG.name}</p>
              <p className="text-[10px] text-[#5E4A3E] leading-tight">{SHOP_CONFIG.address}</p>
              {SHOP_CONFIG.phone && (
                <p className="text-[10px] text-[#5E4A3E]">Telp: {SHOP_CONFIG.phone}</p>
              )}
            </div>

            <div className="py-2.5 space-y-0.5 text-[11px] border-b border-dashed border-[#9C9678]">
              <div className="flex justify-between">
                <span>No:</span>
                <span className="font-semibold">{transaction.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Waktu:</span>
                <span>{formatDateTimeID(transaction.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir:</span>
                <span>{transaction.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span>Pesanan:</span>
                <span>
                  {transaction.orderType}
                  {transaction.orderType === 'Dine-in' && transaction.tableNumber
                    ? ` (${transaction.tableNumber})`
                    : ''}
                </span>
              </div>
            </div>

            <div className="py-2.5 space-y-2 border-b border-dashed border-[#9C9678]">
              {transaction.items.map((item) => (
                <div key={item.id}>
                  <div className="flex justify-between gap-2 font-semibold">
                    <span>
                      {item.quantity}x {item.productName}
                    </span>
                    <span className="shrink-0">{formatIDR(item.lineTotal)}</span>
                  </div>
                  {item.modifierSummary && (
                    <p className="text-[10px] text-[#6B574B] pl-3">{item.modifierSummary}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="py-2.5 space-y-1 text-[11px] border-b border-dashed border-[#9C9678]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatIDR(transaction.subtotal)}</span>
              </div>
              {transaction.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Diskon {transaction.discountCode ? `(${transaction.discountCode})` : ''}</span>
                  <span>-{formatIDR(transaction.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold pt-1 border-t border-dotted border-[#D5C7BA]">
                <span>TOTAL</span>
                <span>{formatIDR(transaction.grandTotal)}</span>
              </div>
            </div>

            <div className="py-2.5 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Bayar ({transaction.paymentMethod})</span>
                <span>{formatIDR(transaction.amountPaid)}</span>
              </div>
              {transaction.paymentMethod === 'Tunai' && (
                <div className="flex justify-between font-semibold">
                  <span>Kembali</span>
                  <span>{formatIDR(transaction.changeAmount)}</span>
                </div>
              )}
              {transaction.status === 'REFUNDED' && (
                <div className="mt-2 py-1 text-center font-bold bg-rose-100 text-rose-800 rounded">
                  *** VOID / REFUNDED ***
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-dashed border-[#9C9678] text-center text-[10px] text-[#5E4A3E] space-y-0.5">
              <p className="font-semibold">Terima kasih atas kunjungan Anda!</p>
              <p>Instagram: {SHOP_CONFIG.instagram}</p>
            </div>

            {/* 2. CAPTAIN ORDER / KOT (OTOMATIS TERCETAK BERSAMA STRUK) */}
            <div className="mt-5 pt-4 border-t-2 border-dashed border-[#3D190B] print:mt-0 print:pt-2 print:border-t-0 print:break-before-page">
              <div className="text-center border-b border-dashed border-[#3D190B] pb-2 space-y-0.5">
                <p className="text-[10px] font-bold tracking-widest uppercase text-[#5E4A3E]">
                  {SHOP_CONFIG.name}
                </p>
                <p className="text-xs font-extrabold uppercase">CAPTAIN ORDER / KOT</p>
                <p className="text-[11px] font-bold">
                  {transaction.orderType.toUpperCase()}
                  {transaction.tableNumber ? ` · ${transaction.tableNumber}` : ''}
                </p>
                <p className="text-[10px] text-[#5E4A3E]">
                  {transaction.invoiceNumber} · {formatTimeID(transaction.createdAt)} ·{' '}
                  {transaction.cashierName}
                </p>
              </div>

              {barItems.length > 0 && (
                <div className="pt-2.5 space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase bg-[#EFEBDA] px-1.5 py-0.5 rounded">
                    BARISTA ({barItems.reduce((s, i) => s + i.quantity, 0)})
                  </p>
                  {barItems.map((it) => (
                    <div key={`kot-${it.id}`} className="border-b border-dotted border-[#D5C7BA] pb-1">
                      <p className="font-bold text-xs">
                        {it.quantity}x {it.productName}
                      </p>
                      {it.modifierSummary && (
                        <p className="text-[10px] text-[#543A2C] pl-4">{it.modifierSummary}</p>
                      )}
                      {it.modifiers?.note && (
                        <p className="text-[10px] font-bold text-[#601923] pl-4">
                          * {it.modifiers.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {kitchenItems.length > 0 && (
                <div className="pt-2.5 space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase bg-[#EFEBDA] px-1.5 py-0.5 rounded">
                    DAPUR / SNACK ({kitchenItems.reduce((s, i) => s + i.quantity, 0)})
                  </p>
                  {kitchenItems.map((it) => (
                    <div key={`kot-${it.id}`} className="border-b border-dotted border-[#D5C7BA] pb-1">
                      <p className="font-bold text-xs">
                        {it.quantity}x {it.productName}
                      </p>
                      {it.modifiers?.note && (
                        <p className="text-[10px] font-bold text-[#601923] pl-4">
                          * {it.modifiers.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Footer */}
        {btError && (
          <div className="px-4 pt-2 bg-white text-xs font-bold text-rose-700 text-center">
            {btError}
          </div>
        )}
        <div className="p-4 bg-white border-t border-[#E5DBBF] grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={printingBt}
            onClick={handlePrint}
            className="py-2.5 px-4 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            {printingBt
              ? 'Mencetak...'
              : printerCfg.printMode === 'bluetooth' && getConnectedBluetoothPrinterName()
                ? `Cetak Struk + KOT (${paperSize})`
                : `Cetak Struk + KOT (${paperSize})`}
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="py-2.5 px-4 rounded-xl bg-[#1F7A54] hover:bg-[#175E40] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            Kirim via WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
