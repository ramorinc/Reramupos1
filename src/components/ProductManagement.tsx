'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  PackagePlus,
  Search,
  Upload,
  X,
  FlaskConical,
} from 'lucide-react';
import { formatIDR } from '@/lib/format';
import { Product, ProductCategory, RawMaterial, RecipeIngredient } from '@/lib/types';
import { MenuArtwork } from './MenuArtwork';

interface ProductManagementProps {
  products: Product[];
  rawMaterials?: RawMaterial[];
  isOwner?: boolean;
  onSaveProduct: (product: Partial<Product>, isEdit: boolean) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateStock?: (id: string, stock: number) => Promise<void>;
}

const CATEGORIES: ProductCategory[] = ['Coffee', 'Non-Coffee', 'Snack', 'Main Course'];

export function ProductManagement({
  products,
  rawMaterials = [],
  isOwner = true,
  onSaveProduct,
  onDeleteProduct,
  onUpdateStock,
}: ProductManagementProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'Semua' | ProductCategory>('Semua');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= p.minStock),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = catFilter === 'Semua' || p.category === catFilter;
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, catFilter, search]);

  const handleQuickRestock = async (product: Product, addQty: number) => {
    await onSaveProduct(
      {
        id: product.id,
        stock: product.stock + addQty,
        isAvailable: true,
      },
      true
    );
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-8">
      {/* Low Stock Alert Banner */}
      {lowStockProducts.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              Peringatan Stok Menipis ({lowStockProducts.length} Menu perlu segera di-restock)
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2 bg-white border border-amber-200 rounded-xl px-3 py-1.5 text-xs"
              >
                <span className="font-bold text-[#3D190B]">{p.name}</span>
                <span
                  className={`px-1.5 py-0.5 rounded font-mono font-bold ${
                    p.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  Stok: {p.stock} (min {p.minStock})
                </span>
                <button
                  type="button"
                  onClick={() => handleQuickRestock(p, 15)}
                  className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#601923] text-white font-semibold hover:bg-[#3D190B] transition cursor-pointer"
                >
                  <PackagePlus className="w-3 h-3" />
                  +15
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Header & Controls */}
      <div className="bg-white rounded-2xl border border-[#E5DBBF] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-[#3D190B]">
            {isOwner ? 'Manajemen Menu, Resep (HPP) & Stok' : 'Stok Menu Outlet'}
          </h2>
          <p className="text-xs text-[#6B5344]">
            {isOwner
              ? 'Atur harga jual, rincian bahan baku untuk kalkulasi HPP otomatis, serta pantau margin laba kotor.'
              : 'Pantau dan perbarui stok porsi menu yang tersedia di kasir.'}
          </p>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setShowModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Menu Baru
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-[#89895D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama menu atau SKU..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5DBBF] bg-white text-sm text-[#3D190B] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {(['Semua', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                catFilter === cat
                  ? 'bg-[#601923] text-white border-[#601923]'
                  : 'bg-white text-[#6B5344] border-[#E5DBBF] hover:border-[#89895D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#E5DBBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEBDA] border-b border-[#E5DBBF] text-[#6B5344] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-bold">Menu</th>
                <th className="py-3.5 px-3 font-bold">Kategori</th>
                <th className="py-3.5 px-3 font-bold text-right">Harga Jual</th>
                {isOwner && <th className="py-3.5 px-3 font-bold text-right">Modal HPP</th>}
                {isOwner && <th className="py-3.5 px-3 font-bold text-right">Margin Kotor</th>}
                <th className="py-3.5 px-3 font-bold text-center">Stok</th>
                <th className="py-3.5 px-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DBBF]">
              {filtered.map((p) => {
                const grossProfit = p.price - p.hpp;
                const marginPct = p.price > 0 ? (grossProfit / p.price) * 100 : 0;
                const isLow = p.stock <= p.minStock;
                return (
                  <tr key={p.id} className="hover:bg-[#EFEBDA]/70 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-lg overflow-hidden border border-[#E5DBBF] shrink-0">
                          <MenuArtwork
                            imageUrl={p.imageUrl}
                            artworkKey={p.artworkKey}
                            category={p.category}
                            name={p.name}
                          />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-[#3D190B]">{p.name}</p>
                          <p className="text-[11px] text-[#89895D] font-mono">
                            {p.sku} · {p.recipe.length} bahan resep
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-full bg-[#EFEBDA] border border-[#E5DBBF] font-semibold text-[#543A2C]">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-[#3D190B]">
                      {formatIDR(p.price)}
                    </td>
                    {isOwner && (
                      <td className="py-3 px-3 text-right font-mono text-[#6B5344]">
                        {formatIDR(p.hpp)}
                      </td>
                    )}
                    {isOwner && (
                      <td className="py-3 px-3 text-right">
                        <span className="font-mono font-bold text-emerald-700">
                          {formatIDR(grossProfit)}
                        </span>
                        <span className="block text-[10px] font-semibold text-[#6B5344]">
                          {marginPct.toFixed(1)}%
                        </span>
                      </td>
                    )}
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-mono font-bold ${
                          p.stock === 0
                            ? 'bg-rose-100 text-rose-700'
                            : isLow
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {p.stock} pcs
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!isOwner && onUpdateStock ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateStock(p.id, Math.max(0, p.stock - 1))}
                            className="w-7 h-7 rounded-lg border border-[#E5DBBF] bg-white hover:bg-[#EFEBDA] font-bold text-[#601923] cursor-pointer"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateStock(p.id, p.stock + 5)}
                            className="px-2.5 py-1 rounded-lg bg-[#601923] text-white text-[11px] font-bold hover:bg-[#3D190B] cursor-pointer"
                          >
                            +5
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(p);
                            setShowModal(true);
                          }}
                          className="p-2 rounded-lg border border-[#E5DBBF] bg-white hover:bg-[#EFEBDA] text-[#601923] transition cursor-pointer"
                          title="Edit Menu & Resep HPP"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.id)}
                          className="p-2 rounded-lg border border-[#E5DBBF] bg-white hover:bg-rose-50 text-rose-700 transition cursor-pointer"
                          title="Hapus Menu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product + Recipe Modal */}
      {showModal && (
        <ProductFormModal
          initial={editingProduct}
          rawMaterials={rawMaterials}
          onClose={() => setShowModal(false)}
          onSubmit={async (payload) => {
            await onSaveProduct(payload, Boolean(editingProduct));
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}

function ProductFormModal({
  initial,
  rawMaterials,
  onClose,
  onSubmit,
}: {
  initial: Product | null;
  rawMaterials: RawMaterial[];
  onClose: () => void;
  onSubmit: (payload: Partial<Product>) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [sku, setSku] = useState(initial?.sku ?? '');
  const [category, setCategory] = useState<ProductCategory>(initial?.category ?? 'Coffee');
  const [price, setPrice] = useState<string>(String(initial?.price ?? 28000));
  const [stock, setStock] = useState<string>(String(initial?.stock ?? 30));
  const [minStock, setMinStock] = useState<string>(String(initial?.minStock ?? 10));
  const [imageUrl, setImageUrl] = useState<string>(initial?.imageUrl ?? '');
  const [supportsDrinkModifiers, setSupportsDrinkModifiers] = useState<boolean>(
    initial?.supportsDrinkModifiers ?? true
  );
  const [recipe, setRecipe] = useState<RecipeIngredient[]>(
    initial?.recipe?.length
      ? initial.recipe
      : [
          { id: 'r-1', name: 'Bahan Utama (Kopi/Teh/Adonan)', qty: '1 porsi', cost: 5000 },
          { id: 'r-2', name: 'Susu / Pelengkap', qty: '150 ml', cost: 3000 },
          { id: 'r-3', name: 'Cup + Lid + Sedotan / Kemasan', qty: '1 set', cost: 1000 },
        ]
  );
  const [saving, setSaving] = useState(false);

  const totalHpp = recipe.reduce((s, r) => s + (Number(r.cost) || 0), 0);
  const numericPrice = Number(price) || 0;
  const grossProfit = numericPrice - totalHpp;
  const marginPct = numericPrice > 0 ? (grossProfit / numericPrice) * 100 : 0;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new window.Image();
      img.onload = () => {
        const maxSide = 360;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          setImageUrl(canvas.toDataURL('image/jpeg', 0.72));
        } else {
          setImageUrl(reader.result as string);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const addIngredient = () => {
    setRecipe((prev) => [
      ...prev,
      { id: `ing-${Date.now()}`, name: '', qty: '1 pcs', cost: 0 },
    ]);
  };

  const updateIngredient = (
    id: string,
    field: keyof RecipeIngredient,
    value: string | number
  ) => {
    setRecipe((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const removeIngredient = (id: string) => {
    setRecipe((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        id: initial?.id,
        sku: sku.trim() || undefined,
        name: name.trim(),
        category,
        price: numericPrice,
        hpp: totalHpp,
        recipe: recipe.filter((r) => r.name.trim()),
        stock: Number(stock) || 0,
        minStock: Number(minStock) || 0,
        imageUrl: imageUrl.trim() || undefined,
        supportsDrinkModifiers,
        isAvailable: (Number(stock) || 0) > 0,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[#3D190B]">
              {initial ? `Edit Menu: ${initial.name}` : 'Tambah Menu & Resep HPP Baru'}
            </h3>
            <p className="text-xs text-[#6B5344]">
              Setiap bahan baku yang diinput otomatis menghitung HPP dan margin laba kotor.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#6B5344] hover:bg-[#E5DBBF]/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#6B5344] mb-1">Nama Menu</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Hazelnut Oat Latte"
                className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">SKU</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="COF-010"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2.5 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => {
                    const cat = e.target.value as ProductCategory;
                    setCategory(cat);
                    setSupportsDrinkModifiers(cat === 'Coffee' || cat === 'Non-Coffee');
                  }}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-2.5 py-2.5 text-xs font-bold"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B5344] mb-1">
                Harga Jual (Rp)
              </label>
              <input
                type="number"
                required
                min={500}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm font-mono font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">Stok Saat Ini</label>
                <input
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2.5 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Batas Alert Stok
                </label>
                <input
                  type="number"
                  min={0}
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2.5 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          {/* Photo upload / URL */}
          <div className="rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] p-3.5 flex flex-wrap items-center gap-3">
            <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#E5DBBF] bg-white shrink-0">
              <MenuArtwork
                imageUrl={imageUrl}
                artworkKey={initial?.artworkKey}
                category={category}
                name={name || 'Preview'}
              />
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="block text-[11px] font-bold text-[#6B5344] mb-1">
                URL Foto Produk (atau Upload File)
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... (kosongkan untuk ilustrasi bawaan)"
                className="w-full rounded-lg border border-[#E5DBBF] bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <label className="px-3 py-2 rounded-xl bg-white border border-[#E5DBBF] hover:border-[#89895D] text-xs font-bold text-[#601923] flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload Foto
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#543A2C] cursor-pointer">
            <input
              type="checkbox"
              checked={supportsDrinkModifiers}
              onChange={(e) => setSupportsDrinkModifiers(e.target.checked)}
              className="rounded accent-[#601923]"
            />
            <span>Aktifkan kustomisasi minuman (Suhu Hot/Ice, Ukuran Regular/Large, Gula, Susu)</span>
          </label>

          {/* Recipe COGS Builder */}
          <div className="rounded-2xl border border-[#E5DBBF] p-4 space-y-3 bg-[#EFEBDA]/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-[#89895D]" />
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#3D190B]">
                  Komposisi Resep & Modal HPP
                </h4>
              </div>
              <button
                type="button"
                onClick={addIngredient}
                className="px-2.5 py-1 rounded-lg bg-[#601923] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                Tambah Bahan
              </button>
            </div>

            <div className="space-y-2">
              {recipe.map((ing) => (
                <div key={ing.id} className="space-y-1.5 pb-2 border-b border-[#E5DBBF]/50 last:border-none">
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={ing.name}
                      onChange={(e) => updateIngredient(ing.id, 'name', e.target.value)}
                      placeholder="Nama bahan (mis: Kopi 18g)"
                      className="col-span-5 rounded-lg border border-[#E5DBBF] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={ing.qty}
                      onChange={(e) => updateIngredient(ing.id, 'qty', e.target.value)}
                      placeholder="Takaran"
                      className="col-span-3 rounded-lg border border-[#E5DBBF] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={ing.cost}
                      onChange={(e) =>
                        updateIngredient(ing.id, 'cost', Math.max(0, Number(e.target.value) || 0))
                      }
                      placeholder="Modal Rp"
                      className="col-span-3 rounded-lg border border-[#E5DBBF] bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-right"
                    />
                    <button
                      type="button"
                      onClick={() => removeIngredient(ing.id)}
                      className="col-span-1 flex justify-center text-[#89895D] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {rawMaterials.length > 0 && (
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <select
                        value={ing.materialId ?? ''}
                        onChange={(e) => updateIngredient(ing.id, 'materialId', e.target.value)}
                        className="col-span-8 rounded-lg border border-[#E5DBBF] bg-white px-2 py-1 text-[11px] text-[#543A2C]"
                      >
                        <option value="">-- Tidak potong stok bahan baku --</option>
                        {rawMaterials.map((m) => (
                          <option key={m.id} value={m.id}>
                            Potong: {m.name} ({m.unit})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        step="0.5"
                        value={ing.usageQty ?? ''}
                        onChange={(e) =>
                          updateIngredient(ing.id, 'usageQty', Math.max(0, Number(e.target.value) || 0))
                        }
                        placeholder="Jml (mis: 18)"
                        className="col-span-4 rounded-lg border border-[#E5DBBF] bg-white px-2 py-1 text-[11px] font-mono"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E5DBBF] grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-white border border-[#E5DBBF] p-2.5">
                <span className="text-[10px] text-[#6B5344] block">Total HPP / Porsi</span>
                <span className="font-mono font-extrabold text-[#3D190B]">
                  {formatIDR(totalHpp)}
                </span>
              </div>
              <div className="rounded-xl bg-white border border-[#E5DBBF] p-2.5">
                <span className="text-[10px] text-[#6B5344] block">Laba Kotor / Porsi</span>
                <span
                  className={`font-mono font-extrabold ${
                    grossProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {formatIDR(grossProfit)}
                </span>
              </div>
              <div className="rounded-xl bg-white border border-[#E5DBBF] p-2.5">
                <span className="text-[10px] text-[#6B5344] block">Gross Margin</span>
                <span className="font-mono font-extrabold text-[#89895D]">
                  {marginPct.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E5DBBF] text-xs font-bold text-[#6B5344] hover:bg-[#EFEBDA]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              {saving ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Simpan Menu Baru'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
