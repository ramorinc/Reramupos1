import fs from 'node:fs';
import path from 'node:path';
import {
  createSeedDatabase,
  createSeedOpenBills,
  createSeedMaterialLogs,
  createSeedRawMaterials,
  createSeedStaffUsers,
} from './seed-data';
import { PosDatabaseState } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'pos-db.json');

let memoryStore: PosDatabaseState | null = null;

function ensureDbLoaded(): PosDatabaseState {
  if (memoryStore) return memoryStore;

  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PosDatabaseState>;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.transactions)) {
        const shifts = Array.isArray(parsed.shifts) ? parsed.shifts : [];
        const activeShift = shifts.find((s) => s.status === 'OPEN') ?? null;
        const hydrated: PosDatabaseState = {
          products: parsed.products,
          transactions: parsed.transactions,
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          shifts,
          openBills: Array.isArray(parsed.openBills)
            ? parsed.openBills
            : createSeedOpenBills(activeShift ? activeShift.id : null),
          staffUsers:
            Array.isArray(parsed.staffUsers) && parsed.staffUsers.length > 0
              ? parsed.staffUsers
              : createSeedStaffUsers(),
          rawMaterials:
            Array.isArray(parsed.rawMaterials) && parsed.rawMaterials.length > 0
              ? parsed.rawMaterials
              : createSeedRawMaterials(),
          materialLogs: Array.isArray(parsed.materialLogs)
            ? parsed.materialLogs
            : createSeedMaterialLogs(),
        };
        memoryStore = hydrated;
        if (!Array.isArray(parsed.openBills) || !Array.isArray(parsed.staffUsers)) {
          persistDb(hydrated);
        }
        return memoryStore;
      }
    }
  } catch {
    // Fall back to fresh seed data if file is missing or corrupted
  }

  memoryStore = createSeedDatabase();
  persistDb(memoryStore);
  return memoryStore;
}

export function persistDb(state: PosDatabaseState): void {
  memoryStore = state;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Keep memoryStore active even on read-only environments
  }
}

export function getDbState(): PosDatabaseState {
  return ensureDbLoaded();
}

export function resetDbState(): PosDatabaseState {
  const fresh = createSeedDatabase();
  persistDb(fresh);
  return fresh;
}
