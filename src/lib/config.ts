import { AddonOption, VoucherOption } from './types';

export const SHOP_CONFIG = {
  name: 'Reramu Coffee House',
  tagline: 'Specialty Coffee & Artisan Kitchen',
  address: 'Jl. Pangeran Diponegoro, Dusun III, Kragilan, Kec. Mojosongo, Kabupaten Boyolali, Jawa Tengah 57323',
  phone: '0812-8899-4455',
  instagram: '@reramucoffeeshop',
  taxRate: 0, // Tanpa PB1
  managerPin: '123456',
  defaultCashier: 'Raka Pratama',
};

export const MODIFIER_PRICING = {
  size: {
    Regular: 0,
    Large: 5000,
  },
  milk: {
    'Fresh Milk': 0,
    'Oat Milk': 8000,
    'Tanpa Susu': 0,
  },
  oatMilkExtraHpp: 4200,
  largeExtraHpp: 1800,
} as const;


export const DRINK_ADDONS: AddonOption[] = [
  { id: 'extra-shot', label: 'Extra Shot', price: 5000, hpp: 3420 },
  { id: 'extra-syrup', label: 'Extra Syrup', price: 5000, hpp: 1350 },
  { id: 'extra-foam', label: 'Extra Foam', price: 5000, hpp: 825 },
];

export const TABLE_NUMBERS = [
  'Meja 01',
  'Meja 02',
  'Meja 03',
  'Meja 04',
  'Meja 05',
  'Meja 06',
  'Meja 07',
  'Meja 08',
  'Bar 01',
  'Bar 02',
  'Outdoor 01',
  'Outdoor 02',
];

export const VOUCHERS: VoucherOption[] = [
  {
    code: 'KOPI10',
    label: 'Diskon 10% Pecinta Kopi',
    type: 'percent',
    value: 10,
    minSubtotal: 30000,
  },
  {
    code: 'RERAMU15K',
    label: 'Potongan Rp 15.000',
    type: 'fixed',
    value: 15000,
    minSubtotal: 75000,
  },
  {
    code: 'MEMBER20',
    label: 'Member VIP 20%',
    type: 'percent',
    value: 20,
    minSubtotal: 50000,
  },
];
