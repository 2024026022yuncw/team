import { Platform } from 'react-native';

import { toDateKey } from './date';
import type { PersonalEvent } from './types';

const firedSet = new Set<string>();

function nowMinutes(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

function formatMinToClock(min: number): string {
  const h = String(Math.floor(min / 60)).padStart(2, '0');
  const m = String(min % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export async function requestBrowserNotificationPermission() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    await Notification.requestPermission();
  }
}

export function showBrowserAlarm(title: string, body: string) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}

/**
 * 시작까지 `leadMinutes`분 이하(예: 10분 전 ~ 시작 직후)인 오늘 개인 일정을 찾아 반환
 */
export function findDuePersonalEvents(
  events: PersonalEvent[],
  now: Date = new Date(),
  leadMinutes: number = 10,
): { event: PersonalEvent; alarmKey: string; timeText: string }[] {
  const todayKey = toDateKey(now);
  const curMin = nowMinutes(now);
  const due: { event: PersonalEvent; alarmKey: string; timeText: string }[] = [];

  for (const ev of events) {
    if (ev.event_date !== todayKey) continue;
    const alarmKey = `${ev.id}:${ev.event_date}:${ev.start_min}`;
    if (firedSet.has(alarmKey)) continue;

    // 시작 leadMinutes 전부터 시작 후 1분 이내까지 잡기
    if (curMin >= ev.start_min - leadMinutes && curMin <= ev.start_min + 1) {
      firedSet.add(alarmKey);
      due.push({
        event: ev,
        alarmKey,
        timeText: formatMinToClock(ev.start_min),
      });
    }
  }

  return due;
}
import { supabase } from './supabase';

export async function pushPersonalEventNotification(params: {
  userId: string;
  title: string;
  body: string;
  link?: string;
}) {
  const { error } = await supabase.from('notifications').insert({
    user_id: params.userId,
    team_id: null,
    type: 'event',
    title: params.title,
    body: params.body,
    link: params.link ?? '/timetable',
    actor_id: params.userId,
  });

  if (error) {
    console.error('[pushPersonalEventNotification failed]', error);
  }
}
