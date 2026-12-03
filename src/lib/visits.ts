const STORAGE_KEY = 'team_meetup_daily_visits_v1';

type VisitMap = Record<string, number>;

const memoryStorage: Record<string, string> = {};

function getStorage() {
  const win = (globalThis as unknown as { window?: { localStorage?: Storage } }).window;
  if (win?.localStorage) {
    return {
      async getItem(key: string): Promise<string | null> {
        try {
          return win.localStorage!.getItem(key);
        } catch {
          return memoryStorage[key] ?? null;
        }
      },
      async setItem(key: string, value: string): Promise<void> {
        try {
          win.localStorage!.setItem(key, value);
        } catch {
          memoryStorage[key] = value;
        }
      },
    };
  }

  return {
    async getItem(key: string): Promise<string | null> {
      return memoryStorage[key] ?? null;
    },
    async setItem(key: string, value: string): Promise<void> {
      memoryStorage[key] = value;
    },
  };
}

export function getTodayKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function readVisitMap(): Promise<VisitMap> {
  const storage = getStorage();
  const raw = await storage.getItem(STORAGE_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const result: VisitMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof k === 'string' && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        result[k] = Math.floor(v);
      }
    }
    return result;
  } catch {
    return {};
  }
}

export async function recordTodayVisit(): Promise<number> {
  const storage = getStorage();
  const map = await readVisitMap();
  const today = getTodayKey();
  const nextCount = (map[today] ?? 0) + 1;
  map[today] = nextCount;
  await storage.setItem(STORAGE_KEY, JSON.stringify(map));
  return nextCount;
}

export async function getRecentVisits(days = 7): Promise<{ date: string; count: number }[]> {
  const map = await readVisitMap();
  const safeDays = Math.max(1, Math.min(30, days));
  const items: { date: string; count: number }[] = [];
  for (let i = safeDays - 1; i >= 0; i -= 1) {
    const date = getTodayKey(-i);
    items.push({ date, count: map[date] ?? 0 });
  }
  return items;
}
