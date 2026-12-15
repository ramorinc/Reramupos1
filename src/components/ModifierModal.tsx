'use client';

import React, { useMemo, useState } from 'react';
import { Flame, Snowflake, X, Minus, Plus, MessageSquare, Sparkles } from 'lucide-react';
import { DRINK_ADDONS } from '@/lib/config';
import { formatIDR } from '@/lib/format';
import {
  CartItem,
  ItemModifiers,
  Product,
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
  const defaultTemp: TemperatureOption = product.name.toLowerCase().includes('(hot)')
    ? 'Hot'
    : 'Ice';

  const [temperature, setTemperature] = useState<TemperatureOption>(defaultTemp);
  const [sugar, setSugar] = useState<SugarOption>('Normal Sugar');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [note, setNote] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const { extraPrice, extraHpp, addonLabels } = useMemo(() => {
    const picked = DRINK_ADDONS.filter((a) => selectedAddons.includes(a.id));
    return {
      extraPrice: picked.reduce((s, a) => s + a.price, 0),
      extraHpp: picked.reduce((s, a) => s + a.hpp, 0),
      addonLabels: picked.map((a) => `+${a.label}`),
    };
  }, [selectedAddons]);

  const unitPrice = product.price + extraPrice;
  const unitHpp = product.hpp + extraHpp;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const modifiers: ItemModifiers = {
      temperature,
      size: 'Regular',
      sugar,
      milk: 'Fresh Milk',
      addons: addonLabels,
      note: note.trim(),
    };

    const parts: string[] = [];
    if (isDrink) {
      parts.push(temperature, sugar);
    }
    if (addonLabels.length > 0) {
      parts.push(addonLabels.join(', '));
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
      modifierExtraPrice: extraPrice,
      unitPrice,
      unitHpp,
      quantity,
      modifiers,
      modifierSummary: parts.join(' · '),
    };

    onConfirm(cartItem);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/50 backdrop-blur-xs p-3 sm:p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3 bg-[#EFEBDA] border-b border-[#E5DBBF]">
          <div>
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E5DBBF]/70 text-[#6F4E37]">
              {product.category}
            </span>
            <h3 className="text-base font-bold text-[#3D190B] mt-0.5">{product.name}</h3>
            <p className="text-xs text-[#6B5344]">
              {formatIDR(product.price)} · Stok {product.stock}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#6B5344] hover:bg-[#E5DBBF]/60 hover:text-[#3D190B] transition cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 max-h-[82dvh] overflow-y-auto">
          {isDrink && (
            <>
              {/* Suhu */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B5344] mb-1.5">
                  Pilihan Suhu
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Ice', 'Hot'] as TemperatureOption[]).map((opt) => {
                    const active = temperature === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTemperature(opt)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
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

              {/* Tingkat Gula */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B5344] mb-1.5">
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
                        className={`py-2 px-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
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

              {/* Additional / Add-on */}
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5344] mb-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#89895D]" />
                  Additional (Opsional)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DRINK_ADDONS.map((addon) => {
                    const active = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex flex-col items-center justify-center py-2 px-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          active
                            ? 'bg-[#601923] text-white border-[#601923] shadow-xs'
                            : 'bg-[#EFEBDA] text-[#543A2C] border-[#E5DBBF] hover:border-[#601923]/40'
                        }`}
                      >
                        <span>+ {addon.label}</span>
                        <span
                          className={`text-[10px] font-mono mt-0.5 ${
                            active ? 'text-[#EFEBDA]' : 'text-[#89895D]'
                          }`}
                        >
                          +{formatIDR(addon.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Catatan Khusus Barista */}
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5344] mb-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              Catatan Barista (Opsional)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {['Es Dipisah', 'Less Ice', 'Pisah Gula', 'Tanpa Sedotan'].map(
                (preset) => {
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
                      className={`px-2 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                        active
                          ? 'bg-[#601923] text-white border-[#601923]'
                          : 'bg-[#F7F4E9] text-[#543A2C] border-[#E5DBBF] hover:border-[#601923]/40'
                      }`}
                    >
                      + {preset}
                    </button>
                  );
                }
              )}
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Catatan tambahan (mis: rasa syrup vanilla)..."
              className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs text-[#3D190B] placeholder:text-[#89895D] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30 focus:border-[#89895D]"
            />
          </div>

          {/* Quantity & Summary */}
          <div className="flex items-center justify-between pt-2.5 border-t border-[#E5DBBF]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] flex items-center justify-center text-[#601923] hover:bg-[#E5DBBF] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-7 text-center font-bold text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="w-8 h-8 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] flex items-center justify-center text-[#601923] hover:bg-[#E5DBBF] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex-1 ml-3 py-2.5 px-4 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white font-bold text-xs sm:text-sm flex items-center justify-between shadow-md transition cursor-pointer"
            >
              <span>Tambah</span>
              <span className="font-mono font-extrabold">{formatIDR(unitPrice * quantity)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
