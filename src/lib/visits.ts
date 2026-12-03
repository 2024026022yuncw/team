import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'team_meetup_daily_visits_v1';

export type DailyVisitMap = Record<string, number>;

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function recordTodayVisit(date: Date = new Date()): Promise<DailyVisitMap> {
  const key = getTodayKey(date);
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  const map: DailyVisitMap = raw ? JSON.parse(raw) : {};
  map[key] = (map[key] ?? 0) + 1;
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  return map;
}

export async function getRecentVisits(days = 7): Promise<{ date: string; count: number }[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  const map: DailyVisitMap = raw ? JSON.parse(raw) : {};
  const list: { date: string; count: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getTodayKey(d);
    list.push({ date: key, count: map[key] ?? 0 });
  }
  return list;
}
