export type ProductCategory = 'Coffee' | 'Non-Coffee' | 'Snack' | 'Main Course';

export type StaffRole = 'OWNER' | 'KASIR';

export interface StaffUser {
  id: string;
  username: string;
  displayName: string;
  role: StaffRole;
  passwordHash: string;
  isActive: boolean;
  createdAt: string;
}

export type PublicStaffUser = Omit<StaffUser, 'passwordHash'>;

export type MaterialUnit = 'gram' | 'ml' | 'pcs';

export interface RawMaterial {
  id: string;
  name: string;
  unit: MaterialUnit;
  stock: number;
  minStock: number;
  yieldNote?: string;
  updatedAt: string;
}

export type MaterialLogType = 'KALIBRASI' | 'KONSUM_BARISTA' | 'RESTOCK' | 'WASTE';

export interface MaterialLog {
  id: string;
  materialId: string;
  materialName: string;
  unit: MaterialUnit;
  type: MaterialLogType;
  amount: number;
  doseGram?: number;
  yieldOutput?: number;
  brewSeconds?: number;
  cashierName: string;
  notes?: string;
  createdAt: string;
}

export interface RecipeIngredient {
  id: string;
  name: string;
  qty: string;
  cost: number;
  materialId?: string;
  usageQty?: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  price: number;
  hpp: number;
  recipe: RecipeIngredient[];
  stock: number;
  minStock: number;
  imageUrl?: string;
  artworkKey?: string;
  supportsDrinkModifiers: boolean;
  isAvailable: boolean;
}

export type TemperatureOption = 'Hot' | 'Ice';
export type SizeOption = 'Regular' | 'Large';
export type SugarOption = 'Normal Sugar' | 'Less Sugar' | 'No Sugar';
export type MilkOption = 'Fresh Milk' | 'Oat Milk' | 'Tanpa Susu';

export interface AddonOption {
  id: string;
  label: string;
  price: number;
  hpp: number;
}

export interface ItemModifiers {
  temperature: TemperatureOption;
  size: SizeOption;
  sugar: SugarOption;
  milk: MilkOption;
  addons?: string[];
  note: string;
}

export interface CartItem {
  cartId: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  basePrice: number;
  modifierExtraPrice: number;
  unitPrice: number;
  unitHpp: number;
  quantity: number;
  modifiers: ItemModifiers;
  modifierSummary: string;
}

export type OrderType = 'Dine-in' | 'Takeaway';
export type PaymentMethod = 'Tunai' | 'QRIS' | 'Kartu';
export type TransactionStatus = 'COMPLETED' | 'REFUNDED';

export interface OpenBill {
  id: string;
  billNumber: string;
  customerName: string;
  orderType: OrderType;
  tableNumber: string;
  items: CartItem[];
  discountCode: string;
  discountAmount: number;
  cashierName: string;
  shiftId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionItem {
  id: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  unitHpp: number;
  modifierSummary: string;
  modifiers: ItemModifiers;
  lineTotal: number;
  lineHpp: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  shiftId: string | null;
  cashierName: string;
  orderType: OrderType;
  tableNumber: string;
  items: TransactionItem[];
  subtotal: number;
  discountCode: string;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  totalHpp: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  changeAmount: number;
  paymentRef?: string;
  status: TransactionStatus;
  refundReason?: string;
  refundedAt?: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'Bahan Baku Darurat'
  | 'Utilitas (Listrik/Air/Gas)'
  | 'Gaji Harian'
  | 'Es Batu & Kemasan'
  | 'Operasional Lainnya';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  paidFromDrawer: boolean;
  shiftId: string | null;
  expenseDate: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export type ShiftStatus = 'OPEN' | 'CLOSED';

export interface Shift {
  id: string;
  cashierName: string;
  openedAt: string;
  closedAt?: string;
  openingCash: number;
  expectedCash: number;
  actualCash?: number;
  cashVariance?: number;
  status: ShiftStatus;
  notes?: string;
}

export interface PosDatabaseState {
  products: Product[];
  transactions: Transaction[];
  expenses: Expense[];
  shifts: Shift[];
  openBills: OpenBill[];
  staffUsers: StaffUser[];
  rawMaterials?: RawMaterial[];
  materialLogs?: MaterialLog[];
}

export interface PosClientState {
  products: Product[];
  transactions: Transaction[];
  expenses: Expense[];
  shifts: Shift[];
  openBills: OpenBill[];
  staffUsers?: PublicStaffUser[];
  rawMaterials?: RawMaterial[];
  materialLogs?: MaterialLog[];
}

export interface VoucherOption {
  code: string;
  label: string;
  type: 'percent' | 'fixed';
  value: number;
  minSubtotal?: number;
}
