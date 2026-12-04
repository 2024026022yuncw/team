import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { TeamIcon } from '@/components/CoursePicker';
import { NotificationRow } from '@/components/NotificationList';
import { Button, Card, EmptyState, Loading, styles } from '@/components/ui';
import { Alert } from '@/lib/alert';
import { acceptTeamInvite, declineTeamInvite, listMyTeamInvites, listMyTeamsWithPrefs } from '@/lib/api';
import { useAuth, useUserId } from '@/lib/auth';
import { useAsync, useRealtime } from '@/lib/hooks';
import { useNotifications } from '@/lib/notifications';
import { getSeasonTheme } from '@/lib/season';
import { errorMessage } from '@/lib/supabase';
import { colors } from '@/lib/theme';
import type { Team, TeamInvite } from '@/lib/types';
import { getRecentVisits, getTodayKey, getVisitSummaryStats, type VisitSummaryStats } from '@/lib/visits';

type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';

type DiarySeasonPalette = {
  label: string;
  backdrop: string;
  paper: string;
  paperSoft: string;
  line: string;
  binding: string;
  ink: string;
  inkSub: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  highlight: string;
};

const DIARY_SEASON_PALETTES: Record<SeasonKey, DiarySeasonPalette> = {
  spring: {
    label: '봄 다이어리',
    backdrop: '#EEF2E8',
    paper: '#FCF9F2',
    paperSoft: '#F3EFE4',
    line: '#E3DEC9',
    binding: '#C8D3BA',
    ink: '#262B22',
    inkSub: '#5D6656',
    inkMuted: '#8D9685',
    accent: '#C45B76',
    accentSoft: '#FCECEF',
    highlight: '#F8DF8B',
  },
  summer: {
    label: '여름 다이어리',
    backdrop: '#E6EFF2',
    paper: '#F9FCFD',
    paperSoft: '#ECF4F7',
    line: '#D4E4EA',
    binding: '#B3CED8',
    ink: '#1E2C33',
    inkSub: '#4F6670',
    inkMuted: '#8198A2',
    accent: '#1F7A8C',
    accentSoft: '#E3F3F6',
    highlight: '#B8EFE4',
  },
  autumn: {
    label: '가을 다이어리',
    backdrop: '#EFE6D8',
    paper: '#FAF5EA',
    paperSoft: '#F2E8D5',
    line: '#E4D8C2',
    binding: '#CBB89A',
    ink: '#2B2219',
    inkSub: '#6B5E50',
    inkMuted: '#968877',
    accent: colors.primary || '#8E2430',
    accentSoft: '#F8E6E9',
    highlight: '#FCE99F',
  },
  winter: {
    label: '겨울 다이어리',
    backdrop: '#E7EBF0',
    paper: '#F9FAFC',
    paperSoft: '#EEF2F6',
    line: '#D8DFE8',
    binding: '#B9C4D2',
    ink: '#1F2630',
    inkSub: '#526071',
    inkMuted: '#8492A3',
    accent: '#8E2430',
    accentSoft: '#F9E8EA',
    highlight: '#DCE8F7',
  },
};

function resolveSeasonKey(seasonObj: unknown): SeasonKey {
  const raw =
    typeof seasonObj === 'string'
      ? seasonObj
      : typeof seasonObj === 'object' && seasonObj !== null
        ? String((seasonObj as { season?: string; key?: string; name?: string; id?: string }).season ??
            (seasonObj as { key?: string }).key ??
            (seasonObj as { name?: string }).name ??
            (seasonObj as { id?: string }).id ??
            '')
        : '';

  const lower = raw.toLowerCase();
  if (lower.includes('spring') || raw.includes('봄')) return 'spring';
  if (lower.includes('summer') || raw.includes('여름')) return 'summer';
  if (lower.includes('autumn') || lower.includes('fall') || raw.includes('가을')) return 'autumn';
  if (lower.includes('winter') || raw.includes('겨울')) return 'winter';

  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

const season = getSeasonTheme('auto');

type DailyVisitItem = { date: string; count: number };
type DiaryScheduleItem = { id: string; time: string; title: string; done?: boolean };

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export default function TeamsScreen() {
  const router = useRouter();
  const { profile, session } = useAuth();
  const userId = useUserId();
  const { items: notes, unread } = useNotifications();
  const unreadNotes = notes.filter((n) => !n.read_at);
  const { data: teams, loading, reload } = useAsync<Team[]>(listMyTeamsWithPrefs, [], []);
  const { data: invites, setData: setInvites, reload: reloadInvites } = useAsync<TeamInvite[]>(listMyTeamInvites, [], []);
  const [recentVisits, setRecentVisits] = useState<DailyVisitItem[]>([]);
  const [summaryStats, setSummaryStats] = useState<VisitSummaryStats>({
    totalVisitLogs: 0,
    totalUniqueVisitors: 0,
  });

  const diary = useMemo(() => DIARY_SEASON_PALETTES[resolveSeasonKey(season)], []);
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [checkedMemoIds, setCheckedMemoIds] = useState<Record<string, boolean>>({});

  useRealtime(`my-invites-${userId}`, [{ table: 'team_invites', filter: `invitee=eq.${userId}` }], reloadInvites);

  const loadVisits = useCallback(async () => {
    const [list, stats] = await Promise.all([getRecentVisits(7), getVisitSummaryStats()]);
    setRecentVisits(list);
    setSummaryStats(stats);
  }, []);

  useEffect(() => {
    loadVisits();
  }, [loadVisits]);

  const handleRefresh = useCallback(() => {
    reload();
    reloadInvites();
    loadVisits();
  }, [reload, reloadInvites, loadVisits]);

  const todayKey = getTodayKey();
  const todayCount = recentVisits.find((v) => v.date === todayKey)?.count ?? 0;
  const weekTotal = recentVisits.reduce((sum, v) => sum + v.count, 0);
  const maxCount = Math.max(1, ...recentVisits.map((v) => v.count));

  const weekDays = useMemo(() => {
    const start = new Date(selectedDate);
    start.setDate(selectedDate.getDate() - selectedDate.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [selectedDate]);

  const activeDateKey = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(
    selectedDate.getDate(),
  ).padStart(2, '0')}`;

  const quickMemos: DiaryScheduleItem[] = useMemo(
    () => [
      { id: `${activeDateKey}-1`, time: '-10m', title: '개인 일정 시작 10분 전 자동 알림 확인' },
      { id: `${activeDateKey}-2`, time: 'TODAY', title: `참여 중인 팀 ${teams?.length ?? 0}개 일정 및 공지 점검` },
      { id: `${activeDateKey}-3`, time: 'NOTE', title: '오늘 할 일 체크 및 AI 비서 요약 활용' },
    ],
    [activeDateKey, teams?.length],
  );

  async function acceptInvite(inv: TeamInvite) {
    setInvites((prev) => prev.filter((i) => i.id !== inv.id));
    try {
      const teamId = await acceptTeamInvite(inv.id);
      reload();
      router.push({ pathname: '/team/[id]', params: { id: teamId } });
    } catch (e) {
      Alert.alert('수락 실패', errorMessage(e));
      reloadInvites();
    }
  }

  function declineInvite(inv: TeamInvite) {
    Alert.alert('초대 거절', `${inv.team_name} 팀 초대를 거절할까요?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '거절',
        style: 'destructive',
        onPress: async () => {
          setInvites((prev) => prev
          