-- ============================================================================
-- Reramu Coffee House POS Database Schema (PostgreSQL / Supabase)
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. STAFF USERS (MANAJEMEN AKUN KASIR & OWNER)
CREATE TABLE IF NOT EXISTS staff_users (
    id TEXT PRIMARY KEY,
    username VARCHAR(60) UNIQUE NOT NULL,
    display_name VARCHAR(120) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('OWNER', 'KASIR')),
    password_hash TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_staff_users_username ON staff_users(username);

-- 2. PRODUCTS & RECIPE HPP (COGS)
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku VARCHAR(32) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(40) NOT NULL CHECK (category IN ('Coffee', 'Non-Coffee', 'Snack', 'Main Course')),
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    hpp NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (hpp >= 0),
    recipe JSONB NOT NULL DEFAULT '[]'::jsonb,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    min_stock INTEGER NOT NULL DEFAULT 10 CHECK (min_stock >= 0),
    image_url TEXT,
    artwork_key VARCHAR(40),
    supports_drink_modifiers BOOLEAN NOT NULL DEFAULT TRUE,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock);

-- 3. SHIFTS (MANAJEMEN KASIR BUKA/TUTUP)
CREATE TABLE IF NOT EXISTS shifts (
    id TEXT PRIMARY KEY,
    cashier_name VARCHAR(100) NOT NULL,
    opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    closed_at TIMESTAMPTZ,
    opening_cash NUMERIC(12, 2) NOT NULL DEFAULT 0,
    expected_cash NUMERIC(12, 2) NOT NULL DEFAULT 0,
    actual_cash NUMERIC(12, 2),
    cash_variance NUMERIC(12, 2),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
    notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_shifts_status ON shifts(status);
CREATE INDEX IF NOT EXISTS idx_shifts_opened_at ON shifts(opened_at DESC);

-- 4. OPEN BILLS (SIMPAN PESANAN / BAYAR NANTI PER MEJA)
CREATE TABLE IF NOT EXISTS open_bills (
    id TEXT PRIMARY KEY,
    bill_number VARCHAR(40) UNIQUE NOT NULL,
    customer_name VARCHAR(120) NOT NULL DEFAULT '',
    order_type VARCHAR(20) NOT NULL CHECK (order_type IN ('Dine-in', 'Takeaway')),
    table_number VARCHAR(20),
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    discount_code VARCHAR(40),
    discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    cashier_name VARCHAR(100) NOT NULL,
    shift_id TEXT REFERENCES shifts(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_open_bills_updated_at ON open_bills(updated_at DESC);

-- 5. TRANSACTIONS (HEADER TRANSAKSI)
CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    invoice_number VARCHAR(40) UNIQUE NOT NULL,
    shift_id TEXT REFERENCES shifts(id) ON DELETE SET NULL,
    cashier_name VARCHAR(100) NOT NULL,
    order_type VARCHAR(20) NOT NULL CHECK (order_type IN ('Dine-in', 'Takeaway')),
    table_number VARCHAR(20),
    subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    discount_code VARCHAR(40),
    discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
    tax_rate NUMERIC(5, 4) NOT NULL DEFAULT 0.1000,
    tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    grand_total NUMERIC(12, 2) NOT NULL CHECK (grand_total >= 0),
    total_hpp NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_hpp >= 0),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('Tunai', 'QRIS', 'Kartu')),
    amount_paid NUMERIC(12, 2) NOT NULL DEFAULT 0,
    change_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    payment_ref VARCHAR(80),
    status VARCHAR(20) NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('COMPLETED', 'REFUNDED')),
    refund_reason TEXT,
    refunded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_payment_method ON transactions(payment_method);
CREATE INDEX IF NOT EXISTS idx_transactions_shift_id ON transactions(shift_id);

-- 6. TRANSACTION ITEMS (DETAIL ITEM + MODIFIER + HPP SNAPSHOT)
CREATE TABLE IF NOT EXISTS transaction_items (
    id TEXT PRIMARY KEY,
    transaction_id TEXT NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
    product_name VARCHAR(150) NOT NULL,
    category VARCHAR(40) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    unit_hpp NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_hpp >= 0),
    modifier_summary TEXT,
    modifiers JSONB NOT NULL DEFAULT '{}'::jsonb,
    line_total NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0),
    line_hpp NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (line_hpp >= 0)
);

CREATE INDEX IF NOT EXISTS idx_transaction_items_tx_id ON transaction_items(transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_items_product_id ON transaction_items(product_id);

-- 7. EXPENSES (PENGELUARAN OPERASIONAL HARIAN)
CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(60) NOT NULL CHECK (
        category IN ('Bahan Baku Darurat', 'Utilitas (Listrik/Air/Gas)', 'Gaji Harian', 'Es Batu & Kemasan', 'Operasional Lainnya')
    ),
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    paid_from_drawer BOOLEAN NOT NULL DEFAULT TRUE,
    shift_id TEXT REFERENCES shifts(id) ON DELETE SET NULL,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_shift_id ON expenses(shift_id);


-- 8. RAW MATERIALS (STOK BAHAN BAKU: GRAM / ML / PCS)
CREATE TABLE IF NOT EXISTS raw_materials (
    id TEXT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    unit VARCHAR(20) NOT NULL CHECK (unit IN ('gram', 'ml', 'pcs')),
    stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    min_stock NUMERIC(12, 2) NOT NULL DEFAULT 100,
    yield_note TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. MATERIAL LOGS (KALIBRASI ESPRESSO, KONSUM BARISTA, RESTOCK, WASTE)
CREATE TABLE IF NOT EXISTS material_logs (
    id TEXT PRIMARY KEY,
    material_id TEXT NOT NULL REFERENCES raw_materials(id) ON DELETE CASCADE,
    material_name VARCHAR(150) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    type VARCHAR(30) NOT NULL CHECK (type IN ('KALIBRASI', 'KONSUM_BARISTA', 'RESTOCK', 'WASTE')),
    amount NUMERIC(12, 2) NOT NULL,
    dose_gram NUMERIC(10, 2),
    yield_output NUMERIC(10, 2),
    brew_seconds INTEGER,
    cashier_name VARCHAR(100) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_material_logs_created_at ON material_logs(created_at DESC);
