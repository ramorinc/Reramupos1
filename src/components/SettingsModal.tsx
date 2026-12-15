'use client';

import React, { useState } from 'react';
import {
  X,
  Printer,
  Bluetooth,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Settings,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  connectBluetoothPrinter,
  getConnectedBluetoothPrinterName,
  isWebBluetoothSupported,
  loadPrinterSettings,
  PaperSize,
  PrintMode,
  printTestEscPos,
  savePrinterSettings,
} from '@/lib/printer';
import { PosClientState } from '@/lib/types';
import { toLocalDateKey } from '@/lib/format';

interface SettingsModalProps {
  state: PosClientState;
  isOwner?: boolean;
  onStateReplaced?: (nextState: PosClientState) => void;
  onClose: () => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function SettingsModal({
  state,
  isOwner = false,
  onStateReplaced,
  onClose,
  onNotify,
}: SettingsModalProps) {
  const initial = loadPrinterSettings();
  const [printMode, setPrintMode] = useState<PrintMode>(initial.printMode);
  const [paperSize, setPaperSize] = useState<PaperSize>(initial.paperSize);
  const [connectedName, setConnectedName] = useState<string>(
    getConnectedBluetoothPrinterName() || initial.bluetoothDeviceName
  );
  const [isConnectedLive, setIsConnectedLive] = useState<boolean>(
    Boolean(getConnectedBluetoothPrinterName())
  );
  const [connecting, setConnecting] = useState(false);
  const [testing, setTesting] = useState(false);
  const [confirmResetMode, setConfirmResetMode] = useState<'transactions_only' | 'full_reset' | null>(null);
  const [resetting, setResetting] = useState(false);

  const handleExecuteReset = async (mode: 'transactions_only' | 'full_reset') => {
    setResetting(true);
    try {
      const res = await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mereset data POS.');
      }
      onStateReplaced?.(data);
      setConfirmResetMode(null);
      onNotify(
        'success',
        mode === 'transactions_only'
          ? 'Semua transaksi, open bill, pengeluaran, dan shift berhasil direset.'
          : 'Data POS berhasil direset & 37 menu Reramu dimuat ulang.'
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mereset data POS.');
    } finally {
      setResetting(false);
    }
  };

  const handleSavePrinterConfig = (nextMode: PrintMode, nextPaper: PaperSize) => {
    setPrintMode(nextMode);
    setPaperSize(nextPaper);
    savePrinterSettings({
      printMode: nextMode,
      paperSize: nextPaper,
      bluetoothDeviceName: connectedName,
    });
    onNotify('success', 'Pengaturan printer disimpan.');
  };

  const handleConnectBluetooth = async () => {
    setConnecting(true);
    try {
      const name = await connectBluetoothPrinter();
      setConnectedName(name);
      setIsConnectedLive(true);
      setPrintMode('bluetooth');
      onNotify('success', `Printer "${name}" berhasil terhubung.`);
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'Gagal menghubungkan printer Bluetooth.'
      );
    } finally {
      setConnecting(false);
    }
  };

  const handleTestPrint = async () => {
    if (printMode === 'browser') {
      window.print();
      return;
    }
    setTesting(true);
    try {
      await printTestEscPos(paperSize);
      onNotify('success', 'Tes cetak berhasil dikirim ke printer Bluetooth.');
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'Gagal mengirim tes cetak Bluetooth.'
      );
    } finally {
      setTesting(false);
    }
  };

  const handleDownloadBackupJson = () => {
    const today = toLocalDateKey(new Date());
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'Reramu Coffee House POS',
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reramu-pos-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('success', `Backup JSON (${today}) berhasil diunduh.`);
  };

  const handleExportTransactionsCsv = () => {
    const today = toLocalDateKey(new Date());
    const headers = [
      'Invoice',
      'Waktu',
      'Kasir',
      'Tipe',
      'Meja',
      'Pembayaran',
      'Subtotal',
      'Diskon',
      'Grand Total',
      'Status',
    ];
    const escapeCsv = (v: string | number) => {
      const s = String(v ?? '');
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = state.transactions.map((t) =>
      [
        t.invoiceNumber,
        t.createdAt,
        t.cashierName,
        t.orderType,
        t.tableNumber || '-',
        t.paymentMethod,
        t.subtotal,
        t.discountAmount,
        t.grandTotal,
        t.status,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reramu-transaksi-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('success', `Export CSV transaksi (${today}) berhasil diunduh.`);
  };

  const btSupported = isWebBluetoothSupported();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#601923] text-white">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-[#EFEBDA]" />
            <div>
              <h2 className="text-sm font-extrabold">Pengaturan Kasir & Backup</h2>
              <p className="text-[11px] text-[#EFEBDA]/80">
                Konfigurasi printer struk thermal dan cadangan data toko
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#EFEBDA] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Printer Configuration */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Printer className="w-4 h-4 text-[#601923]" />
              <h3 className="text-sm font-extrabold text-[#3D190B]">Pemilihan Printer Struk</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSavePrinterConfig('browser', paperSize)}
                className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                  printMode === 'browser'
                    ? 'bg-[#EFEBDA] border-[#601923] ring-1 ring-[#601923]'
                    : 'bg-white border-[#E5DBBF] hover:border-[#89895D]'
                }`}
              >
                <p className="text-xs font-extrabold text-[#3D190B]">
                  Dialog Print / RawBT
                </p>
                <p className="text-[11px] text-[#6B5344] mt-1">
                  Cocok untuk semua printer USB/Bluetooth via driver OS atau RawBT Android.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSavePrinterConfig('bluetooth', paperSize)}
                className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                  printMode === 'bluetooth'
                    ? 'bg-[#EFEBDA] border-[#601923] ring-1 ring-[#601923]'
                    : 'bg-white border-[#E5DBBF] hover:border-[#89895D]'
                }`}
              >
                <p className="text-xs font-extrabold text-[#3D190B]">
                  Bluetooth Langsung (BLE)
                </p>
                <p className="text-[11px] text-[#6B5344] mt-1">
                  Cetak 1-klik langsung dari Chrome Android/Desktop ke printer BLE ESC/POS.
                </p>
              </button>
            </div>

            {/* Paper Size */}
            <div className="flex items-center justify-between bg-[#F7F4E9] border border-[#E5DBBF] rounded-xl px-4 py-3">
              <span className="text-xs font-bold text-[#3D190B]">Ukuran Kertas Default</span>
              <div className="flex gap-1.5">
                {(['58mm', '80mm'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleSavePrinterConfig(printMode, sz)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      paperSize === sz
                        ? 'bg-[#601923] text-white'
                        : 'bg-white border border-[#E5DBBF] text-[#6B5344]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Bluetooth Pair & Test */}
            <div className="rounded-xl border border-[#E5DBBF] bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Bluetooth className="w-4 h-4 text-[#601923]" />
                  <span className="font-bold text-[#3D190B]">Status Bluetooth:</span>
                  {isConnectedLive ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {connectedName}
                    </span>
                  ) : (
                    <span className="text-[#6B5344]">
                      {connectedName ? `Terakhir: ${connectedName} (Belum aktif)` : 'Belum terhubung'}
                    </span>
                  )}
                </div>
              </div>

              {!btSupported && (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-800">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Browser saat ini tidak mendukung Web Bluetooth. Gunakan Google Chrome atau mode Dialog Print / RawBT.
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={connecting || !btSupported}
                  onClick={handleConnectBluetooth}
                  className="px-3.5 py-2 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Bluetooth className="w-3.5 h-3.5" />
                  <span>{connecting ? 'Mencari Printer...' : 'Pilih & Hubungkan Printer'}</span>
                </button>

                {printMode === 'bluetooth' && (
                  <button
                    type="button"
                    disabled={testing || !isConnectedLive}
                    onClick={handleTestPrint}
                    className="px-3.5 py-2 rounded-xl border border-[#601923] text-[#601923] hover:bg-[#EFEBDA] disabled:opacity-50 text-xs font-bold transition cursor-pointer"
                  >
                    {testing ? 'Mengirim...' : 'Tes Cetak Bluetooth'}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Backup Data */}
          <section className="space-y-3 pt-2 border-t border-[#E5DBBF]">
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4 text-[#601923]" />
              <h3 className="text-sm font-extrabold text-[#3D190B]">Backup & Export Data</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-xl bg-[#F7F4E9] border border-[#E5DBBF] p-2.5">
                <p className="text-[10px] text-[#6B5344]">Menu</p>
                <p className="text-sm font-extrabold text-[#3D190B]">{state.products.length}</p>
              </div>
              <div className="rounded-xl bg-[#F7F4E9] border border-[#E5DBBF] p-2.5">
                <p className="text-[10px] text-[#6B5344]">Transaksi</p>
                <p className="text-sm font-extrabold text-[#3D190B]">{state.transactions.length}</p>
              </div>
              <div className="rounded-xl bg-[#F7F4E9] border border-[#E5DBBF] p-2.5">
                <p className="text-[10px] text-[#6B5344]">Shift</p>
                <p className="text-sm font-extrabold text-[#3D190B]">{state.shifts.length}</p>
              </div>
              <div className="rounded-xl bg-[#F7F4E9] border border-[#E5DBBF] p-2.5">
                <p className="text-[10px] text-[#6B5344]">Pengeluaran</p>
                <p className="text-sm font-extrabold text-[#3D190B]">{state.expenses.length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadBackupJson}
                className="py-2.5 px-4 rounded-xl bg-[#89895D] hover:bg-[#6B6B46] text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Backup Lengkap (.JSON)</span>
              </button>

              <button
                type="button"
                onClick={handleExportTransactionsCsv}
                className="py-2.5 px-4 rounded-xl border border-[#601923] bg-white hover:bg-[#EFEBDA] text-[#601923] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Transaksi (.CSV)</span>
              </button>
            </div>
          </section>
          {/* Reset Data POS (Owner Only) */}
          {isOwner && (
            <section className="space-y-3 pt-2 border-t border-[#E5DBBF]">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-rose-700" />
                <h3 className="text-sm font-extrabold text-[#3D190B]">Reset Data POS (Owner)</h3>
              </div>
              <p className="text-[11px] text-[#6B5344]">
                Gunakan untuk membersihkan data transaksi uji coba sebelum mulai operasional atau memuat ulang seluruh 37 menu standar Reramu.
              </p>

              {confirmResetMode ? (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 space-y-2.5">
                  <p className="text-xs font-bold text-rose-900">
                    {confirmResetMode === 'transactions_only'
                      ? 'Konfirmasi: Hapus SEMUA transaksi, open bill, pengeluaran, dan shift? (Menu & bahan baku tetap aman)'
                      : 'Konfirmasi: Hapus semua transaksi DAN ganti seluruh menu & bahan baku ke 37 menu standar Reramu?'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={resetting}
                      onClick={() => handleExecuteReset(confirmResetMode)}
                      className="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{resetting ? 'Memproses...' : 'Ya, Hapus Sekarang'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={resetting}
                      onClick={() => setConfirmResetMode(null)}
                      className="px-3.5 py-2 rounded-xl border border-[#E5DBBF] bg-white hover:bg-[#F7F4E9] text-[#3D190B] text-xs font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmResetMode('transactions_only')}
                    className="py-2.5 px-4 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Reset Semua Transaksi</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmResetMode('full_reset')}
                    className="py-2.5 px-4 rounded-xl border border-[#601923]/40 bg-[#F7F4E9] hover:bg-[#EFEBDA] text-[#601923] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset & Muat 37 Menu</span>
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
