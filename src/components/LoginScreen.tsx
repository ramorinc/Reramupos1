'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Lock, User, ShieldCheck, Store, Loader2, Eye, EyeOff, Database } from 'lucide-react';
import { SHOP_CONFIG } from '@/lib/config';
import type { UserRole } from '@/lib/auth';

export interface LoggedInUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
}

interface LoginScreenProps {
  storageMode: 'supabase' | 'local';
  onLoginSuccess: (user: LoggedInUser) => void;
}

export function LoginScreen({ storageMode, onLoginSuccess }: LoginScreenProps) {
  const [username, setUsername] = useState('owner');
  const [password, setPassword] = useState('reramu-owner');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login gagal. Periksa kembali kredensial Anda.');
        return;
      }
      onLoginSuccess(data.user as LoggedInUser);
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'OWNER' | 'KASIR') => {
    setError('');
    if (role === 'OWNER') {
      setUsername('owner');
      setPassword('reramu-owner');
    } else {
      setUsername('kasir');
      setPassword('reramu-kasir');
    }
  };

  return (
    <div className="min-h-screen bg-[#EFEBDA] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden">
        {/* Top Espresso Header */}
        <div className="bg-[#601923] text-white px-7 py-6 space-y-2">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-full bg-[#EFEBDA] p-0.5 flex items-center justify-center shadow-inner overflow-hidden">
              <Image
                src="/reramu-logo.png"
                alt={SHOP_CONFIG.name}
                width={48}
                height={48}
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-[#EFEBDA]">
              <Database className="w-3.5 h-3.5" />
              {storageMode === 'supabase' ? 'Supabase Cloud DB' : 'Mode Lokal (JSON)'}
            </span>
          </div>
          <div className="pt-1">
            <h1 className="text-xl font-extrabold tracking-tight">{SHOP_CONFIG.name}</h1>
            <p className="text-xs text-[#EFEBDA]">
              Masuk sebagai Kasir atau Owner untuk mengakses sistem POS & laporan keuangan.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          {/* Quick Role Fillers */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B5344] mb-2">
              Pilih Akun Cepat
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('OWNER')}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  username === 'owner'
                    ? 'bg-[#EFEBDA] border-[#601923] ring-1 ring-[#601923]'
                    : 'bg-white border-[#E5DBBF] hover:border-[#89895D]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#3D190B]">
                  <ShieldCheck className="w-4 h-4 text-[#89895D]" />
                  Owner / Manager
                </div>
                <p className="text-[10px] text-[#6B5344] mt-1">
                  POS, Laba Rugi, HPP & Stok
                </p>
              </button>

              <button
                type="button"
                onClick={() => fillDemo('KASIR')}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  username === 'kasir'
                    ? 'bg-[#EFEBDA] border-[#601923] ring-1 ring-[#601923]'
                    : 'bg-white border-[#E5DBBF] hover:border-[#89895D]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#3D190B]">
                  <Store className="w-4 h-4 text-[#1F7A54]" />
                  Kasir Outlet
                </div>
                <p className="text-[10px] text-[#6B5344] mt-1">
                  Layar Kasir POS & Shift
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#6B5344] mb-1.5">Username</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#89895D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="owner / kasir"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] text-sm text-[#3D190B] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B5344] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#89895D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] text-sm text-[#3D190B] focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#89895D] hover:text-[#3D190B]"
                  aria-label="Toggle password"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#601923] hover:bg-[#3D190B] disabled:bg-[#B8B193] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Memverifikasi...' : 'Masuk ke Aplikasi POS'}</span>
          </button>

          <p className="text-[11px] text-center text-[#89895D] leading-relaxed">
            Akun staff tersimpan di database dan dapat ditambah atau dinonaktifkan kapan saja oleh Owner melalui tab{' '}
            <strong className="text-[#543A2C]">Staff</strong>.
          </p>
        </form>
      </div>
    </div>
  );
}
