'use client';

import React, { useState } from 'react';
import { ChefHat, Coffee, Printer, X } from 'lucide-react';
import { SHOP_CONFIG } from '@/lib/config';
import { formatTimeID } from '@/lib/format';
import {
  getConnectedBluetoothPrinterName,
  loadPrinterSettings,
  printKotEscPos,
} from '@/lib/printer';
import { CartItem, OrderType } from '@/lib/types';

interface KotModalProps {
  title?: string;
  orderType: OrderType;
  tableNumber: string;
  customerName: string;
  cashierName: string;
  items: CartItem[];
  onClose: () => void;
}

export function KotModal({
  title = 'Tiket Pesanan Bar & Dapur',
  orderType,
  tableNumber,
  customerName,
  cashierName,
  items,
  onClose,
}: KotModalProps) {
  const cfg = loadPrinterSettings();
  const [paperSize, setPaperSize] = useState<'58mm' | '80mm'>(cfg.paperSize);
  const [printing, setPrinting] = useState(false);
  const [error, setError] = useState('');

  const barItems = items.filter((i) => i.category === 'Coffee' || i.category === 'Non-Coffee');
  const kitchenItems = items.filter((i) => i.category === 'Snack' || i.category === 'Main Course');

  const handlePrintKot = async () => {
    setError('');
    if (cfg.printMode === 'bluetooth' && getConnectedBluetoothPrinterName()) {
      setPrinting(true);
      try {
        await printKotEscPos(
          { orderType, tableNumber, customerName, cashierName, items },
          paperSize
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal cetak KOT via Bluetooth.');
      } finally {
        setPrinting(false);
      }
      return;
    }
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#601923] text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-[#EFEBDA]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">{title}</h3>
              <p className="text-[11px] text-[#EFEBDA]/80">
                {orderType}
                {tableNumber ? ` · ${tableNumber}` : ''}
                {customerName ? ` · ${customerName}` : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-white/10 p-0.5 text-[11px] font-bold">
              {(['58mm', '80mm'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPaperSize(sz)}
                  className={`px-2 py-0.5 rounded-md cursor-pointer ${
                    paperSize === sz ? 'bg-[#EFEBDA] text-[#601923]' : 'text-[#EFEBDA]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-[#EFEBDA] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Ticket Preview */}
        <div className="flex-1 overflow-y-auto bg-[#EFEBDA] p-5 flex justify-center">
          <div
            id="thermal-receipt-print"
            className={`bg-white text-[#1E140E] font-mono text-xs p-5 shadow-md border border-[#E5DBBF] rounded-xl space-y-3 ${
              paperSize === '58mm' ? 'w-[240px]' : 'w-[320px]'
            }`}
          >
            <div className="text-center border-b-2 border-dashed border-[#3D190B] pb-2.5">
              <p className="text-[10px] font-bold tracking-widest text-[#89895D] uppercase">
                {SHOP_CONFIG.name}
              </p>
              <p className="text-sm font-extrabold uppercase mt-0.5">
                TIKET BAR / DAPUR (KOT)
              </p>
              <p className="text-[11px] font-bold mt-1">
                {orderType.toUpperCase()} {tableNumber ? `· ${tableNumber}` : ''}
              </p>
              {customerName && <p className="text-[11px]">Tamu: {customerName}</p>}
              <p className="text-[10px] text-[#6B5344]">
                {formatTimeID(new Date().toISOString())} · Kasir: {cashierName}
              </p>
            </div>

            {barItems.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase bg-[#EFEBDA] px-2 py-1 rounded">
                  <Coffee className="w-3.5 h-3.5 text-[#601923]" />
                  <span>BARISTA ({barItems.reduce((s, i) => s + i.quantity, 0)})</span>
                </div>
                {barItems.map((it) => (
                  <div key={it.cartId} className="border-b border-dotted border-[#E5DBBF] pb-1.5">
                    <div className="flex gap-2 font-bold text-sm">
                      <span>{it.quantity}x</span>
                      <span>{it.productName}</span>
                    </div>
                    {it.modifierSummary && (
                      <p className="text-[11px] text-[#543A2C] pl-6 leading-snug">
                        {it.modifierSummary}
                      </p>
                    )}
                    {it.modifiers.note && (
                      <p className="text-[11px] font-bold text-[#601923] pl-6 mt-0.5">
                        * {it.modifiers.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {kitchenItems.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase bg-[#EFEBDA] px-2 py-1 rounded">
                  <ChefHat className="w-3.5 h-3.5 text-[#601923]" />
                  <span>DAPUR / SNACK ({kitchenItems.reduce((s, i) => s + i.quantity, 0)})</span>
                </div>
                {kitchenItems.map((it) => (
                  <div key={it.cartId} className="border-b border-dotted border-[#E5DBBF] pb-1.5">
                    <div className="flex gap-2 font-bold text-sm">
                      <span>{it.quantity}x</span>
                      <span>{it.productName}</span>
                    </div>
                    {it.modifiers.note && (
                      <p className="text-[11px] font-bold text-[#601923] pl-6 mt-0.5">
                        * {it.modifiers.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        {error && (
          <div className="px-4 pt-2 bg-white text-xs font-bold text-rose-700 text-center">
            {error}
          </div>
        )}
        <div className="p-4 bg-white border-t border-[#E5DBBF] flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#E5DBBF] text-xs font-bold text-[#6B5344] hover:bg-[#EFEBDA] cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            disabled={printing || items.length === 0}
            onClick={handlePrintKot}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{printing ? 'Mencetak...' : `Cetak Tiket Bar/Dapur (${paperSize})`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
