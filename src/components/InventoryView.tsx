'use client';

import React, { useMemo, useState } from 'react';
import {
  Beaker,
  Coffee,
  Plus,
  Trash2,
  PackagePlus,
  AlertTriangle,
  Sliders,
  CupSoda,
  X,
} from 'lucide-react';
import { formatDateTimeID, toLocalDateKey } from '@/lib/format';
import {
  MaterialLog,
  MaterialLogType,
  MaterialUnit,
  Product,
  RawMaterial,
} from '@/lib/types';

interface InventoryViewProps {
  products: Product[];
  rawMaterials: RawMaterial[];
  materialLogs: MaterialLog[];
  isOwner: boolean;
  defaultCashierName: string;
  onSaveMaterial: (payload: {
    id?: string;
    name: string;
    unit: MaterialUnit;
    stock: number;
    minStock: number;
    yieldNote?: string;
  }) => Promise<void>;
  onDeleteMaterial: (id: string) => Promise<void>;
  onLogUsage: (payload: {
    materialId: string;
    type: MaterialLogType;
    amount: number;
    doseGram?: number;
    yieldOutput?: number;
    brewSeconds?: number;
    cashierName: string;
    notes?: string;
  }) => Promise<void>;
  onLogMenuUsage: (payload: {
    productId: string;
    quantity: number;
    type: 'KALIBRASI' | 'KONSUM_BARISTA';
    cashierName: string;
    notes?: string;
  }) => Promise<void>;
}

export function InventoryView({
  products,
  rawMaterials,
  materialLogs,
  isOwner,
  defaultCashierName,
  onSaveMaterial,
  onDeleteMaterial,
  onLogUsage,
  onLogMenuUsage,
}: InventoryViewProps) {
  const [logType, setLogType] = useState<MaterialLogType>('KALIBRASI');
  const [usageMode, setUsageMode] = useState<'menu' | 'material'>('menu');

  const drinkMenus = useMemo(
    () => products.filter((p) => p.category === 'Coffee' || p.category === 'Non-Coffee'),
    [products]
  );

  const [selectedProductId, setSelectedProductId] = useState<string>(
    drinkMenus[0]?.id ?? products[0]?.id ?? ''
  );
  const [menuQty, setMenuQty] = useState('1');

  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    rawMaterials[0]?.id ?? ''
  );

  // Kalibrasi fields (18g -> 36ml default)
  const [doseGram, setDoseGram] = useState('18');
  const [yieldOutput, setYieldOutput] = useState('36');
  const [shotCount, setShotCount] = useState('1');
  const [brewSeconds, setBrewSeconds] = useState('28');

  // General amount for Konsum / Waste / Restock
  const [amountInput, setAmountInput] = useState('18');
  const [baristaName, setBaristaName] = useState(defaultCashierName);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Add/Edit Material modal (Owner)
  const [showMatModal, setShowMatModal] = useState(false);
  const [editMat, setEditMat] = useState<RawMaterial | null>(null);
  const [matName, setMatName] = useState('');
  const [matUnit, setMatUnit] = useState<MaterialUnit>('gram');
  const [matStock, setMatStock] = useState('1000');
  const [matMinStock, setMatMinStock] = useState('200');
  const [matYieldNote, setMatYieldNote] = useState('');

  const activeMaterial =
    rawMaterials.find((m) => m.id === selectedMaterialId) ?? rawMaterials[0] ?? null;
  const activeDrink =
    drinkMenus.find((p) => p.id === selectedProductId) ?? drinkMenus[0] ?? null;

  const doseNum = Math.max(0, Number(doseGram) || 0);
  const yieldNum = Math.max(0, Number(yieldOutput) || 0);
  const shotsNum = Math.max(1, Number(shotCount) || 1);
  const ratioText = doseNum > 0 ? `1 : ${(yieldNum / doseNum).toFixed(1)}` : '-';
  const totalCalibrationAmount = doseNum * shotsNum;
  const menuQtyNum = Math.max(1, Number(menuQty) || 1);

  const todayKey = toLocalDateKey(new Date());
  const todayLogs = useMemo(
    () => materialLogs.filter((l) => toLocalDateKey(l.createdAt) === todayKey),
    [materialLogs, todayKey]
  );

  const canUseMenuMode =
    (logType === 'KONSUM_BARISTA' || logType === 'KALIBRASI') && drinkMenus.length > 0;
  const effectiveMenuMode = canUseMenuMode && usageMode === 'menu';

  const openAddMaterial = (mat?: RawMaterial) => {
    if (mat) {
      setEditMat(mat);
      setMatName(mat.name);
      setMatUnit(mat.unit);
      setMatStock(String(mat.stock));
      setMatMinStock(String(mat.minStock));
      setMatYieldNote(mat.yieldNote ?? '');
    } else {
      setEditMat(null);
      setMatName('');
      setMatUnit('gram');
      setMatStock('1000');
      setMatMinStock('200');
      setMatYieldNote('18g → 36ml espresso (1:2)');
    }
    setShowMatModal(true);
  };

  const handleSaveMatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSaveMaterial({
        id: editMat?.id,
        name: matName.trim(),
        unit: matUnit,
        stock: Number(matStock) || 0,
        minStock: Number(matMinStock) || 0,
        yieldNote: matYieldNote.trim() || undefined,
      });
      setShowMatModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (effectiveMenuMode && activeDrink) {
        await onLogMenuUsage({
          productId: activeDrink.id,
          quantity: menuQtyNum,
          type: logType === 'KALIBRASI' ? 'KALIBRASI' : 'KONSUM_BARISTA',
          cashierName: baristaName.trim() || defaultCashierName,
          notes: notes.trim() || undefined,
        });
        setNotes('');
        return;
      }

      if (!activeMaterial) return;
      const amount =
        logType === 'KALIBRASI' ? totalCalibrationAmount : Math.max(0, Number(amountInput) || 0);

      await onLogUsage({
        materialId: activeMaterial.id,
        type: logType,
        amount,
        doseGram: logType === 'KALIBRASI' ? doseNum : undefined,
        yieldOutput: logType === 'KALIBRASI' ? yieldNum : undefined,
        brewSeconds: logType === 'KALIBRASI' ? Number(brewSeconds) || undefined : undefined,
        cashierName: baristaName.trim() || defaultCashierName,
        notes:
          logType === 'KALIBRASI'
            ? `${shotsNum} shot (${doseNum}g → ${yieldNum}ml, ${brewSeconds}dtk${notes ? `, ${notes}` : ''})`
            : notes.trim() || undefined,
      });
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Raw Materials Grid */}
      <div className="bg-white rounded-3xl border border-[#E5DBBF] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#601923] text-white flex items-center justify-center">
              <Beaker className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#3D190B]">
                Stok Bahan Baku &amp; Rasio Seduh
              </h2>
              <p className="text-xs text-[#6B5344]">
                Otomatis terpotong saat transaksi, kalibrasi, maupun konsumsi barista.
              </p>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={() => openAddMaterial()}
              className="px-4 py-2 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Bahan Baku
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {rawMaterials.map((m) => {
            const isLow = m.stock <= m.minStock;
            return (
              <div
                key={m.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-2 transition ${
                  isLow
                    ? 'bg-amber-50/70 border-amber-300'
                    : 'bg-[#F7F4E9] border-[#E5DBBF]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#3D190B]">{m.name}</h3>
                    {m.yieldNote && (
                      <p className="text-[11px] font-semibold text-[#89895D] mt-0.5">
                        {m.yieldNote}
                      </p>
                    )}
                  </div>
                  {isLow && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold shrink-0">
                      <AlertTriangle className="w-3 h-3" />
                      Menipis
                    </span>
                  )}
                </div>

                <div className="flex items-end justify-between pt-2 border-t border-[#E5DBBF]/70">
                  <div>
                    <span className="text-[10px] text-[#6B5344] block">Stok Tersedia</span>
                    <span className="text-lg font-mono font-extrabold text-[#601923]">
                      {m.stock.toLocaleString('id-ID')} <span className="text-xs">{m.unit}</span>
                    </span>
                  </div>

                  {isOwner && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openAddMaterial(m)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#E5DBBF] text-[11px] font-bold text-[#3D190B] hover:border-[#601923] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMaterial(m.id)}
                        className="p-1.5 rounded-lg text-[#89895D] hover:text-rose-600 cursor-pointer"
                        title="Hapus bahan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {rawMaterials.length === 0 && (
            <div className="col-span-full text-center py-6 text-xs text-[#6B5344]">
              Belum ada bahan baku. {isOwner ? 'Klik "Tambah Bahan Baku" untuk memulai.' : ''}
            </div>
          )}
        </div>
      </div>

      {/* Form Kalibrasi & Barista Konsum + Riwayat Hari Ini */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DBBF] p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#601923]" />
            <h3 className="text-sm font-extrabold text-[#3D190B]">
              Catat Kalibrasi &amp; Konsum Barista
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
            {(
              [
                { id: 'KALIBRASI', label: 'Kalibrasi', Icon: Sliders },
                { id: 'KONSUM_BARISTA', label: 'Barista Konsum', Icon: CupSoda },
                { id: 'WASTE', label: 'Waste / Tumpah', Icon: AlertTriangle },
                ...(isOwner ? [{ id: 'RESTOCK', label: 'Restock (+)', Icon: PackagePlus }] : []),
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setLogType(id as MaterialLogType)}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                  logType === id
                    ? 'bg-[#601923] text-white border-[#601923]'
                    : 'bg-[#F7F4E9] text-[#543A2C] border-[#E5DBBF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {canUseMenuMode && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFEBDA] border border-[#E5DBBF]">
              <button
                type="button"
                onClick={() => setUsageMode('menu')}
                className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  usageMode === 'menu'
                    ? 'bg-[#601923] text-white shadow-xs'
                    : 'text-[#6B5344]'
                }`}
              >
                Pilih Menu Minuman
              </button>
              <button
                type="button"
                onClick={() => setUsageMode('material')}
                className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  usageMode === 'material'
                    ? 'bg-[#601923] text-white shadow-xs'
                    : 'text-[#6B5344]'
                }`}
              >
                {logType === 'KALIBRASI' ? 'Dial-In Espresso' : 'Bahan Satuan'}
              </button>
            </div>
          )}

          <form onSubmit={handleLogSubmit} className="space-y-3">
            {effectiveMenuMode && activeDrink ? (
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-8">
                    <label className="block text-xs font-bold text-[#6B5344] mb-1">
                      Menu Minuman
                    </label>
                    <select
                      value={activeDrink.id}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs font-bold text-[#3D190B]"
                    >
                      {drinkMenus.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-4">
                    <label className="block text-xs font-bold text-[#6B5344] mb-1">
                      Jumlah Cup
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={menuQty}
                      onChange={(e) => setMenuQty(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F7F4E9] border border-[#E5DBBF] p-3 space-y-1.5">
                  <p className="text-[11px] font-bold text-[#601923]">
                    Bahan yang Otomatis Terpotong ({menuQtyNum}x {activeDrink.name}):
                  </p>
                  {activeDrink.recipe.filter((r) => r.materialId && r.usageQty).length > 0 ? (
                    <ul className="space-y-1 text-[11px] text-[#3D190B]">
                      {activeDrink.recipe
                        .filter((r) => r.materialId && r.usageQty)
                        .map((r) => {
                          const mat = rawMaterials.find((m) => m.id === r.materialId);
                          return (
                            <li key={r.id} className="flex justify-between">
                              <span>{mat?.name ?? r.name}</span>
                              <span className="font-mono font-bold text-rose-700">
                                -{(r.usageQty ?? 0) * menuQtyNum} {mat?.unit ?? ''}
                              </span>
                            </li>
                          );
                        })}
                    </ul>
                  ) : (
                    <p className="text-[11px] text-amber-700">
                      Resep menu ini belum dihubungkan ke bahan baku di tab Menu &amp; HPP.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#6B5344] mb-1">Bahan Baku</label>
                  <select
                    value={activeMaterial?.id ?? ''}
                    onChange={(e) => setSelectedMaterialId(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs font-bold text-[#3D190B]"
                  >
                    {rawMaterials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (Sisa: {m.stock} {m.unit})
                      </option>
                    ))}
                  </select>
                </div>

                {logType === 'KALIBRASI' ? (
                  <div className="rounded-2xl bg-[#F7F4E9] border border-[#E5DBBF] p-3.5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#601923] flex items-center gap-1.5">
                        <Coffee className="w-3.5 h-3.5" />
                        Parameter Dial-In Espresso
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#601923] text-white text-[10px] font-bold">
                        Rasio {ratioText}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-[#6B5344] mb-1">
                          Dose Beans (gram)
                        </label>
                        <input
                          type="number"
                          min={1}
                          step="0.5"
                          value={doseGram}
                          onChange={(e) => setDoseGram(e.target.value)}
                          className="w-full rounded-xl border border-[#E5DBBF] bg-white px-3 py-1.5 text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#6B5344] mb-1">
                          Yield Hasil (ml / g)
                        </label>
                        <input
                          type="number"
                          min={1}
                          step="1"
                          value={yieldOutput}
                          onChange={(e) => setYieldOutput(e.target.value)}
                          className="w-full rounded-xl border border-[#E5DBBF] bg-white px-3 py-1.5 text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#6B5344] mb-1">
                          Jumlah Shot Uji
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={shotCount}
                          onChange={(e) => setShotCount(e.target.value)}
                          className="w-full rounded-xl border border-[#E5DBBF] bg-white px-3 py-1.5 text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#6B5344] mb-1">
                          Waktu (detik)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={brewSeconds}
                          onChange={(e) => setBrewSeconds(e.target.value)}
                          className="w-full rounded-xl border border-[#E5DBBF] bg-white px-3 py-1.5 text-xs font-mono font-bold"
                        />
                      </div>
                    </div>

                    <p className="text-[11px] font-bold text-[#601923]">
                      Total potong stok: {totalCalibrationAmount} {activeMaterial?.unit ?? 'gram'}
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-[#6B5344] mb-1">
                      Jumlah ({activeMaterial?.unit ?? 'gram'})
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-sm font-mono font-bold"
                    />
                  </div>
                )}
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">Nama Barista</label>
                <input
                  type="text"
                  required
                  value={baristaName}
                  onChange={(e) => setBaristaName(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">Catatan</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={logType === 'KALIBRASI' ? 'Misal: balanced / manis' : 'Keterangan'}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || (!effectiveMenuMode && !activeMaterial)}
              className="w-full py-3 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white text-xs font-bold transition cursor-pointer"
            >
              {submitting ? 'Menyimpan...' : 'Simpan & Potong Stok Bahan'}
            </button>
          </form>
        </div>

        {/* Today Logs */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5DBBF] overflow-hidden shadow-xs flex flex-col">
          <div className="px-5 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF]">
            <h3 className="text-sm font-extrabold text-[#3D190B]">
              Catatan Kalibrasi &amp; Konsum Hari Ini ({todayLogs.length})
            </h3>
            <p className="text-xs text-[#6B5344]">
              Pemakaian bahan baku di luar penjualan kasir pada tanggal {todayKey}.
            </p>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EFEBDA]/70 border-b border-[#E5DBBF] text-[#6B5344]">
                <tr>
                  <th className="py-2.5 px-4 font-bold">Waktu &amp; Barista</th>
                  <th className="py-2.5 px-3 font-bold">Tipe</th>
                  <th className="py-2.5 px-3 font-bold">Bahan &amp; Catatan</th>
                  <th className="py-2.5 px-4 font-bold text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DBBF]">
                {todayLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 px-4">
                      <p className="font-bold text-[#3D190B]">{l.cashierName}</p>
                      <p className="text-[10px] text-[#6B5344]">{formatDateTimeID(l.createdAt)}</p>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          l.type === 'KALIBRASI'
                            ? 'bg-[#601923] text-white'
                            : l.type === 'RESTOCK'
                              ? 'bg-emerald-100 text-emerald-800'
                              : l.type === 'WASTE'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-[#E5DBBF] text-[#3D190B]'
                        }`}
                      >
                        {l.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-bold text-[#3D190B]">{l.materialName}</p>
                      {l.notes && <p className="text-[11px] text-[#6B5344]">{l.notes}</p>}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold">
                      <span className={l.type === 'RESTOCK' ? 'text-emerald-700' : 'text-rose-700'}>
                        {l.type === 'RESTOCK' ? '+' : '-'}
                        {l.amount} {l.unit}
                      </span>
                    </td>
                  </tr>
                ))}
                {todayLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-xs text-[#6B5344]">
                      Belum ada catatan kalibrasi atau konsum barista hari ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Material Modal */}
      {showMatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-[#601923] text-white">
              <h3 className="text-sm font-extrabold">
                {editMat ? 'Edit Bahan Baku' : 'Tambah Bahan Baku Baru'}
              </h3>
              <button type="button" onClick={() => setShowMatModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveMatSubmit} className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">Nama Bahan</label>
                <input
                  type="text"
                  required
                  value={matName}
                  onChange={(e) => setMatName(e.target.value)}
                  placeholder="Contoh: Espresso Beans Arabica"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-[#6B5344] mb-1">Satuan</label>
                  <select
                    value={matUnit}
                    onChange={(e) => setMatUnit(e.target.value as MaterialUnit)}
                    className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-2.5 py-2 text-xs font-bold"
                  >
                    <option value="gram">gram</option>
                    <option value="ml">ml</option>
                    <option value="pcs">pcs</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B5344] mb-1">Stok</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={matStock}
                    onChange={(e) => setMatStock(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-2.5 py-2 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B5344] mb-1">Min. Stok</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={matMinStock}
                    onChange={(e) => setMatMinStock(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-2.5 py-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Catatan Rasio / Konversi (opsional)
                </label>
                <input
                  type="text"
                  value={matYieldNote}
                  onChange={(e) => setMatYieldNote(e.target.value)}
                  placeholder="Contoh: 18g beans → 36ml espresso (1:2)"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold cursor-pointer"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Bahan Baku'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
