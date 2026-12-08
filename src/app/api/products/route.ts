import { NextRequest, NextResponse } from 'next/server';
import { requireApiSession } from '@/lib/auth';
import { getDbState, persistDb } from '@/lib/server-store';
import {
  fetchSupabaseState,
  getSupabaseAdmin,
  isSupabaseConfigured,
  toProductRow,
} from '@/lib/supabase-store';
import { Product, RecipeIngredient } from '@/lib/types';

function computeHppFromRecipe(recipe: RecipeIngredient[], fallbackHpp: number): number {
  if (Array.isArray(recipe) && recipe.length > 0) {
    return recipe.reduce((sum, item) => sum + Math.max(0, Number(item.cost) || 0), 0);
  }
  return Math.max(0, Number(fallbackHpp) || 0);
}

export async function GET() {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
  return NextResponse.json({ products: state.products });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();

    const recipe: RecipeIngredient[] = Array.isArray(body.recipe) ? body.recipe : [];
    const hpp = computeHppFromRecipe(recipe, body.hpp);
    const stock = Math.max(0, Number(body.stock) || 0);

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      sku: String(body.sku || `MENU-${state.products.length + 1}`).trim(),
      name: String(body.name || '').trim(),
      category: body.category || 'Coffee',
      price: Math.max(0, Number(body.price) || 0),
      hpp,
      recipe,
      stock,
      minStock: Math.max(0, Number(body.minStock) || 10),
      imageUrl: body.imageUrl ? String(body.imageUrl) : undefined,
      artworkKey: body.artworkKey || 'latte',
      supportsDrinkModifiers: Boolean(
        body.supportsDrinkModifiers ??
          (body.category === 'Coffee' || body.category === 'Non-Coffee')
      ),
      isAvailable: stock > 0 ? Boolean(body.isAvailable ?? true) : false,
    };

    if (!newProduct.name || newProduct.price <= 0) {
      return NextResponse.json(
        { error: 'Nama menu dan harga jual wajib diisi.' },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('products').insert(toProductRow(newProduct));
      if (error) throw error;
      const next = await fetchSupabaseState();
      return NextResponse.json({ product: newProduct, products: next.products }, { status: 201 });
    }

    state.products.unshift(newProduct);
    persistDb(state);
    return NextResponse.json({ product: newProduct, products: state.products }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Payload produk tidak valid.' },
      { status: 400 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
    const idx = state.products.findIndex((p) => p.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Produk tidak ditemukan.' }, { status: 404 });
    }

    const existing = state.products[idx];
    const recipe: RecipeIngredient[] = Array.isArray(body.recipe) ? body.recipe : existing.recipe;
    const hpp = computeHppFromRecipe(recipe, body.hpp ?? existing.hpp);
    const stock = body.stock !== undefined ? Math.max(0, Number(body.stock) || 0) : existing.stock;

    const updated: Product = {
      ...existing,
      ...body,
      recipe,
      hpp,
      stock,
      price: body.price !== undefined ? Math.max(0, Number(body.price) || 0) : existing.price,
      minStock:
        body.minStock !== undefined ? Math.max(0, Number(body.minStock) || 0) : existing.minStock,
      isAvailable: stock > 0 ? Boolean(body.isAvailable ?? existing.isAvailable) : false,
    };

    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const { error } = await sb
        .from('products')
        .update(toProductRow(updated))
        .eq('id', updated.id);
      if (error) throw error;
      const next = await fetchSupabaseState();
      return NextResponse.json({ product: updated, products: next.products });
    }

    state.products[idx] = updated;
    persistDb(state);
    return NextResponse.json({ product: updated, products: state.products });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memperbarui produk.' },
      { status: 400 }
    );
  }
}


export async function PATCH(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const id = String(body.id || '').trim();
    if (!id) {
      return NextResponse.json({ error: 'ID produk wajib diisi.' }, { status: 400 });
    }

    const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
    const idx = state.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Produk tidak ditemukan.' }, { status: 404 });
    }

    const existing = state.products[idx];
    const nextStock = Math.max(0, Number(body.stock) || 0);
    const updated: Product = {
      ...existing,
      stock: nextStock,
      isAvailable: nextStock > 0 ? Boolean(body.isAvailable ?? true) : false,
    };

    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const { error } = await sb
        .from('products')
        .update(toProductRow(updated))
        .eq('id', updated.id);
      if (error) throw error;
      const next = await fetchSupabaseState();
      return NextResponse.json({ product: updated, products: next.products });
    }

    state.products[idx] = updated;
    persistDb(state);
    return NextResponse.json({ product: updated, products: state.products });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memperbarui stok.' },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Parameter id wajib diisi.' }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const next = await fetchSupabaseState();
    return NextResponse.json({ products: next.products });
  }

  const state = getDbState();
  const nextProducts = state.products.filter((p) => p.id !== id);
  if (nextProducts.length === state.products.length) {
    return NextResponse.json({ error: 'Produk tidak ditemukan.' }, { status: 404 });
  }

  state.products = nextProducts;
  persistDb(state);
  return NextResponse.json({ products: state.products });
}
