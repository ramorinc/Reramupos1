import { SHOP_CONFIG } from './config';
import { Transaction } from './types';

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(1)}jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)}rb`;
  }
  return `${sign}Rp ${Math.round(abs)}`;
}

export function toLocalDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateShort(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function formatDateTimeID(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatTimeID(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function buildWhatsAppReceiptText(tx: Transaction): string {
  const lines: string[] = [
    `*${SHOP_CONFIG.name}*`,
    `${SHOP_CONFIG.address}`,
    ...(SHOP_CONFIG.phone ? [`Telp: ${SHOP_CONFIG.phone}`] : []),
    `--------------------------------`,
    `No. Struk : ${tx.invoiceNumber}`,
    `Tanggal   : ${formatDateTimeID(tx.createdAt)}`,
    `Kasir     : ${tx.cashierName}`,
    `Tipe      : ${tx.orderType}${tx.orderType === 'Dine-in' && tx.tableNumber ? ` (${tx.tableNumber})` : ''}`,
    `--------------------------------`,
  ];

  for (const item of tx.items) {
    lines.push(`${item.quantity}x ${item.productName} - ${formatIDR(item.lineTotal)}`);
    if (item.modifierSummary) {
      lines.push(`   _${item.modifierSummary}_`);
    }
  }

  lines.push(`--------------------------------`);
  lines.push(`Subtotal  : ${formatIDR(tx.subtotal)}`);
  if (tx.discountAmount > 0) {
    lines.push(`Diskon    : -${formatIDR(tx.discountAmount)}`);
  }
  lines.push(`*TOTAL    : ${formatIDR(tx.grandTotal)}*`);
  lines.push(`Bayar (${tx.paymentMethod}): ${formatIDR(tx.amountPaid)}`);
  if (tx.paymentMethod === 'Tunai') {
    lines.push(`Kembali   : ${formatIDR(tx.changeAmount)}`);
  }
  lines.push(`--------------------------------`);
  lines.push(`Terima kasih telah berkunjung ke ${SHOP_CONFIG.name}!`);
  if (SHOP_CONFIG.instagram) {
    lines.push(`Instagram: ${SHOP_CONFIG.instagram}`);
  }

  return lines.join('\n');
}
