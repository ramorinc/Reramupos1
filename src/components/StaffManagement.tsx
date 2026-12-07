'use client';

import React, { useState } from 'react';
import {
  Users,
  Plus,
  ShieldCheck,
  Store,
  KeyRound,
  UserCheck,
  UserX,
  Trash2,
  X,
  Pencil,
} from 'lucide-react';
import { formatDateTimeID } from '@/lib/format';
import { PublicStaffUser, StaffRole } from '@/lib/types';

interface StaffManagementProps {
  staffUsers: PublicStaffUser[];
  currentUserId: string;
  onCreateStaff: (payload: {
    username: string;
    displayName: string;
    role: StaffRole;
    password: string;
  }) => Promise<void>;
  onUpdateStaff: (payload: {
    id: string;
    displayName?: string;
    role?: StaffRole;
    isActive?: boolean;
    password?: string;
  }) => Promise<void>;
  onDeleteStaff: (id: string) => Promise<void>;
}

export function StaffManagement({
  staffUsers,
  currentUserId,
  onCreateStaff,
  onUpdateStaff,
  onDeleteStaff,
}: StaffManagementProps) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<PublicStaffUser | null>(null);

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<StaffRole>('KASIR');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditing(null);
    setUsername('');
    setDisplayName('');
    setRole('KASIR');
    setPassword('');
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (staff: PublicStaffUser) => {
    setEditing(staff);
    setUsername(staff.username);
    setDisplayName(staff.displayName);
    setRole(staff.role);
    setPassword('');
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await onUpdateStaff({
          id: editing.id,
          displayName: displayName.trim(),
          role,
          password: password.trim() ? password : undefined,
        });
      } else {
        await onCreateStaff({
          username: username.trim().toLowerCase(),
          displayName: displayName.trim(),
          role,
          password,
        });
      }
      setShowModal(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan data staff.');
    } finally {
      setSaving(false);
    }
  };

  const activeCount = staffUsers.filter((u) => u.isActive).length;
  const kasirCount = staffUsers.filter((u) => u.role === 'KASIR').length;
  const ownerCount = staffUsers.filter((u) => u.role === 'OWNER').length;

  return (
    <div className="space-y-5 pb-20 lg:pb-8">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E5DBBF] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#601923] text-white flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#3D190B]">
              Manajemen Akun Staff & Hak Akses
            </h2>
            <p className="text-xs text-[#6B5344]">
              Tambah akun kasir/barista baru, reset password, atau nonaktifkan akses karyawan langsung dari database.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Staff Baru
        </button>
      </div>

      {/* Summary Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#E5DBBF] p-4">
          <p className="text-xs font-semibold text-[#6B5344]">Total Akun Terdaftar</p>
          <p className="text-xl font-extrabold font-mono text-[#3D190B] mt-1">{staffUsers.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DBBF] p-4">
          <p className="text-xs font-semibold text-[#6B5344]">Akun Aktif</p>
          <p className="text-xl font-extrabold font-mono text-emerald-700 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DBBF] p-4">
          <p className="text-xs font-semibold text-[#6B5344]">Kasir / Barista</p>
          <p className="text-xl font-extrabold font-mono text-[#89895D] mt-1">{kasirCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DBBF] p-4">
          <p className="text-xs font-semibold text-[#6B5344]">Owner / Manager</p>
          <p className="text-xl font-extrabold font-mono text-[#601923] mt-1">{ownerCount}</p>
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-2xl border border-[#E5DBBF] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEBDA] border-b border-[#E5DBBF] text-[#6B5344] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-bold">Nama Staff</th>
                <th className="py-3.5 px-3 font-bold">Username Login</th>
                <th className="py-3.5 px-3 font-bold">Role & Akses</th>
                <th className="py-3.5 px-3 font-bold">Status</th>
                <th className="py-3.5 px-3 font-bold">Dibuat</th>
                <th className="py-3.5 px-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DBBF]">
              {staffUsers.map((staff) => {
                const isSelf = staff.id === currentUserId;
                return (
                  <tr key={staff.id} className="hover:bg-[#EFEBDA]/70 transition">
                    <td className="py-3 px-4">
                      <p className="font-bold text-sm text-[#3D190B]">
                        {staff.displayName}
                        {isSelf && (
                          <span className="ml-2 px-2 py-0.5 rounded-full bg-[#E5DBBF] text-[#601923] text-[10px] font-bold">
                            Anda
                          </span>
                        )}
                      </p>
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-[#543A2C]">
                      @{staff.username}
                    </td>
                    <td className="py-3 px-3">
                      {staff.role === 'OWNER' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#601923] text-white font-bold text-[11px]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          OWNER (Penuh)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFEBDA] border border-[#E5DBBF] text-[#6F4E37] font-bold text-[11px]">
                          <Store className="w-3.5 h-3.5" />
                          KASIR (POS & Shift)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      {staff.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px]">
                          <UserCheck className="w-3.5 h-3.5" />
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 font-bold text-[11px]">
                          <UserX className="w-3.5 h-3.5" />
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[#6B5344]">
                      {formatDateTimeID(staff.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(staff)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#E5DBBF] bg-white hover:bg-[#EFEBDA] text-[#601923] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit / Password
                        </button>
                        {!isSelf && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateStaff({ id: staff.id, isActive: !staff.isActive })
                              }
                              className={`px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                                staff.isActive
                                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              }`}
                            >
                              {staff.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteStaff(staff.id)}
                              className="p-1.5 rounded-lg border border-[#E5DBBF] bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                              title="Hapus akun staff"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Staff Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#89895D]" />
                <h3 className="text-base font-extrabold text-[#3D190B]">
                  {editing ? `Edit Staff: @${editing.username}` : 'Tambah Akun Staff Baru'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-[#6B5344] hover:bg-[#E5DBBF]/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {!editing && (
                <div>
                  <label className="block text-xs font-bold text-[#6B5344] mb-1">
                    Username Login (huruf kecil tanpa spasi)
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: barista1"
                    className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Contoh: Dimas Pratama"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">Role</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['KASIR', 'OWNER'] as StaffRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      disabled={editing?.id === currentUserId && r !== 'OWNER'}
                      onClick={() => setRole(r)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        role === r
                          ? 'bg-[#601923] text-white border-[#601923]'
                          : 'bg-[#EFEBDA] text-[#543A2C] border-[#E5DBBF]'
                      }`}
                    >
                      {r === 'KASIR' ? 'Kasir Outlet' : 'Owner / Manager'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  {editing ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password (min. 4 karakter)'}
                </label>
                <input
                  type="password"
                  required={!editing}
                  minLength={editing ? undefined : 4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={editing ? 'Isi hanya jika ingin reset password' : 'Minimal 4 karakter'}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm"
                />
              </div>

              {formError && (
                <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-sm font-bold transition cursor-pointer"
              >
                {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Buat Akun Staff'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
