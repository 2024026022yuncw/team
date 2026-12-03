import { supabase } from '@/lib/supabase';

const STORAGE_KEY = 'team_meetup_unique_visits_v1';
const GUEST_ID_KEY = 'team_meetup_guest_id_v1';

type VisitMap = Record<string, string[]>;

export type VisitSummaryStats = {
  totalVisitLogs: number;
  totalUniqueVisitors: number;
};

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

async function getOrCreateGuestKey(): Promise<string> {
  const storage = getStorage();
  const existing = await storage.getItem(GUEST_ID_KEY);
  if (existing && existing.trim().length > 0) return existing;
  const generated = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  await storage.setItem(GUEST_ID_KEY, generated);
  return generated;
}

async function readLocalVisitMap(): Promise<VisitMap> {
  const storage = getStorage();
  const raw = await storage.getItem(STORAGE_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const result: VisitMap = {};
    for (const [dateKey, ids] of Object.entries(parsed)) {
      if (typeof dateKey === 'string' && Array.isArray(ids)) {
        result[dateKey] = ids.filter((id): id is string => typeof id === 'string');
      }
    }
    return result;
  } catch {
    return {};
  }
}

async function recordLocalOncePerDay(today: string, visitorKey: string): Promise<void> {
  const storage = getStorage();
  const map = await readLocalVisitMap();
  const set = new Set(map[today] ?? []);
  set.add(visitorKey);
  map[today] = Array.from(set);
  await storage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export async function recordTodayVisit(options?: {
  userId?: string | null;
  isAnonymous?: boolean;
}): Promise<void> {
  const today = getTodayKey();
  const trimmedUserId = options?.userId?.trim();
  const isGuest = Boolean(options?.isAnonymous || !trimmedUserId);
  const visitorKey = isGuest ? await getOrCreateGuestKey() : `user:${trimmedUserId}`;

  await recordLocalOncePerDay(today, visitorKey);

  const { error } = await supabase
    .from('daily_visit_logs')
    .upsert(
      {
        visited_date: today,
        visitor_key: visitorKey,
        is_anonymous: isGuest,
      },
      { onConflict: 'visited_date,visitor_key', ignoreDuplicates: true },
    );

  if (error) {
    console.error('[recordTodayVisit supabase error]', error);
    throw error;
  }
}

export async function getRecentVisits(days = 7): Promise<{ date: string; count: number }[]> {
  const safeDays = Math.max(1, Math.min(30, days));

  const { data, error } = await supabase.rpc('get_recent_unique_visits', {
    days_count: safeDays,
  });

  if (!error && Array.isArray(data)) {
    const map = new Map<string, number>();
    for (const row of data as { visited_date?: string; unique_count?: number | string }[]) {
      if (typeof row.visited_date === 'string') {
        const key = row.visited_date.slice(0, 10);
        const num = Number(row.unique_count ?? 0);
        map.set(key, Number.isFinite(num) ? Math.max(0, Math.floor(num)) : 0);
      }
    }

    const items: { date: string; count: number }[] = [];
    for (let i = safeDays - 1; i >= 0; i -= 1) {
      const date = getTodayKey(-i);
      items.push({ date, count: map.get(date) ?? 0 });
    }
    return items;
  }

  const localMap = await readLocalVisitMap();
  const items: { date: string; count: number }[] = [];
  for (let i = safeDays - 1; i >= 0; i -= 1) {
    const date = getTodayKey(-i);
    items.push({ date, count: (localMap[date] ?? []).length });
  }
  return items;
}

export async function getVisitSummaryStats(): Promise<VisitSummaryStats> {
  const { data, error } = await supabase.rpc('get_visit_summary_stats');

  if (!error && Array.isArray(data) && data.length > 0) {
    const row = data[0] as {
      total_visit_logs?: number | string;
      total_unique_visitors?: number | string;
    };
    const logs = Number(row.total_visit_logs ?? 0);
    const visitors = Number(row.total_unique_visitors ?? 0);
    return {
      totalVisitLogs: Number.isFinite(logs) ? Math.max(0, Math.floor(logs)) : 0,
      totalUniqueVisitors: Number.isFinite(visitors) ? Math.max(0, Math.floor(visitors)) : 0,
    };
  }

  const localMap = await readLocalVisitMap();
  let totalVisitLogs = 0;
  const uniqueSet = new Set<string>();
  for (const keys of Object.values(localMap)) {
    totalVisitLogs += keys.length;
    for (const k of keys) uniqueSet.add(k);
  }
  return {
    totalVisitLogs,
    totalUniqueVisitors: uniqueSet.size,
  };
}
