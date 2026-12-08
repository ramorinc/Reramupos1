'use client';

import React, { useState } from 'react';
import { Flame, Snowflake, X, Minus, Plus, MessageSquare, Sparkles } from 'lucide-react';
import { MODIFIER_PRICING } from '@/lib/config';
import { formatIDR } from '@/lib/format';
import {
  CartItem,
  ItemModifiers,
  MilkOption,
  Product,
  SizeOption,
  SugarOption,
  TemperatureOption,
} from '@/lib/types';

interface ModifierModalProps {
  product: Product;
  onClose: () => void;
  onConfirm: (item: CartItem) => void;
}

export function ModifierModal({ product, onClose, onConfirm }: ModifierModalProps) {
  const isDrink = product.supportsDrinkModifiers;

  const [temperature, setTemperature] = useState<TemperatureOption>('Ice');
  const [size, setSize] = useState<SizeOption>('Regular');
  const [sugar, setSugar] = useState<SugarOption>('Normal Sugar');
  const [milk, setMilk] = useState<MilkOption>('Fresh Milk');
  const [note, setNote] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  const sizeExtra = isDrink ? MODIFIER_PRICING.size[size] : 0;
  const milkExtra = isDrink ? MODIFIER_PRICING.milk[milk] : 0;
  const modifierExtraPrice = sizeExtra + milkExtra;

  const extraHpp =
    (isDrink && size === 'Large' ? MODIFIER_PRICING.largeExtraHpp : 0) +
    (isDrink && milk === 'Oat Milk' ? MODIFIER_PRICING.oatMilkExtraHpp : 0);

  const unitPrice = product.price + modifierExtraPrice;
  const unitHpp = product.hpp + extraHpp;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const modifiers: ItemModifiers = {
      temperature,
      size,
      sugar,
      milk,
      note: note.trim(),
    };

    const parts: string[] = [];
    if (isDrink) {
      parts.push(temperature, size, sugar, milk);
    }
    if (modifiers.note) {
      parts.push(`"${modifiers.note}"`);
    }

    const cartItem: CartItem = {
      cartId: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      basePrice: product.price,
      modifierExtraPrice,
      unitPrice,
      unitHpp,
      quantity,
      modifiers,
      modifierSummary: parts.join(' · '),
    };

    onConfirm(cartItem);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF]">
          <div>
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E5DBBF]/70 text-[#6F4E37]">
              {product.category}
            </span>
            <h3 className="text-lg font-bold text-[#3D190B] mt-1">{product.name}</h3>
            <p className="text-xs text-[#6B5344]">
              Harga dasar {formatIDR(product.price)} · Stok tersedia {product.stock}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#6B5344] hover:bg-[#E5DBBF]/60 hover:text-[#3D190B] transition"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {isDrink ? (
            <>
              {/* Suhu */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5344] mb-2">
                  Pilihan Suhu
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Hot', 'Ice'] as TemperatureOption[]).map((opt) => {
                    const active = temperature === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTemperature(opt)}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition ${
                          active
                            ? 'bg-[#601923] text-white border-[#601923] shadow-sm'
                            : 'bg-[#EFEBDA] text-[#543A2C] border-[#E5DBBF] hover:border-[#B88B64]'
                        }`}
                      >
                        {opt === 'Hot' ? (
                          <Flame className="w-4 h-4 text-orange-400" />
                        ) : (
                          <Snowflake className="w-4 h-4 text-sky-400" />
                        )}
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ukuran */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5344] mb-2">
                  Ukuran Cup
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Regular', 'Large'] as SizeOption[]).map((opt) => {
                    const active = size === opt;
                    const extra = MODIFIER_PRICING.size[opt];
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSize(opt)}
                        className={`flex items-center justify-between py-2.5 px-3.5 rounded-xl border text-sm font-semibold transition ${
                          active
                            ? 'bg-[#601923] text-white border-[#601923]'
                            : 'bg-[#EFEBDA] text-[#543A2C] border-[#E5DBBF] hover:border-[#B88B64]'
                        }`}
                      >
                        <span>{opt}</span>
                        <span className={`text-xs ${active ? 'text-[#EFEBDA]' : 'text-[#8B6D5B]'}`}>
                          {extra > 0 ? `+${formatIDR(extra)}` : 'Standar'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tingkat Gula */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5344] mb-2">
                  Tingkat Gula
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Normal Sugar', 'Less Sugar', 'No Sugar'] as SugarOption[]).map((opt) => {
                    const active = sugar === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSugar(opt)}
                        className={`py-2.5 px-2 rounded-xl border text-xs font-semibold transition ${
                          active
                            ? 'bg-[#89895D] text-white border-[#89895D]'
                            : 'bg-[#EFEBDA] text-[#543A2C] border-[#E5DBBF] hover:border-[#B88B64]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Jenis Susu */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5344] mb-2">
                  Jenis Susu
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Fresh Milk', 'Oat Milk', 'Tanpa Susu'] as MilkOption[]).map((opt) => {
                    const active = milk === opt;
                    const extra = MODIFIER_PRICING.milk[opt];
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setMilk(opt)}
                        className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border text-xs font-semibold transition ${
                          active
                            ? 'bg-[#601923] text-white border-[#601923]'
                            : 'bg-[#EFEBDA] text-[#543A2C] border-[#E5DBBF] hover:border-[#B88B64]'
                        }`}
                      >
                        <span>{opt}</span>
                        {extra > 0 && (
                          <span
                            className={`text-[10px] mt-0.5 ${
                              active ? 'text-[#EFEBDA]' : 'text-[#89895D]'
                            }`}
                          >
                            +{formatIDR(extra)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-3.5 flex items-center gap-3 text-xs text-[#6B5344]">
              <Sparkles className="w-4 h-4 text-[#89895D] shrink-0" />
              <span>
                Menu {product.category} tidak memerlukan opsi suhu/susu. Tambahkan catatan penyajian di
                bawah jika diperlukan (mis. dipanaskan / tanpa saus pedas).
              </span>
            </div>
          )}

          {/* Catatan Khusus Barista / Dapur */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6B5344] mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              Catatan Khusus Barista / Dapur
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {(isDrink
                ? ['Es Dipisah', 'Less Ice', 'Extra Shot', 'Pisah Gula', 'Tanpa Sedotan']
                : ['Hangatkan', 'Potong 2', 'Pisah Saus', 'Pedas', 'Tidak Pedas']
              ).map((preset) => {
                const active = note.toLowerCase().includes(preset.toLowerCase());
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      if (active) {
                        setNote((prev) =>
                          prev
                            .split(',')
                            .map((x) => x.trim())
                            .filter((x) => x.toLowerCase() !== preset.toLowerCase())
                            .join(', ')
                        );
                      } else {
                        setNote((prev) => (prev.trim() ? `${prev.trim()}, ${preset}` : preset));
                      }
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#601923] text-white border-[#601923]'
                        : 'bg-[#F7F4E9] text-[#543A2C] border-[#E5DBBF] hover:border-[#601923]/40'
                    }`}
                  >
                    + {preset}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                isDrink
                  ? 'Atau ketik catatan lain (mis: jangan terlalu panas)...'
                  : 'Atau ketik catatan lain untuk dapur...'
              }
              className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm text-[#3D190B] placeholder:text-[#89895D] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30 focus:border-[#89895D]"
            />
          </div>

          {/* Quantity & Summary */}
          <div className="flex items-center justify-between pt-3 border-t border-[#E5DBBF]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] flex items-center justify-center text-[#601923] hover:bg-[#E5DBBF]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-bold text-base">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="w-9 h-9 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] flex items-center justify-center text-[#601923] hover:bg-[#E5DBBF]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex-1 ml-4 py-3 px-5 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white font-semibold text-sm flex items-center justify-between shadow-md transition cursor-pointer"
            >
              <span>Tambah ke Keranjang</span>
              <span className="font-mono font-bold">{formatIDR(unitPrice * quantity)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
