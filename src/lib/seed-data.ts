import { SHOP_CONFIG } from './config';
import { toLocalDateKey } from './format';
import { hashPassword } from './password';
import {
  Expense,
  ExpenseCategory,
  OpenBill,
  OrderType,
  PaymentMethod,
  PosDatabaseState,
  MaterialLog,
  Product,
  RawMaterial,
  Shift,
  StaffUser,
  Transaction,
  TransactionItem,
} from './types';

export function createSeedRawMaterials(): RawMaterial[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'mat-blend-5050',
      name: 'Espresso Beans Blend 50:50',
      unit: 'gram',
      stock: 3000,
      minStock: 500,
      yieldNote: '18g per cup (Iced Coffee susu kecuali Gula Aren)',
      updatedAt: nowIso,
    },
    {
      id: 'mat-blend-7030',
      name: 'Espresso Beans Blend 70:30',
      unit: 'gram',
      stock: 3000,
      minStock: 500,
      yieldNote: '18g hot/americano/montblanc/dirty · 20g cold brew',
      updatedAt: nowIso,
    },
    {
      id: 'mat-robusta',
      name: 'Espresso Beans Full Robusta',
      unit: 'gram',
      stock: 2000,
      minStock: 400,
      yieldNote: '18g per cup (Khusus Kopi Susu Gula Aren)',
      updatedAt: nowIso,
    },
    {
      id: 'mat-v60',
      name: 'Biji Kopi Manual Brew V60',
      unit: 'gram',
      stock: 1000,
      minStock: 200,
      yieldNote: '15g per sajian V60',
      updatedAt: nowIso,
    },
    {
      id: 'mat-grandairy',
      name: 'Susu Grandairy (Iced)',
      unit: 'ml',
      stock: 12000,
      minStock: 2000,
      yieldNote: '100ml per cup Iced',
      updatedAt: nowIso,
    },
    {
      id: 'mat-greenfields',
      name: 'Susu Greenfields (Hot)',
      unit: 'ml',
      stock: 6000,
      minStock: 1000,
      yieldNote: '130ml per cup Hot',
      updatedAt: nowIso,
    },
    {
      id: 'mat-creamer',
      name: 'Creamer Bubuk',
      unit: 'gram',
      stock: 2000,
      minStock: 400,
      yieldNote: '20g per cup Iced',
      updatedAt: nowIso,
    },
    {
      id: 'mat-aren',
      name: 'Gula Aren Cair (2L)',
      unit: 'ml',
      stock: 2000,
      minStock: 400,
      yieldNote: '15ml per cup Gula Aren (1kg gula -> 2L cair)',
      updatedAt: nowIso,
    },
    {
      id: 'mat-choco',
      name: 'Choco Powder',
      unit: 'gram',
      stock: 1000,
      minStock: 200,
      yieldNote: '15g per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-matcha',
      name: 'Matcha Powder',
      unit: 'gram',
      stock: 1000,
      minStock: 200,
      yieldNote: '15g per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-redvelvet',
      name: 'Red Velvet Powder',
      unit: 'gram',
      stock: 1000,
      minStock: 200,
      yieldNote: '15g per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-osmanthus',
      name: 'Osmanthus Drip',
      unit: 'ml',
      stock: 760,
      minStock: 150,
      yieldNote: '15ml per cup (760ml/botol)',
      updatedAt: nowIso,
    },
    {
      id: 'mat-sunquick',
      name: 'Sunquick Orange',
      unit: 'ml',
      stock: 840,
      minStock: 150,
      yieldNote: '15ml per cup Mont Blanc / Citrus',
      updatedAt: nowIso,
    },
    {
      id: 'mat-syrup-butterscotch',
      name: 'Syrup Butterscotch',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '15ml per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-syrup-caramel',
      name: 'Syrup Salted Caramel',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '15ml Salted Caramel / 10ml Strawberry Candy Tea',
      updatedAt: nowIso,
    },
    {
      id: 'mat-syrup-vanilla',
      name: 'Syrup Vanilla',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '15ml per cup Iced Coffee Vanilla',
      updatedAt: nowIso,
    },
    {
      id: 'mat-syrup-peach',
      name: 'Syrup Peach',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '15ml per cup Americano / Cold Brew Peach',
      updatedAt: nowIso,
    },
    {
      id: 'mat-syrup-lychee',
      name: 'Syrup Lychee',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '25ml per cup Lychee Tea',
      updatedAt: nowIso,
    },
    {
      id: 'mat-strawberry',
      name: 'Strawberry Puree / Syrup',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '15ml per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-cranberry',
      name: 'Jus Cranberry',
      unit: 'ml',
      stock: 946,
      minStock: 200,
      yieldNote: '35ml Cold Brew Berry / 50ml Reramu Senja',
      updatedAt: nowIso,
    },
    {
      id: 'mat-salted-foam',
      name: 'Salted Foam Powder',
      unit: 'gram',
      stock: 1000,
      minStock: 200,
      yieldNote: '15g per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-tea',
      name: 'Teh Dasar (Java / Base Tea)',
      unit: 'ml',
      stock: 5000,
      minStock: 1000,
      yieldNote: '100-150ml per cup Tea Series',
      updatedAt: nowIso,
    },
    {
      id: 'mat-lemon',
      name: 'Lemon / Citrus Extract',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '25-30ml per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-rempah',
      name: 'Racikan Rempah (Jahe, Lemon, Kayu Manis)',
      unit: 'gram',
      stock: 1000,
      minStock: 200,
      yieldNote: '17g per cup Reramu Rempah',
      updatedAt: nowIso,
    },
    {
      id: 'mat-cup',
      name: 'Cup + Tutup + Sedotan',
      unit: 'pcs',
      stock: 500,
      minStock: 100,
      yieldNote: '1 set per minuman (Rp800)',
      updatedAt: nowIso,
    },
    {
      id: 'mat-ice',
      name: 'Es Batu Polar',
      unit: 'gram',
      stock: 10000,
      minStock: 2000,
      yieldNote: '111g per cup Iced (Rp200)',
      updatedAt: nowIso,
    },
  ];
}

export function createSeedMaterialLogs(): MaterialLog[] {
  const now = new Date();
  return [
    {
      id: 'mlog-seed-1',
      materialId: 'mat-blend-5050',
      materialName: 'Espresso Beans Blend 50:50',
      unit: 'gram',
      type: 'KALIBRASI',
      amount: 36,
      doseGram: 18,
      yieldOutput: 36,
      brewSeconds: 28,
      cashierName: SHOP_CONFIG.defaultCashier,
      notes: 'Kalibrasi pagi Blend 50:50 (18g -> 36ml, 28 dtk, balanced)',
      createdAt: new Date(now.getTime() - 120 * 60 * 1000).toISOString(),
    },
  ];
}

export function createSeedStaffUsers(): StaffUser[] {
  const nowIso = new Date().toISOString();
  const ownerUsername = (process.env.OWNER_USERNAME || 'owner').trim().toLowerCase();
  const ownerPass = process.env.OWNER_PASSWORD || 'reramu-owner';
  const kasirUsername = (process.env.KASIR_USERNAME || 'kasir').trim().toLowerCase();
  const kasirPass = process.env.KASIR_PASSWORD || 'reramu-kasir';

  return [
    {
      id: 'staff-owner-1',
      username: ownerUsername,
      displayName: 'Owner Reramu',
      role: 'OWNER',
      passwordHash: hashPassword(ownerPass),
      isActive: true,
      createdAt: nowIso,
    },
    {
      id: 'staff-kasir-1',
      username: kasirUsername,
      displayName: SHOP_CONFIG.defaultCashier,
      role: 'KASIR',
      passwordHash: hashPassword(kasirPass),
      isActive: true,
      createdAt: nowIso,
    },
    {
      id: 'staff-kasir-2',
      username: 'nadia',
      displayName: 'Nadia Kusuma',
      role: 'KASIR',
      passwordHash: hashPassword('reramu-kasir'),
      isActive: true,
      createdAt: nowIso,
    },
  ];
}

export function createSeedOpenBills(shiftId: string | null): OpenBill[] {
  const now = new Date();
  const t1 = new Date(now.getTime() - 25 * 60 * 1000).toISOString();
  const t2 = new Date(now.getTime() - 12 * 60 * 1000).toISOString();

  return [
    {
      id: 'bill-seed-1',
      billNumber: 'BILL-001',
      customerName: 'Pak Dimas',
      orderType: 'Dine-in',
      tableNumber: 'Meja 03',
      items: [
        {
          cartId: 'seed-bill-1-a',
          productId: 'prod-1',
          productName: 'Kopi Susu Gula Aren (Iced)',
          category: 'Coffee',
          basePrice: 21000,
          modifierExtraPrice: 0,
          unitPrice: 21000,
          unitHpp: 5925,
          quantity: 2,
          modifiers: {
            temperature: 'Ice',
            size: 'Regular',
            sugar: 'Normal Sugar',
            milk: 'Fresh Milk',
            note: '',
          },
          modifierSummary: 'Ice · Regular · Normal Sugar · Fresh Milk',
        },
        {
          cartId: 'seed-bill-1-b',
          productId: 'prod-15',
          productName: 'Mont Blanc (Iced)',
          category: 'Coffee',
          basePrice: 24000,
          modifierExtraPrice: 0,
          unitPrice: 24000,
          unitHpp: 6945,
          quantity: 1,
          modifiers: {
            temperature: 'Ice',
            size: 'Regular',
            sugar: 'Normal Sugar',
            milk: 'Fresh Milk',
            note: '',
          },
          modifierSummary: 'Ice · Regular · Normal Sugar · Fresh Milk',
        },
      ],
      discountCode: '',
      discountAmount: 0,
      cashierName: SHOP_CONFIG.defaultCashier,
      shiftId,
      createdAt: t1,
      updatedAt: t1,
    },
    {
      id: 'bill-seed-2',
      billNumber: 'BILL-002',
      customerName: 'Mba Tari',
      orderType: 'Dine-in',
      tableNumber: 'Meja 05',
      items: [
        {
          cartId: 'seed-bill-2-a',
          productId: 'prod-24',
          productName: 'Matcha Latte (Iced)',
          category: 'Non-Coffee',
          basePrice: 20000,
          modifierExtraPrice: 0,
          unitPrice: 20000,
          unitHpp: 5745,
          quantity: 1,
          modifiers: {
            temperature: 'Ice',
            size: 'Regular',
            sugar: 'Less Sugar',
            milk: 'Fresh Milk',
            note: '',
          },
          modifierSummary: 'Ice · Regular · Less Sugar · Fresh Milk',
        },
        {
          cartId: 'seed-bill-2-b',
          productId: 'prod-34',
          productName: 'Reramu Rempah',
          category: 'Non-Coffee',
          basePrice: 20000,
          modifierExtraPrice: 0,
          unitPrice: 20000,
          unitHpp: 3500,
          quantity: 1,
          modifiers: {
            temperature: 'Ice',
            size: 'Regular',
            sugar: 'Normal Sugar',
            milk: 'Fresh Milk',
            note: '',
          },
          modifierSummary: 'Ice · Regular · Normal Sugar',
        },
      ],
      discountCode: '',
      discountAmount: 0,
      cashierName: SHOP_CONFIG.defaultCashier,
      shiftId,
      createdAt: t2,
      updatedAt: t2,
    },
  ];
}

export function createSeedProducts(): Product[] {
  return [
    // ==================== COFFEE BASED (23 MENU) ====================
    {
      id: 'prod-1',
      sku: 'COF-001',
      name: 'Kopi Susu Gula Aren (Iced)',
      category: 'Coffee',
      price: 21000,
      hpp: 5925,
      recipe: [
        { id: 'rec-1', materialId: 'mat-robusta', name: 'Full Robusta (18g)', qty: '18 gr', usageQty: 18, cost: 1800 },
        { id: 'rec-2', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-3', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-4', materialId: 'mat-aren', name: 'Gula Aren Cair (15ml)', qty: '15 ml', usageQty: 15, cost: 375 },
        { id: 'rec-5', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-6', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 50,
      minStock: 10,
      artworkKey: 'aren-latte',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-2',
      sku: 'COF-002',
      name: 'Kopi Susu Butterscotch (Iced)',
      category: 'Coffee',
      price: 24000,
      hpp: 9075,
      recipe: [
        { id: 'rec-7', materialId: 'mat-blend-5050', name: 'Blend 50:50 (18g)', qty: '18 gr', usageQty: 18, cost: 3150 },
        { id: 'rec-8', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-9', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-10', materialId: 'mat-syrup-butterscotch', name: 'Syrup Butterscotch (15ml)', qty: '15 ml', usageQty: 15, cost: 1350 },
        { id: 'rec-11', materialId: 'mat-salted-foam', name: 'Salted Foam Powder (15g)', qty: '15 gr', usageQty: 15, cost: 825 },
        { id: 'rec-12', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-13', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 50,
      minStock: 10,
      artworkKey: 'butterscotch',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-3',
      sku: 'COF-003',
      name: 'Kopi Susu Chocolate (Iced)',
      category: 'Coffee',
      price: 22000,
      hpp: 8385,
      recipe: [
        { id: 'rec-14', materialId: 'mat-blend-5050', name: 'Blend 50:50 (18g)', qty: '18 gr', usageQty: 18, cost: 3150 },
        { id: 'rec-15', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-16', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-17', materialId: 'mat-choco', name: 'Choco Powder (15g)', qty: '15 gr', usageQty: 15, cost: 1485 },
        { id: 'rec-18', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-19', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 50,
      minStock: 10,
      artworkKey: 'choco-coffee',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-4',
      sku: 'COF-004',
      name: 'Salted Caramel (Iced)',
      category: 'Coffee',
      price: 24000,
      hpp: 8250,
      recipe: [
        { id: 'rec-20', materialId: 'mat-blend-5050', name: 'Blend 50:50 (18g)', qty: '18 gr', usageQty: 18, cost: 3150 },
        { id: 'rec-21', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-22', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-23', materialId: 'mat-syrup-caramel', name: 'Syrup Salted Caramel (15ml)', qty: '15 ml', usageQty: 15, cost: 1350 },
        { id: 'rec-24', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-25', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 50,
      minStock: 10,
      artworkKey: 'caramel',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-5',
      sku: 'COF-005',
      name: 'Iced Coffee Vanilla',
      category: 'Coffee',
      price: 24000,
      hpp: 8250,
      recipe: [
        { id: 'rec-26', materialId: 'mat-blend-5050', name: 'Blend 50:50 (18g)', qty: '18 gr', usageQty: 18, cost: 3150 },
        { id: 'rec-27', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-28', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-29', materialId: 'mat-syrup-vanilla', name: 'Syrup Vanilla (15ml)', qty: '15 ml', usageQty: 15, cost: 1350 },
        { id: 'rec-30', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-31', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 50,
      minStock: 10,
      artworkKey: 'vanilla',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-6',
      sku: 'COF-006',
      name: 'Americano (Iced)',
      category: 'Coffee',
      price: 18000,
      hpp: 4420,
      recipe: [
        { id: 'rec-32', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-33', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-34', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 60,
      minStock: 12,
      artworkKey: 'americano',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-7',
      sku: 'COF-007',
      name: 'Americano (Hot)',
      category: 'Coffee',
      price: 18000,
      hpp: 4220,
      recipe: [
        { id: 'rec-35', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-36', materialId: 'mat-cup', name: 'Cup + Tutup', qty: '1 pcs', usageQty: 1, cost: 800 },
      ],
      stock: 60,
      minStock: 12,
      artworkKey: 'americano',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-8',
      sku: 'COF-008',
      name: 'Americano Strawberry (Iced)',
      category: 'Coffee',
      price: 22000,
      hpp: 5320,
      recipe: [
        { id: 'rec-37', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-38', materialId: 'mat-strawberry', name: 'Strawberry Puree (15ml)', qty: '15 ml', usageQty: 15, cost: 900 },
        { id: 'rec-39', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-40', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'americano-fruit',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-9',
      sku: 'COF-009',
      name: 'Americano Osmanthus (Iced)',
      category: 'Coffee',
      price: 22000,
      hpp: 6591,
      recipe: [
        { id: 'rec-41', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-42', materialId: 'mat-osmanthus', name: 'Osmanthus Drip (15ml)', qty: '15 ml', usageQty: 15, cost: 2171 },
        { id: 'rec-43', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-44', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'osmanthus',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-10',
      sku: 'COF-010',
      name: 'Americano Peach (Iced)',
      category: 'Coffee',
      price: 22000,
      hpp: 5770,
      recipe: [
        { id: 'rec-45', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-46', materialId: 'mat-syrup-peach', name: 'Syrup Peach (15ml)', qty: '15 ml', usageQty: 15, cost: 1350 },
        { id: 'rec-47', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-48', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'lychee',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-11',
      sku: 'COF-011',
      name: 'Latte (Iced)',
      category: 'Coffee',
      price: 22000,
      hpp: 6900,
      recipe: [
        { id: 'rec-49', materialId: 'mat-blend-5050', name: 'Blend 50:50 (18g)', qty: '18 gr', usageQty: 18, cost: 3150 },
        { id: 'rec-50', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-51', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-52', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-53', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 50,
      minStock: 10,
      artworkKey: 'latte',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-12',
      sku: 'COF-012',
      name: 'Latte (Hot)',
      category: 'Coffee',
      price: 22000,
      hpp: 6820,
      recipe: [
        { id: 'rec-54', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-55', materialId: 'mat-greenfields', name: 'Susu Greenfields (130ml)', qty: '130 ml', usageQty: 130, cost: 2600 },
        { id: 'rec-56', materialId: 'mat-cup', name: 'Cup + Tutup', qty: '1 pcs', usageQty: 1, cost: 800 },
      ],
      stock: 50,
      minStock: 10,
      artworkKey: 'latte',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-13',
      sku: 'COF-013',
      name: 'Cappuccino (Iced)',
      category: 'Coffee',
      price: 22000,
      hpp: 6900,
      recipe: [
        { id: 'rec-57', materialId: 'mat-blend-5050', name: 'Blend 50:50 (18g)', qty: '18 gr', usageQty: 18, cost: 3150 },
        { id: 'rec-58', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-59', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-60', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-61', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 45,
      minStock: 10,
      artworkKey: 'latte',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-14',
      sku: 'COF-014',
      name: 'Cappuccino (Hot)',
      category: 'Coffee',
      price: 22000,
      hpp: 6820,
      recipe: [
        { id: 'rec-62', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-63', materialId: 'mat-greenfields', name: 'Susu Greenfields (130ml)', qty: '130 ml', usageQty: 130, cost: 2600 },
        { id: 'rec-64', materialId: 'mat-cup', name: 'Cup + Tutup', qty: '1 pcs', usageQty: 1, cost: 800 },
      ],
      stock: 45,
      minStock: 10,
      artworkKey: 'latte',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-15',
      sku: 'COF-015',
      name: 'Mont Blanc (Iced)',
      category: 'Coffee',
      price: 24000,
      hpp: 6945,
      recipe: [
        { id: 'rec-65', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-66', materialId: 'mat-sunquick', name: 'Sunquick Orange (15ml)', qty: '15 ml', usageQty: 15, cost: 1700 },
        { id: 'rec-67', materialId: 'mat-salted-foam', name: 'Salted Foam Powder (15g)', qty: '15 gr', usageQty: 15, cost: 825 },
        { id: 'rec-68', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-69', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 35,
      minStock: 8,
      artworkKey: 'montblanc',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-16',
      sku: 'COF-016',
      name: 'Dirty Latte (Iced)',
      category: 'Coffee',
      price: 24000,
      hpp: 7095,
      recipe: [
        { id: 'rec-70', materialId: 'mat-blend-7030', name: 'Blend 70:30 (18g)', qty: '18 gr', usageQty: 18, cost: 3420 },
        { id: 'rec-71', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-72', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-73', materialId: 'mat-aren', name: 'Gula Aren / Simple (5ml)', qty: '5 ml', usageQty: 5, cost: 125 },
        { id: 'rec-74', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
      ],
      stock: 35,
      minStock: 8,
      artworkKey: 'dirty-latte',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-17',
      sku: 'COF-017',
      name: 'Cold Brew (160ml)',
      category: 'Coffee',
      price: 20000,
      hpp: 4800,
      recipe: [
        { id: 'rec-75', materialId: 'mat-blend-7030', name: 'Blend 70:30 (20g)', qty: '20 gr', usageQty: 20, cost: 3800 },
        { id: 'rec-76', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-77', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 30,
      minStock: 8,
      artworkKey: 'coldbrew',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-18',
      sku: 'COF-018',
      name: 'Cold Brew Berry',
      category: 'Coffee',
      price: 22000,
      hpp: 6280,
      recipe: [
        { id: 'rec-78', materialId: 'mat-blend-7030', name: 'Blend 70:30 (20g)', qty: '20 gr', usageQty: 20, cost: 3800 },
        { id: 'rec-79', materialId: 'mat-cranberry', name: 'Jus Cranberry (35ml)', qty: '35 ml', usageQty: 35, cost: 1480 },
        { id: 'rec-80', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-81', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 30,
      minStock: 8,
      artworkKey: 'coldbrew',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-19',
      sku: 'COF-019',
      name: 'Cold Brew Stroberi',
      category: 'Coffee',
      price: 22000,
      hpp: 5700,
      recipe: [
        { id: 'rec-82', materialId: 'mat-blend-7030', name: 'Blend 70:30 (20g)', qty: '20 gr', usageQty: 20, cost: 3800 },
        { id: 'rec-83', materialId: 'mat-strawberry', name: 'Strawberry Puree (15ml)', qty: '15 ml', usageQty: 15, cost: 900 },
        { id: 'rec-84', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-85', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 30,
      minStock: 8,
      artworkKey: 'coldbrew',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-20',
      sku: 'COF-020',
      name: 'Cold Brew Lemon',
      category: 'Coffee',
      price: 22000,
      hpp: 6000,
      recipe: [
        { id: 'rec-86', materialId: 'mat-blend-7030', name: 'Blend 70:30 (20g)', qty: '20 gr', usageQty: 20, cost: 3800 },
        { id: 'rec-87', materialId: 'mat-lemon', name: 'Lemon Extract (25ml)', qty: '25 ml', usageQty: 25, cost: 1200 },
        { id: 'rec-88', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-89', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 30,
      minStock: 8,
      artworkKey: 'coldbrew',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-21',
      sku: 'COF-021',
      name: 'Cold Brew Osmanthus',
      category: 'Coffee',
      price: 22000,
      hpp: 6971,
      recipe: [
        { id: 'rec-90', materialId: 'mat-blend-7030', name: 'Blend 70:30 (20g)', qty: '20 gr', usageQty: 20, cost: 3800 },
        { id: 'rec-91', materialId: 'mat-osmanthus', name: 'Osmanthus Drip (15ml)', qty: '15 ml', usageQty: 15, cost: 2171 },
        { id: 'rec-92', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-93', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 30,
      minStock: 8,
      artworkKey: 'osmanthus',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-22',
      sku: 'COF-022',
      name: 'Cold Brew Peach',
      category: 'Coffee',
      price: 22000,
      hpp: 6150,
      recipe: [
        { id: 'rec-94', materialId: 'mat-blend-7030', name: 'Blend 70:30 (20g)', qty: '20 gr', usageQty: 20, cost: 3800 },
        { id: 'rec-95', materialId: 'mat-syrup-peach', name: 'Syrup Peach (15ml)', qty: '15 ml', usageQty: 15, cost: 1350 },
        { id: 'rec-96', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-97', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 30,
      minStock: 8,
      artworkKey: 'lychee',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-23',
      sku: 'COF-023',
      name: 'Manual Brew V60',
      category: 'Coffee',
      price: 29000,
      hpp: 6000,
      recipe: [
        { id: 'rec-98', materialId: 'mat-v60', name: 'Biji Kopi V60 (15g)', qty: '15 gr', usageQty: 15, cost: 5000 },
        { id: 'rec-99', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-100', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 25,
      minStock: 6,
      artworkKey: 'v60',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },

    // ==================== NON-COFFEE (6 MENU) ====================
    {
      id: 'prod-24',
      sku: 'NCF-001',
      name: 'Matcha Latte (Iced)',
      category: 'Non-Coffee',
      price: 20000,
      hpp: 5745,
      recipe: [
        { id: 'rec-101', materialId: 'mat-matcha', name: 'Matcha Powder (15g)', qty: '15 gr', usageQty: 15, cost: 1995 },
        { id: 'rec-102', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-103', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-104', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-105', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'matcha',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-25',
      sku: 'NCF-002',
      name: 'Matcha Latte (Hot)',
      category: 'Non-Coffee',
      price: 20000,
      hpp: 5395,
      recipe: [
        { id: 'rec-106', materialId: 'mat-matcha', name: 'Matcha Powder (15g)', qty: '15 gr', usageQty: 15, cost: 1995 },
        { id: 'rec-107', materialId: 'mat-greenfields', name: 'Susu Greenfields (130ml)', qty: '130 ml', usageQty: 130, cost: 2600 },
        { id: 'rec-108', materialId: 'mat-cup', name: 'Cup + Tutup', qty: '1 pcs', usageQty: 1, cost: 800 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'matcha',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-26',
      sku: 'NCF-003',
      name: 'Chocolate (Iced)',
      category: 'Non-Coffee',
      price: 18000,
      hpp: 5235,
      recipe: [
        { id: 'rec-109', materialId: 'mat-choco', name: 'Choco Powder (15g)', qty: '15 gr', usageQty: 15, cost: 1485 },
        { id: 'rec-110', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-111', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-112', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-113', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 45,
      minStock: 10,
      artworkKey: 'chocolate',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-27',
      sku: 'NCF-004',
      name: 'Chocolate (Hot)',
      category: 'Non-Coffee',
      price: 18000,
      hpp: 4885,
      recipe: [
        { id: 'rec-114', materialId: 'mat-choco', name: 'Choco Powder (15g)', qty: '15 gr', usageQty: 15, cost: 1485 },
        { id: 'rec-115', materialId: 'mat-greenfields', name: 'Susu Greenfields (130ml)', qty: '130 ml', usageQty: 130, cost: 2600 },
        { id: 'rec-116', materialId: 'mat-cup', name: 'Cup + Tutup', qty: '1 pcs', usageQty: 1, cost: 800 },
      ],
      stock: 45,
      minStock: 10,
      artworkKey: 'chocolate',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-28',
      sku: 'NCF-005',
      name: 'Red Velvet (Iced)',
      category: 'Non-Coffee',
      price: 18000,
      hpp: 5235,
      recipe: [
        { id: 'rec-117', materialId: 'mat-redvelvet', name: 'Red Velvet Powder (15g)', qty: '15 gr', usageQty: 15, cost: 1485 },
        { id: 'rec-118', materialId: 'mat-grandairy', name: 'Susu Grandairy (100ml)', qty: '100 ml', usageQty: 100, cost: 1750 },
        { id: 'rec-119', materialId: 'mat-creamer', name: 'Creamer Bubuk (20g)', qty: '20 gr', usageQty: 20, cost: 1000 },
        { id: 'rec-120', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-121', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'redvelvet',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-29',
      sku: 'NCF-006',
      name: 'Red Velvet (Hot)',
      category: 'Non-Coffee',
      price: 18000,
      hpp: 4885,
      recipe: [
        { id: 'rec-122', materialId: 'mat-redvelvet', name: 'Red Velvet Powder (15g)', qty: '15 gr', usageQty: 15, cost: 1485 },
        { id: 'rec-123', materialId: 'mat-greenfields', name: 'Susu Greenfields (130ml)', qty: '130 ml', usageQty: 130, cost: 2600 },
        { id: 'rec-124', materialId: 'mat-cup', name: 'Cup + Tutup', qty: '1 pcs', usageQty: 1, cost: 800 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'redvelvet',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },

    // ==================== TEA BASED & SIGNATURE (8 MENU -> Non-Coffee) ====================
    {
      id: 'prod-30',
      sku: 'TEA-001',
      name: 'Osmanthus Tea (Iced)',
      category: 'Non-Coffee',
      price: 18000,
      hpp: 3671,
      recipe: [
        { id: 'rec-125', materialId: 'mat-tea', name: 'Teh Dasar (100ml)', qty: '100 ml', usageQty: 100, cost: 500 },
        { id: 'rec-126', materialId: 'mat-osmanthus', name: 'Osmanthus Drip (15ml)', qty: '15 ml', usageQty: 15, cost: 2171 },
        { id: 'rec-127', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-128', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'osmanthus',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-31',
      sku: 'TEA-002',
      name: 'Lychee Tea (Iced)',
      category: 'Non-Coffee',
      price: 17000,
      hpp: 3750,
      recipe: [
        { id: 'rec-129', materialId: 'mat-tea', name: 'Teh Dasar (100ml)', qty: '100 ml', usageQty: 100, cost: 500 },
        { id: 'rec-130', materialId: 'mat-syrup-lychee', name: 'Syrup Lychee (25ml)', qty: '25 ml', usageQty: 25, cost: 2250 },
        { id: 'rec-131', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-132', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'lychee',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-32',
      sku: 'TEA-003',
      name: 'Lemon Tea (Iced)',
      category: 'Non-Coffee',
      price: 17000,
      hpp: 3150,
      recipe: [
        { id: 'rec-133', materialId: 'mat-tea', name: 'Teh Dasar (100ml)', qty: '100 ml', usageQty: 100, cost: 500 },
        { id: 'rec-134', materialId: 'mat-lemon', name: 'Lemon Extract (30ml)', qty: '30 ml', usageQty: 30, cost: 1650 },
        { id: 'rec-135', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-136', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'lemon',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-33',
      sku: 'TEA-004',
      name: 'Java Tea (Iced)',
      category: 'Non-Coffee',
      price: 15000,
      hpp: 1800,
      recipe: [
        { id: 'rec-137', materialId: 'mat-tea', name: 'Teh Dasar Java (150ml)', qty: '150 ml', usageQty: 150, cost: 800 },
        { id: 'rec-138', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-139', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 50,
      minStock: 10,
      artworkKey: 'tea',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-34',
      sku: 'TEA-005',
      name: 'Reramu Rempah',
      category: 'Non-Coffee',
      price: 20000,
      hpp: 3500,
      recipe: [
        { id: 'rec-140', materialId: 'mat-tea', name: 'Teh Dasar (100ml)', qty: '100 ml', usageQty: 100, cost: 800 },
        { id: 'rec-141', materialId: 'mat-rempah', name: 'Racikan Rempah (Jahe, Lemon, Kayu Manis)', qty: '17 gr', usageQty: 17, cost: 1700 },
        { id: 'rec-142', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-143', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 35,
      minStock: 8,
      artworkKey: 'rempah',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-35',
      sku: 'TEA-006',
      name: 'Reramu Senja',
      category: 'Non-Coffee',
      price: 20000,
      hpp: 4000,
      recipe: [
        { id: 'rec-144', materialId: 'mat-tea', name: 'Teh Dasar (100ml)', qty: '100 ml', usageQty: 100, cost: 800 },
        { id: 'rec-145', materialId: 'mat-cranberry', name: 'Jus Cranberry / Hibiscus (50ml)', qty: '50 ml', usageQty: 50, cost: 2200 },
        { id: 'rec-146', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-147', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 35,
      minStock: 8,
      artworkKey: 'senja',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-36',
      sku: 'TEA-007',
      name: 'Reramu Citrus',
      category: 'Non-Coffee',
      price: 20000,
      hpp: 3850,
      recipe: [
        { id: 'rec-148', materialId: 'mat-tea', name: 'Teh Dasar (100ml)', qty: '100 ml', usageQty: 100, cost: 800 },
        { id: 'rec-149', materialId: 'mat-sunquick', name: 'Sunquick & Citrus (18ml)', qty: '18 ml', usageQty: 18, cost: 2050 },
        { id: 'rec-150', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-151', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 35,
      minStock: 8,
      artworkKey: 'citrus',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-37',
      sku: 'TEA-008',
      name: 'Strawberry Candy Tea (Iced)',
      category: 'Non-Coffee',
      price: 18000,
      hpp: 3300,
      recipe: [
        { id: 'rec-152', materialId: 'mat-tea', name: 'Teh Dasar (100ml)', qty: '100 ml', usageQty: 100, cost: 500 },
        { id: 'rec-153', materialId: 'mat-strawberry', name: 'Strawberry Syrup (15ml)', qty: '15 ml', usageQty: 15, cost: 900 },
        { id: 'rec-154', materialId: 'mat-syrup-caramel', name: 'Salted Caramel Syrup (10ml)', qty: '10 ml', usageQty: 10, cost: 900 },
        { id: 'rec-155', materialId: 'mat-cup', name: 'Cup + Tutup + Sedotan', qty: '1 pcs', usageQty: 1, cost: 800 },
        { id: 'rec-156', materialId: 'mat-ice', name: 'Es Batu Polar', qty: '111 gr', usageQty: 111, cost: 200 },
      ],
      stock: 40,
      minStock: 10,
      artworkKey: 'strawberry',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
  ];
}

// Deterministic PRNG so mock history stays stable across cold starts
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSeedDatabase(): PosDatabaseState {
  const products = createSeedProducts();
  const now = new Date();
  const rand = mulberry32(20261203);

  const shifts: Shift[] = [];
  const transactions: Transaction[] = [];
  const expenses: Expense[] = [];

  const cashiers = ['Raka Pratama', 'Nadia Kusuma'];
  const paymentPool: PaymentMethod[] = ['QRIS', 'QRIS', 'Tunai', 'Tunai', 'Kartu'];
  const tables = ['Meja 01', 'Meja 02', 'Meja 03', 'Meja 04', 'Meja 05', 'Bar 01', 'Outdoor 01'];
  const sellableProducts = products.filter((p) => p.isAvailable);

  // Weighted product picks so Top 5 has clear leaders among Reramu Coffee House signature & core drinks
  const weightedPool: Product[] = [
    ...Array(6).fill(sellableProducts[0]),  // Kopi Susu Gula Aren (Iced)
    ...Array(4).fill(sellableProducts[1]),  // Kopi Susu Butterscotch (Iced)
    ...Array(4).fill(sellableProducts[5]),  // Americano (Iced)
    ...Array(3).fill(sellableProducts[10]), // Latte (Iced)
    ...Array(3).fill(sellableProducts[14]), // Mont Blanc (Iced)
    ...Array(3).fill(sellableProducts[23]), // Matcha Latte (Iced)
    ...Array(2).fill(sellableProducts[25]), // Chocolate (Iced)
    ...Array(2).fill(sellableProducts[33]), // Reramu Rempah
    ...Array(2).fill(sellableProducts[36]), // Strawberry Candy Tea (Iced)
    ...sellableProducts,
  ].filter(Boolean);

  let txCounter = 1001;

  // Generate 30 days of historical data (daysAgo = 29 down to 0)
  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    const dateKey = toLocalDateKey(dayDate);
    const isWeekend = dayDate.getDay() === 0 || dayDate.getDay() === 6;
    const isToday = daysAgo === 0;

    const shiftId = `shift-${dateKey}`;
    const cashier = cashiers[daysAgo % cashiers.length];
    const openingCash = 500000;
    const openedAt = new Date(
      dayDate.getFullYear(),
      dayDate.getMonth(),
      dayDate.getDate(),
      7,
      45,
      0
    ).toISOString();

    let dayCashSales = 0;
    let dayCashExpenses = 0;

    const txCount = isToday
      ? 11
      : isWeekend
        ? 18 + Math.floor(rand() * 8)
        : 12 + Math.floor(rand() * 6);

    for (let i = 0; i < txCount; i++) {
      const hour = isToday
        ? 8 + Math.floor((i / txCount) * Math.max(2, now.getHours() - 8 || 5))
        : 8 + Math.floor(rand() * 13);
      const minute = Math.floor(rand() * 60);
      const txTime = new Date(
        dayDate.getFullYear(),
        dayDate.getMonth(),
        dayDate.getDate(),
        Math.min(hour, 21),
        minute,
        Math.floor(rand() * 50)
      );

      const itemCount = 1 + Math.floor(rand() * 3);
      const items: TransactionItem[] = [];

      for (let j = 0; j < itemCount; j++) {
        const picked = weightedPool[Math.floor(rand() * weightedPool.length)];
        const qty = rand() > 0.78 ? 2 : 1;
        const isDrink = picked.supportsDrinkModifiers;
        const isLarge = isDrink && rand() > 0.72;
        const isMilkDrink =
          picked.name.includes('Latte') ||
          picked.name.includes('Cappuccino') ||
          picked.name.includes('Kopi Susu') ||
          picked.name.includes('Chocolate') ||
          picked.name.includes('Red Velvet') ||
          picked.name.includes('Caramel') ||
          picked.name.includes('Vanilla');
        const isOat = isDrink && isMilkDrink && rand() > 0.8;
        const isIce = !isDrink ? false : !picked.name.includes('(Hot)');

        const extraPrice = (isLarge ? 5000 : 0) + (isOat ? 8000 : 0);
        const extraHpp = (isLarge ? 1800 : 0) + (isOat ? 4200 : 0);
        const unitPrice = picked.price + extraPrice;
        const unitHpp = picked.hpp + extraHpp;

        const modSummary = isDrink
          ? `${isIce ? 'Ice' : 'Hot'} · ${isLarge ? 'Large' : 'Regular'} · ${
              rand() > 0.65 ? 'Less Sugar' : 'Normal Sugar'
            }${isOat ? ' · Oat Milk' : isMilkDrink ? ' · Fresh Milk' : ''}`
          : 'Regular';

        items.push({
          id: `txi-${txCounter}-${j + 1}`,
          productId: picked.id,
          productName: picked.name,
          category: picked.category,
          quantity: qty,
          unitPrice,
          unitHpp,
          modifierSummary: modSummary,
          modifiers: {
            temperature: isIce ? 'Ice' : 'Hot',
            size: isLarge ? 'Large' : 'Regular',
            sugar: 'Normal Sugar',
            milk: isOat ? 'Oat Milk' : 'Fresh Milk',
            note: '',
          },
          lineTotal: unitPrice * qty,
          lineHpp: unitHpp * qty,
        });
      }

      const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
      const totalHpp = items.reduce((s, it) => s + it.lineHpp, 0);
      const hasDiscount = rand() > 0.85 && subtotal >= 40000;
      const discountAmount = hasDiscount ? Math.round(subtotal * 0.1) : 0;
      const discountedBase = Math.max(0, subtotal - discountAmount);
      const taxAmount = Math.round(discountedBase * SHOP_CONFIG.taxRate);
      const grandTotal = discountedBase + taxAmount;

      const paymentMethod = paymentPool[Math.floor(rand() * paymentPool.length)];
      const orderType: OrderType = rand() > 0.35 ? 'Dine-in' : 'Takeaway';
      const tableNumber =
        orderType === 'Dine-in' ? tables[Math.floor(rand() * tables.length)] : '';

      const isRefunded = daysAgo === 2 && i === 3;
      const amountPaid =
        paymentMethod === 'Tunai'
          ? Math.ceil(grandTotal / 50000) * 50000
          : grandTotal;
      const changeAmount = paymentMethod === 'Tunai' ? amountPaid - grandTotal : 0;

      if (paymentMethod === 'Tunai' && !isRefunded) {
        dayCashSales += grandTotal;
      }

      transactions.push({
        id: `tx-${txCounter}`,
        invoiceNumber: `INV-${dateKey.replaceAll('-', '')}-${String(txCounter).slice(-4)}`,
        shiftId,
        cashierName: cashier,
        orderType,
        tableNumber,
        items,
        subtotal,
        discountCode: hasDiscount ? 'KOPI10' : '',
        discountAmount,
        taxRate: SHOP_CONFIG.taxRate,
        taxAmount,
        grandTotal,
        totalHpp,
        paymentMethod,
        amountPaid,
        changeAmount,
        paymentRef: paymentMethod === 'Kartu' ? 'EDC-4821' : paymentMethod === 'QRIS' ? 'QRIS-OK' : undefined,
        status: isRefunded ? 'REFUNDED' : 'COMPLETED',
        refundReason: isRefunded ? 'Salah input pesanan oleh kasir' : undefined,
        refundedAt: isRefunded ? txTime.toISOString() : undefined,
        createdAt: txTime.toISOString(),
      });

      txCounter++;
    }

    const dailyExpenseTemplates: Array<{
      title: string;
      category: ExpenseCategory;
      amount: number;
      drawer: boolean;
    }> = [
      { title: 'Beli Es Batu Polar (4 Karung)', category: 'Es Batu & Kemasan', amount: 36000, drawer: true },
      { title: 'Susu Grandairy / Greenfields Tambahan', category: 'Bahan Baku Darurat', amount: 115000, drawer: true },
      { title: 'Gaji Harian Barista (2 Orang)', category: 'Gaji Harian', amount: 280000, drawer: false },
      { title: 'Token Listrik & Air Harian', category: 'Utilitas (Listrik/Air/Gas)', amount: 95000, drawer: false },
    ];

    const expCount = isToday ? 2 : 2 + (daysAgo % 2);
    for (let e = 0; e < expCount; e++) {
      const tpl = dailyExpenseTemplates[(daysAgo + e) % dailyExpenseTemplates.length];
      if (tpl.drawer) {
        dayCashExpenses += tpl.amount;
      }
      expenses.push({
        id: `exp-${dateKey}-${e + 1}`,
        title: tpl.title,
        category: tpl.category,
        amount: tpl.amount,
        paidFromDrawer: tpl.drawer,
        shiftId,
        expenseDate: dateKey,
        notes: tpl.drawer ? 'Diambil dari laci kasir' : 'Transfer / Kas Pusat',
        createdAt: new Date(
          dayDate.getFullYear(),
          dayDate.getMonth(),
          dayDate.getDate(),
          11 + e * 2,
          15,
          0
        ).toISOString(),
      });
    }

    const expectedCash = openingCash + dayCashSales - dayCashExpenses;
    if (isToday) {
      shifts.push({
        id: shiftId,
        cashierName: SHOP_CONFIG.defaultCashier,
        openedAt,
        openingCash,
        expectedCash,
        status: 'OPEN',
        notes: 'Shift pagi aktif',
      });
    } else {
      const variance = daysAgo % 5 === 0 ? -5000 : daysAgo % 7 === 0 ? 3000 : 0;
      shifts.push({
        id: shiftId,
        cashierName: cashier,
        openedAt,
        closedAt: new Date(
          dayDate.getFullYear(),
          dayDate.getMonth(),
          dayDate.getDate(),
          22,
          5,
          0
        ).toISOString(),
        openingCash,
        expectedCash,
        actualCash: expectedCash + variance,
        cashVariance: variance,
        status: 'CLOSED',
        notes: variance === 0 ? 'Rekonsiliasi kas pas' : 'Selisih minor uang kembalian',
      });
    }
  }

  transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  expenses.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  shifts.sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime());

  const activeShift = shifts.find((s) => s.status === 'OPEN') ?? null;

  return {
    products,
    transactions,
    expenses,
    shifts,
    openBills: createSeedOpenBills(activeShift ? activeShift.id : null),
    staffUsers: createSeedStaffUsers(),
    rawMaterials: createSeedRawMaterials(),
    materialLogs: createSeedMaterialLogs(),
  };
}
