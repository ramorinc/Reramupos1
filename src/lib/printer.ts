import { SHOP_CONFIG } from './config';
import { formatDateTimeID, formatIDR } from './format';
import { CartItem, OrderType, Shift, Transaction } from './types';

export type PrintMode = 'browser' | 'bluetooth';
export type PaperSize = '58mm' | '80mm';

export interface PrinterSettings {
  printMode: PrintMode;
  paperSize: PaperSize;
  bluetoothDeviceName: string;
}

const SETTINGS_KEY = 'reramu_pos_printer_settings';

export const DEFAULT_PRINTER_SETTINGS: PrinterSettings = {
  printMode: 'browser',
  paperSize: '80mm',
  bluetoothDeviceName: '',
};

export function loadPrinterSettings(): PrinterSettings {
  if (typeof window === 'undefined') return DEFAULT_PRINTER_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_PRINTER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PrinterSettings>;
    return {
      printMode: parsed.printMode === 'bluetooth' ? 'bluetooth' : 'browser',
      paperSize: parsed.paperSize === '58mm' ? '58mm' : '80mm',
      bluetoothDeviceName: typeof parsed.bluetoothDeviceName === 'string' ? parsed.bluetoothDeviceName : '',
    };
  } catch {
    return DEFAULT_PRINTER_SETTINGS;
  }
}

export function savePrinterSettings(settings: PrinterSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

// Common BLE Thermal Printer GATT Service UUIDs
const BLE_PRINTER_SERVICES = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '0000ff00-0000-1000-8000-00805f9b34fb',
  '0000ffe0-0000-1000-8000-00805f9b34fb',
];

interface BleCharacteristicLike {
  properties: { write?: boolean; writeWithoutResponse?: boolean };
  writeValue: (data: BufferSource) => Promise<void>;
  writeValueWithoutResponse?: (data: BufferSource) => Promise<void>;
}

let activeBleDeviceName = '';
let activeBleCharacteristic: BleCharacteristicLike | null = null;

export function isWebBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
}

export function getConnectedBluetoothPrinterName(): string {
  return activeBleCharacteristic ? activeBleDeviceName : '';
}

export async function connectBluetoothPrinter(): Promise<string> {
  if (!isWebBluetoothSupported()) {
    throw new Error(
      'Browser ini tidak mendukung Web Bluetooth. Gunakan Google Chrome di Android/Windows/macOS, atau pilih mode Dialog Print / RawBT.'
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bt = (navigator as any).bluetooth;
  const device = await bt.requestDevice({
    acceptAllDevices: true,
    optionalServices: BLE_PRINTER_SERVICES,
  });

  if (!device?.gatt) {
    throw new Error('Perangkat Bluetooth tidak mendukung koneksi GATT.');
  }

  const server = await device.gatt.connect();
  const services = await server.getPrimaryServices();

  let writableChar: BleCharacteristicLike | null = null;
  for (const service of services) {
    try {
      const chars = await service.getCharacteristics();
      for (const ch of chars) {
        if (ch.properties?.write || ch.properties?.writeWithoutResponse) {
          writableChar = ch;
          break;
        }
      }
      if (writableChar) break;
    } catch {
      // Skip inaccessible service
    }
  }

  if (!writableChar) {
    throw new Error(
      'Printer terhubung, tetapi tidak ditemukan channel tulis BLE. Jika printer Anda Bluetooth Classic (SPP), gunakan mode Dialog Print / RawBT.'
    );
  }

  activeBleCharacteristic = writableChar;
  activeBleDeviceName = device.name || 'Printer Bluetooth';

  const current = loadPrinterSettings();
  savePrinterSettings({
    ...current,
    printMode: 'bluetooth',
    bluetoothDeviceName: activeBleDeviceName,
  });

  return activeBleDeviceName;
}

function padRow(left: string, right: string, width: number): string {
  const maxLeft = Math.max(1, width - right.length - 1);
  const l = left.length > maxLeft ? left.slice(0, maxLeft) : left;
  const spaces = Math.max(1, width - l.length - right.length);
  return l + ' '.repeat(spaces) + right;
}

function buildEscPosBytes(lines: string[]): Uint8Array {
  const encoder = new TextEncoder();
  const init = new Uint8Array([0x1b, 0x40]); // ESC @ initialize
  const body = encoder.encode(lines.join('\n') + '\n\n\n\n');
  const cut = new Uint8Array([0x1d, 0x56, 0x42, 0x00]); // GS V B 0 partial cut
  const out = new Uint8Array(init.length + body.length + cut.length);
  out.set(init, 0);
  out.set(body, init.length);
  out.set(cut, init.length + body.length);
  return out;
}

async function sendBytesToPrinter(bytes: Uint8Array): Promise<void> {
  if (!activeBleCharacteristic) {
    throw new Error('Printer Bluetooth belum terhubung. Hubungkan dulu lewat menu Pengaturan.');
  }
  const chunkSize = 100;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.slice(i, i + chunkSize);
    if (
      activeBleCharacteristic.properties.writeWithoutResponse &&
      activeBleCharacteristic.writeValueWithoutResponse
    ) {
      await activeBleCharacteristic.writeValueWithoutResponse(chunk);
    } else {
      await activeBleCharacteristic.writeValue(chunk);
    }
  }
}

export async function printEscPosReceipt(tx: Transaction, paperSize: PaperSize): Promise<void> {
  const width = paperSize === '58mm' ? 32 : 42;
  const sep = '-'.repeat(width);
  const lines: string[] = [
    SHOP_CONFIG.name.toUpperCase(),
    SHOP_CONFIG.address,
    `Telp: ${SHOP_CONFIG.phone}`,
    sep,
    padRow('No:', tx.invoiceNumber, width),
    padRow('Waktu:', formatDateTimeID(tx.createdAt), width),
    padRow('Kasir:', tx.cashierName, width),
    padRow('Tipe:', tx.tableNumber ? `${tx.orderType} (${tx.tableNumber})` : tx.orderType, width),
    sep,
  ];

  for (const item of tx.items) {
    lines.push(item.productName);
    lines.push(padRow(`${item.quantity} x ${formatIDR(item.unitPrice)}`, formatIDR(item.lineTotal), width));
    if (item.modifierSummary) {
      lines.push(`  ${item.modifierSummary}`);
    }
  }

  lines.push(sep);
  lines.push(padRow('Subtotal', formatIDR(tx.subtotal), width));
  if (tx.discountAmount > 0) {
    lines.push(padRow('Diskon', `-${formatIDR(tx.discountAmount)}`, width));
  }
  lines.push(padRow('TOTAL', formatIDR(tx.grandTotal), width));
  lines.push(padRow(`Bayar (${tx.paymentMethod})`, formatIDR(tx.amountPaid), width));
  if (tx.paymentMethod === 'Tunai') {
    lines.push(padRow('Kembali', formatIDR(tx.changeAmount), width));
  }
  lines.push(sep);
  lines.push('Terima kasih telah berkunjung!');

  await sendBytesToPrinter(buildEscPosBytes(lines));
}

export async function printTestEscPos(paperSize: PaperSize): Promise<void> {
  const width = paperSize === '58mm' ? 32 : 42;
  const sep = '-'.repeat(width);
  const lines = [
    SHOP_CONFIG.name.toUpperCase(),
    'TES CETAK PRINTER BLUETOOTH',
    sep,
    padRow('Kertas:', paperSize, width),
    padRow('Status:', 'TERHUBUNG', width),
    sep,
    'Printer siap digunakan!',
  ];
  await sendBytesToPrinter(buildEscPosBytes(lines));
}

export async function printShiftEscPos(
  shift: Shift,
  stats: { txCount: number; cashSales: number; nonCashSales: number },
  paperSize: PaperSize
): Promise<void> {
  const width = paperSize === '58mm' ? 32 : 42;
  const sep = '-'.repeat(width);
  const lines: string[] = [
    SHOP_CONFIG.name.toUpperCase(),
    'REKAP SHIFT KASIR (Z-REPORT)',
    sep,
    padRow('Kasir:', shift.cashierName, width),
    padRow('Buka:', formatDateTimeID(shift.openedAt), width),
    padRow('Status:', shift.status, width),
    sep,
    padRow('Order Sukses:', String(stats.txCount), width),
    padRow('Modal Awal:', formatIDR(shift.openingCash), width),
    padRow('Penjualan Tunai:', formatIDR(stats.cashSales), width),
    padRow('QRIS & Kartu:', formatIDR(stats.nonCashSales), width),
    padRow('Total Omset:', formatIDR(stats.cashSales + stats.nonCashSales), width),
    sep,
    padRow('Ekspektasi Laci:', formatIDR(shift.expectedCash), width),
  ];
  if (shift.actualCash !== undefined) {
    lines.push(padRow('Kas Fisik:', formatIDR(shift.actualCash), width));
    lines.push(padRow('Selisih:', formatIDR(shift.cashVariance ?? 0), width));
  }
  lines.push(sep);
  lines.push('Dicetak: ' + formatDateTimeID(new Date().toISOString()));

  await sendBytesToPrinter(buildEscPosBytes(lines));
}

export async function printKotEscPos(
  kot: {
    orderType: OrderType;
    tableNumber: string;
    customerName: string;
    cashierName: string;
    items: CartItem[];
  },
  paperSize: PaperSize
): Promise<void> {
  const width = paperSize === '58mm' ? 32 : 42;
  const sep = '-'.repeat(width);
  const lines: string[] = [
    SHOP_CONFIG.name.toUpperCase(),
    'TIKET BAR / DAPUR (KOT)',
    sep,
    padRow('Tipe:', kot.tableNumber ? `${kot.orderType} (${kot.tableNumber})` : kot.orderType, width),
    padRow('Kasir:', kot.cashierName, width),
    padRow('Waktu:', formatDateTimeID(new Date().toISOString()), width),
  ];
  if (kot.customerName) {
    lines.push(padRow('Tamu:', kot.customerName, width));
  }
  lines.push(sep);

  for (const item of kot.items) {
    lines.push(`${item.quantity}x ${item.productName}`);
    if (item.modifierSummary) {
      lines.push(`   ${item.modifierSummary}`);
    }
    if (item.modifiers.note) {
      lines.push(`   * CATATAN: ${item.modifiers.note}`);
    }
  }
  lines.push(sep);

  await sendBytesToPrinter(buildEscPosBytes(lines));
}
