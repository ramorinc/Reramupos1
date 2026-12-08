import { NextRequest, NextResponse } from 'next/server';
import { requireApiSession } from '@/lib/auth';
import { getDbState, persistDb } from '@/lib/server-store';
import {
  fetchSupabaseState,
  getSupabaseAdmin,
  isSupabaseConfigured,
  sanitizeStateForClient,
  toMaterialLogRow,
  toRawMaterialRow,
} from '@/lib/supabase-store';
import { MaterialLog, MaterialLogType, MaterialUnit, RawMaterial } from '@/lib/types';

export async function POST(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const action = String(body.action || '');
    const useSupabase = isSupabaseConfigured();
    const nowIso = new Date().toISOString();

    if (action === 'upsert_material') {
      if (auth.session.role !== 'OWNER') {
        return NextResponse.json(
          { error: 'Hanya Owner yang dapat menambah atau mengubah master bahan baku.' },
          { status: 403 }
        );
      }

      const name = String(body.name || '').trim();
      if (!name) {
        return NextResponse.json({ error: 'Nama bahan baku wajib diisi.' }, { status: 400 });
      }
      const unit: MaterialUnit =
        body.unit === 'ml' ? 'ml' : body.unit === 'pcs' ? 'pcs' : 'gram';
      const stock = Math.max(0, Number(body.stock) || 0);
      const minStock = Math.max(0, Number(body.minStock) || 0);
      const yieldNote = body.yieldNote ? String(body.yieldNote).trim() : undefined;

      const mat: RawMaterial = {
        id: body.id ? String(body.id) : `mat-${Date.now()}`,
        name,
        unit,
        stock,
        minStock,
        yieldNote,
        updatedAt: nowIso,
      };

      if (useSupabase) {
        const sb = getSupabaseAdmin();
        const { error } = await sb
          .from('raw_materials')
          .upsert(toRawMaterialRow(mat), { onConflict: 'id' });
        if (error) throw error;
        const nextState = await fetchSupabaseState();
        return NextResponse.json({ state: sanitizeStateForClient(nextState, auth.session.role) });
      }

      const state = getDbState();
      const list = state.rawMaterials ?? [];
      const idx = list.findIndex((m) => m.id === mat.id);
      if (idx >= 0) {
        list[idx] = mat;
      } else {
        list.push(mat);
      }
      state.rawMaterials = list;
      persistDb(state);
      return NextResponse.json({ state: sanitizeStateForClient(state, auth.session.role) });
    }

    if (action === 'log_usage') {
      const materialId = String(body.materialId || '').trim();
      const type: MaterialLogType =
        body.type === 'KALIBRASI' ||
        body.type === 'KONSUM_BARISTA' ||
        body.type === 'RESTOCK' ||
        body.type === 'WASTE'
          ? body.type
          : 'KONSUM_BARISTA';

      if (type === 'RESTOCK' && auth.session.role !== 'OWNER') {
        return NextResponse.json(
          { error: 'Hanya Owner yang dapat mencatat Restock bahan baku.' },
          { status: 403 }
        );
      }

      const amount = Number(body.amount) || 0;
      if (!materialId || amount <= 0) {
        return NextResponse.json(
          { error: 'Pilih bahan baku dan masukkan jumlah pemakaian lebih dari 0.' },
          { status: 400 }
        );
      }

      const state = useSupabase ? await fetchSupabaseState() : getDbState();
      const materials = state.rawMaterials ?? [];
      const target = materials.find((m) => m.id === materialId);
      if (!target) {
        return NextResponse.json({ error: 'Bahan baku tidak ditemukan.' }, { status: 404 });
      }

      const nextStock =
        type === 'RESTOCK' ? target.stock + amount : Math.max(0, target.stock - amount);
      const updatedMat: RawMaterial = {
        ...target,
        stock: nextStock,
        updatedAt: nowIso,
      };

      const log: MaterialLog = {
        id: `mlog-${Date.now()}`,
        materialId: target.id,
        materialName: target.name,
        unit: target.unit,
        type,
        amount,
        doseGram: body.doseGram !== undefined ? Number(body.doseGram) || undefined : undefined,
        yieldOutput:
          body.yieldOutput !== undefined ? Number(body.yieldOutput) || undefined : undefined,
        brewSeconds:
          body.brewSeconds !== undefined ? Number(body.brewSeconds) || undefined : undefined,
        cashierName: String(body.cashierName || auth.session.displayName),
        notes: body.notes ? String(body.notes).trim() : undefined,
        createdAt: nowIso,
      };

      if (useSupabase) {
        const sb = getSupabaseAdmin();
        const { error: upErr } = await sb
          .from('raw_materials')
          .update(toRawMaterialRow(updatedMat))
          .eq('id', updatedMat.id);
        if (upErr) throw upErr;

        const { error: logErr } = await sb.from('material_logs').insert(toMaterialLogRow(log));
        if (logErr) throw logErr;

        const nextState = await fetchSupabaseState();
        return NextResponse.json({ state: sanitizeStateForClient(nextState, auth.session.role) });
      }

      state.rawMaterials = materials.map((m) => (m.id === updatedMat.id ? updatedMat : m));
      state.materialLogs = [log, ...(state.materialLogs ?? [])];
      persistDb(state);
      return NextResponse.json({ state: sanitizeStateForClient(state, auth.session.role) });
    }

    return NextResponse.json({ error: 'Aksi tidak dikenali.' }, { status: 400 });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : err && typeof err === 'object' && 'message' in err && typeof err.message === 'string'
          ? err.message
          : 'Gagal memproses data bahan baku.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID bahan baku wajib diisi.' }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from('raw_materials').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const nextState = await fetchSupabaseState();
    return NextResponse.json({ state: sanitizeStateForClient(nextState, auth.session.role) });
  }

  const state = getDbState();
  state.rawMaterials = (state.rawMaterials ?? []).filter((m) => m.id !== id);
  state.materialLogs = (state.materialLogs ?? []).filter((l) => l.materialId !== id);
  persistDb(state);
  return NextResponse.json({ state: sanitizeStateForClient(state, auth.session.role) });
}
