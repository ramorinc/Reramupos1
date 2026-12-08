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
      id: 'mat-beans',
      name: 'Espresso Beans (House Blend)',
      unit: 'gram',
      stock: 2000,
      minStock: 300,
      yieldNote: '18g beans → 36ml/g espresso (rasio 1:2)',
      updatedAt: nowIso,
    },
    {
      id: 'mat-gayo',
      name: 'Biji Kopi V60 Gayo Specialty',
      unit: 'gram',
      stock: 1000,
      minStock: 200,
      yieldNote: '16g beans → 240ml filter V60',
      updatedAt: nowIso,
    },
    {
      id: 'mat-milk',
      name: 'Fresh Milk UHT',
      unit: 'ml',
      stock: 6000,
      minStock: 1000,
      yieldNote: '140–180ml per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-oat',
      name: 'Oat Milk Barista',
      unit: 'ml',
      stock: 2000,
      minStock: 500,
      yieldNote: 'Pengganti susu untuk modifier Oat Milk',
      updatedAt: nowIso,
    },
    {
      id: 'mat-aren',
      name: 'Gula Aren Cair',
      unit: 'ml',
      stock: 1500,
      minStock: 300,
      yieldNote: '25ml per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-caramel',
      name: 'Vanilla & Caramel Sauce',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '30ml per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-matcha',
      name: 'Uji Matcha Powder Ceremonial',
      unit: 'gram',
      stock: 500,
      minStock: 100,
      yieldNote: '6g per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-cocoa',
      name: 'Belgian Cocoa Ganache',
      unit: 'gram',
      stock: 1000,
      minStock: 200,
      yieldNote: '35g per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-yuzu',
      name: 'Yuzu Puree & Syrup',
      unit: 'ml',
      stock: 1000,
      minStock: 200,
      yieldNote: '30ml per cup',
      updatedAt: nowIso,
    },
    {
      id: 'mat-croissant',
      name: 'Dough Croissant French Butter',
      unit: 'pcs',
      stock: 30,
      minStock: 8,
      yieldNote: '1 pcs per porsi',
      updatedAt: nowIso,
    },
    {
      id: 'mat-pain',
      name: 'Pastry Dough Pain au Chocolat',
      unit: 'pcs',
      stock: 20,
      minStock: 6,
      yieldNote: '1 pcs per porsi',
      updatedAt: nowIso,
    },
    {
      id: 'mat-cheese',
      name: 'Basque Cheesecake (Slice)',
      unit: 'pcs',
      stock: 12,
      minStock: 4,
      yieldNote: '1 slice per porsi',
      updatedAt: nowIso,
    },
    {
      id: 'mat-pasta',
      name: 'Fettuccine + Truffle Cream',
      unit: 'gram',
      stock: 3000,
      minStock: 600,
      yieldNote: '220g per porsi',
      updatedAt: nowIso,
    },
    {
      id: 'mat-katsu',
      name: 'Fillet Ayam Katsu',
      unit: 'pcs',
      stock: 25,
      minStock: 6,
      yieldNote: '1 pcs per porsi',
      updatedAt: nowIso,
    },
    {
      id: 'mat-cup',
      name: 'Cup + Lid + Sedotan',
      unit: 'pcs',
      stock: 300,
      minStock: 50,
      yieldNote: '1 set per minuman',
      updatedAt: nowIso,
    },
  ];
}

export function createSeedMaterialLogs(): MaterialLog[] {
  const now = new Date();
  return [
    {
      id: 'mlog-seed-1',
      materialId: 'mat-beans',
      materialName: 'Espresso Beans (House Blend)',
      unit: 'gram',
      type: 'KALIBRASI',
      amount: 36,
      doseGram: 18,
      yieldOutput: 36,
      brewSeconds: 28,
      cashierName: SHOP_CONFIG.defaultCashier,
      notes: 'Kalibrasi pagi 2 shot (18g → 36ml, 28 dtk, balanced)',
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
          cartId: 'seed-c-1',
          productId: 'prod-1',
          productName: 'Kopi Susu Gula Aren',
          category: 'Coffee',
          basePrice: 26000,
          modifierExtraPrice: 0,
          unitPrice: 26000,
          unitHpp: 7900,
          quantity: 2,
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
          cartId: 'seed-c-2',
          productId: 'prod-9',
          productName: 'Butter Croissant',
          category: 'Snack',
          basePrice: 25000,
          modifierExtraPrice: 0,
          unitPrice: 25000,
          unitHpp: 9200,
          quantity: 1,
          modifiers: {
            temperature: 'Hot',
            size: 'Regular',
            sugar: 'Normal Sugar',
            milk: 'Fresh Milk',
            note: 'Hangatkan',
          },
          modifierSummary: '"Hangatkan"',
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
      customerName: 'Mba Sinta & Teman',
      orderType: 'Dine-in',
      tableNumber: 'Meja 05',
      items: [
        {
          cartId: 'seed-c-3',
          productId: 'prod-6',
          productName: 'Uji Matcha Latte',
          category: 'Non-Coffee',
          basePrice: 32000,
          modifierExtraPrice: 8000,
          unitPrice: 40000,
          unitHpp: 14800,
          quantity: 1,
          modifiers: {
            temperature: 'Ice',
            size: 'Regular',
            sugar: 'Less Sugar',
            milk: 'Oat Milk',
            note: '',
          },
          modifierSummary: 'Ice · Regular · Less Sugar · Oat Milk',
        },
        {
          cartId: 'seed-c-4',
          productId: 'prod-12',
          productName: 'Truffle Cream Pasta',
          category: 'Main Course',
          basePrice: 54000,
          modifierExtraPrice: 0,
          unitPrice: 54000,
          unitHpp: 21500,
          quantity: 1,
          modifiers: {
            temperature: 'Hot',
            size: 'Regular',
            sugar: 'Normal Sugar',
            milk: 'Fresh Milk',
            note: '',
          },
          modifierSummary: '',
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

function createSeedProducts(): Product[] {
  return [
    {
      id: 'prod-1',
      sku: 'COF-001',
      name: 'Kopi Susu Gula Aren',
      category: 'Coffee',
      price: 26000,
      hpp: 7900,
      recipe: [
        { id: 'ing-1', name: 'Espresso Double Shot (18g)', qty: '18 gr', cost: 3400, materialId: 'mat-beans', usageQty: 18 },
        { id: 'ing-2', name: 'Susu Fresh Milk', qty: '140 ml', cost: 2600, materialId: 'mat-milk', usageQty: 140 },
        { id: 'ing-3', name: 'Gula Aren Organik', qty: '25 ml', cost: 900, materialId: 'mat-aren', usageQty: 25 },
        { id: 'ing-4', name: 'Cup 14oz + Lid + Sedotan', qty: '1 set', cost: 1000, materialId: 'mat-cup', usageQty: 1 },
      ],
      stock: 64,
      minStock: 15,
      artworkKey: 'aren-latte',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-2',
      sku: 'COF-002',
      name: 'Caffè Latte',
      category: 'Coffee',
      price: 29000,
      hpp: 8400,
      recipe: [
        { id: 'ing-5', name: 'Espresso Single Origin', qty: '18 gr', cost: 3800, materialId: 'mat-beans', usageQty: 18 },
        { id: 'ing-6', name: 'Steamed Fresh Milk', qty: '180 ml', cost: 3600, materialId: 'mat-milk', usageQty: 180 },
        { id: 'ing-7', name: 'Cup + Sleeve + Lid', qty: '1 set', cost: 1000, materialId: 'mat-cup', usageQty: 1 },
      ],
      stock: 48,
      minStock: 12,
      artworkKey: 'latte',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-3',
      sku: 'COF-003',
      name: 'Iced Americano',
      category: 'Coffee',
      price: 22000,
      hpp: 4900,
      recipe: [
        { id: 'ing-8', name: 'Espresso Double Shot', qty: '18 gr', cost: 3600, materialId: 'mat-beans', usageQty: 18 },
        { id: 'ing-9', name: 'Air Mineral + Es Batu', qty: '200 ml', cost: 400 },
        { id: 'ing-10', name: 'Cup 14oz + Lid', qty: '1 set', cost: 900, materialId: 'mat-cup', usageQty: 1 },
      ],
      stock: 80,
      minStock: 15,
      artworkKey: 'americano',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-4',
      sku: 'COF-004',
      name: 'Caramel Macchiato',
      category: 'Coffee',
      price: 34000,
      hpp: 10200,
      recipe: [
        { id: 'ing-11', name: 'Espresso Arabica', qty: '18 gr', cost: 3600, materialId: 'mat-beans', usageQty: 18 },
        { id: 'ing-12', name: 'Susu Fresh Milk', qty: '160 ml', cost: 3200, materialId: 'mat-milk', usageQty: 160 },
        { id: 'ing-13', name: 'Vanilla & Caramel Sauce', qty: '30 ml', cost: 2400, materialId: 'mat-caramel', usageQty: 30 },
        { id: 'ing-14', name: 'Cup + Lid + Sedotan', qty: '1 set', cost: 1000, materialId: 'mat-cup', usageQty: 1 },
      ],
      stock: 9, // Low stock!
      minStock: 12,
      artworkKey: 'macchiato',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-5',
      sku: 'COF-005',
      name: 'Manual Brew V60 Gayo',
      category: 'Coffee',
      price: 32000,
      hpp: 9500,
      recipe: [
        { id: 'ing-15', name: 'Biji Kopi Aceh Gayo Specialty', qty: '16 gr', cost: 7800, materialId: 'mat-gayo', usageQty: 16 },
        { id: 'ing-16', name: 'Paper Filter V60', qty: '1 pcs', cost: 700 },
        { id: 'ing-17', name: 'Cup / Server Service', qty: '1 set', cost: 1000, materialId: 'mat-cup', usageQty: 1 },
      ],
      stock: 22,
      minStock: 8,
      artworkKey: 'v60',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-6',
      sku: 'NCF-001',
      name: 'Uji Matcha Latte',
      category: 'Non-Coffee',
      price: 32000,
      hpp: 10600,
      recipe: [
        { id: 'ing-18', name: 'Uji Matcha Powder Ceremonial', qty: '6 gr', cost: 6200, materialId: 'mat-matcha', usageQty: 6 },
        { id: 'ing-19', name: 'Susu Fresh Milk', qty: '170 ml', cost: 3400, materialId: 'mat-milk', usageQty: 170 },
        { id: 'ing-20', name: 'Cup 14oz + Lid + Sedotan', qty: '1 set', cost: 1000, materialId: 'mat-cup', usageQty: 1 },
      ],
      stock: 7, // Low stock!
      minStock: 10,
      artworkKey: 'matcha',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-7',
      sku: 'NCF-002',
      name: 'Belgian Dark Chocolate',
      category: 'Non-Coffee',
      price: 30000,
      hpp: 9800,
      recipe: [
        { id: 'ing-21', name: 'Belgian Cocoa Ganache', qty: '35 gr', cost: 5400, materialId: 'mat-cocoa', usageQty: 35 },
        { id: 'ing-22', name: 'Susu Fresh Milk', qty: '170 ml', cost: 3400, materialId: 'mat-milk', usageQty: 170 },
        { id: 'ing-23', name: 'Cup + Lid + Sedotan', qty: '1 set', cost: 1000, materialId: 'mat-cup', usageQty: 1 },
      ],
      stock: 35,
      minStock: 10,
      artworkKey: 'chocolate',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-8',
      sku: 'NCF-003',
      name: 'Lychee Yuzu Sparkle',
      category: 'Non-Coffee',
      price: 28000,
      hpp: 8200,
      recipe: [
        { id: 'ing-24', name: 'Yuzu Puree & Syrup', qty: '30 ml', cost: 3800, materialId: 'mat-yuzu', usageQty: 30 },
        { id: 'ing-25', name: 'Soda Water + Buah Leci', qty: '220 ml', cost: 3400 },
        { id: 'ing-26', name: 'Cup 16oz + Lid', qty: '1 set', cost: 1000, materialId: 'mat-cup', usageQty: 1 },
      ],
      stock: 28,
      minStock: 10,
      artworkKey: 'lychee',
      supportsDrinkModifiers: true,
      isAvailable: true,
    },
    {
      id: 'prod-9',
      sku: 'PST-001',
      name: 'Butter Croissant',
      category: 'Snack',
      price: 25000,
      hpp: 9200,
      recipe: [
        { id: 'ing-27', name: 'Dough Croissant French Butter', qty: '1 pcs', cost: 8500, materialId: 'mat-croissant', usageQty: 1 },
        { id: 'ing-28', name: 'Paper Bag / Piring Sajian', qty: '1 set', cost: 700 },
      ],
      stock: 18,
      minStock: 8,
      artworkKey: 'croissant',
      supportsDrinkModifiers: false,
      isAvailable: true,
    },
    {
      id: 'prod-10',
      sku: 'PST-002',
      name: 'Pain au Chocolat',
      category: 'Snack',
      price: 28000,
      hpp: 10500,
      recipe: [
        { id: 'ing-29', name: 'Pastry Dough + Dark Choco Batons', qty: '1 pcs', cost: 9800, materialId: 'mat-pain', usageQty: 1 },
        { id: 'ing-30', name: 'Paper Bag / Tissue', qty: '1 set', cost: 700 },
      ],
      stock: 5, // Low stock!
      minStock: 8,
      artworkKey: 'pain-choco',
      supportsDrinkModifiers: false,
      isAvailable: true,
    },
    {
      id: 'prod-11',
      sku: 'PST-003',
      name: 'Burnt Basque Cheesecake',
      category: 'Snack',
      price: 38000,
      hpp: 15200,
      recipe: [
        { id: 'ing-31', name: 'Cream Cheese + Heavy Cream', qty: '1 slice', cost: 13800, materialId: 'mat-cheese', usageQty: 1 },
        { id: 'ing-32', name: 'Box Cake + Garpu Kayu', qty: '1 set', cost: 1400 },
      ],
      stock: 0, // Out of stock demo!
      minStock: 6,
      artworkKey: 'cheesecake',
      supportsDrinkModifiers: false,
      isAvailable: false,
    },
    {
      id: 'prod-12',
      sku: 'MNC-001',
      name: 'Truffle Cream Pasta',
      category: 'Main Course',
      price: 54000,
      hpp: 21500,
      recipe: [
        { id: 'ing-33', name: 'Fettuccine + Truffle Cream Sauce', qty: '220 gr', cost: 16500, materialId: 'mat-pasta', usageQty: 220 },
        { id: 'ing-34', name: 'Parmesan + Jamur Champignon', qty: '45 gr', cost: 3800 },
        { id: 'ing-35', name: 'Packaging / Garnish', qty: '1 set', cost: 1200 },
      ],
      stock: 16,
      minStock: 5,
      artworkKey: 'pasta',
      supportsDrinkModifiers: false,
      isAvailable: true,
    },
    {
      id: 'prod-13',
      sku: 'MNC-002',
      name: 'Chicken Katsu Mentai Rice',
      category: 'Main Course',
      price: 46000,
      hpp: 18400,
      recipe: [
        { id: 'ing-36', name: 'Fillet Ayam Katsu 140g', qty: '1 pcs', cost: 11200, materialId: 'mat-katsu', usageQty: 1 },
        { id: 'ing-37', name: 'Nasi Jepang + Saus Mentai', qty: '200 gr', cost: 5800 },
        { id: 'ing-38', name: 'Bowl + Sendok', qty: '1 set', cost: 1400 },
      ],
      stock: 20,
      minStock: 6,
      artworkKey: 'rice-bowl',
      supportsDrinkModifiers: false,
      isAvailable: true,
    },
    {
      id: 'prod-14',
      sku: 'MNC-003',
      name: 'Smoked Beef Croissant Sandwich',
      category: 'Main Course',
      price: 42000,
      hpp: 16800,
      recipe: [
        { id: 'ing-39', name: 'Butter Croissant + Smoked Beef', qty: '1 porsi', cost: 12800 },
        { id: 'ing-40', name: 'Cheddar + Scrambled Egg + Salad', qty: '80 gr', cost: 4000 },
      ],
      stock: 14,
      minStock: 5,
      artworkKey: 'sandwich',
      supportsDrinkModifiers: false,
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

  // Weighted product picks so Top 5 has clear leaders
  const weightedPool: Product[] = [
    ...Array(6).fill(sellableProducts[0]), // Kopi Susu Gula Aren
    ...Array(4).fill(sellableProducts[1]), // Caffe Latte
    ...Array(4).fill(sellableProducts[2]), // Iced Americano
    ...Array(3).fill(sellableProducts[5]), // Uji Matcha Latte
    ...Array(4).fill(sellableProducts[8]), // Butter Croissant
    ...Array(2).fill(sellableProducts[3]), // Caramel Macchiato
    ...Array(2).fill(sellableProducts[6]), // Belgian Dark Chocolate
    ...Array(2).fill(sellableProducts[10]), // Truffle Cream Pasta
    ...Array(2).fill(sellableProducts[11]), // Chicken Katsu Mentai Rice
    ...sellableProducts,
  ].filter(Boolean);

  let txCounter = 1001;

  // Generate 30 days of historical data (daysAgo = 29 down to 0)
  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    const dateKey = toLocalDateKey(dayDate);
    const isWeekend = dayDate.getDay() === 0 || dayDate.getDay() === 6;
    const isToday = daysAgo === 0;

    // Shift for each day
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

    // Today has fewer transactions so far (since it's morning/afternoon) or realistic daily count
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
        const isOat = isDrink && picked.id !== 'prod-3' && rand() > 0.8;
        const isIce = !isDrink ? false : rand() > 0.25;

        const extraPrice = (isLarge ? 5000 : 0) + (isOat ? 8000 : 0);
        const extraHpp = (isLarge ? 1800 : 0) + (isOat ? 4200 : 0);
        const unitPrice = picked.price + extraPrice;
        const unitHpp = picked.hpp + extraHpp;

        const modSummary = isDrink
          ? `${isIce ? 'Ice' : 'Hot'} · ${isLarge ? 'Large' : 'Regular'} · ${
              rand() > 0.65 ? 'Less Sugar' : 'Normal Sugar'
            }${isOat ? ' · Oat Milk' : picked.id !== 'prod-3' && picked.id !== 'prod-5' ? ' · Fresh Milk' : ''}`
          : 'Dihangatkan';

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

    // Daily operational expenses
    const dailyExpenseTemplates: Array<{
      title: string;
      category: ExpenseCategory;
      amount: number;
      drawer: boolean;
    }> = [
      { title: 'Beli Es Batu Kristal (4 Karung)', category: 'Es Batu & Kemasan', amount: 64000, drawer: true },
      { title: 'Susu Fresh Milk Tambahan', category: 'Bahan Baku Darurat', amount: 115000, drawer: true },
      { title: 'Gas LPG 12kg Dapur Pastry', category: 'Utilitas (Listrik/Air/Gas)', amount: 215000, drawer: false },
      { title: 'Gaji Harian Barista & Kitchen (2 Orang)', category: 'Gaji Harian', amount: 280000, drawer: false },
      { title: 'Token Listrik & Air Harian', category: 'Utilitas (Listrik/Air/Gas)', amount: 95000, drawer: false },
    ];

    // Pick 2-3 expenses per day, and always include realistic ones for today & last 7 days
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

  // Sort newest first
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
