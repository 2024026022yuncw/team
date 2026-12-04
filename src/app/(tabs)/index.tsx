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
        ? String(
            (seasonObj as { season?: string; key?: string; name?: string; id?: string }).season ??
              (seasonObj as { key?: string }).key ??
              (seasonObj as { name?: string }).name ??
              (seasonObj as { id?: string }).id ??
              '',
          )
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
          setInvites((prev) => prev.filter((i) => i.id !== inv.id));
          try {
            await declineTeamInvite(inv.id);
          } catch (e) {
            Alert.alert('실패', errorMessage(e));
            reloadInvites();
          }
        },
      },
    ]);
  }

  return (
    <View style={[styles.screen, { backgroundColor: diary.backdrop }]}>
      <FlatList
        data={teams}
        keyExtractor={(t) => t.id}
        contentContainerStyle={[styles.content, { paddingBottom: 36 }]}
        refreshControl={<RefreshControl refreshing={false} onRefresh={handleRefresh} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: diary.paper,
                  borderColor: diary.line,
                  borderWidth: 1,
                  borderRadius: 999,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                }}
              >
                <Ionicons name="book-outline" size={14} color={diary.accent} />
                <Text style={{ fontSize: 12, fontWeight: '800', color: diary.ink }}>{diary.label}</Text>
              </View>

              <Pressable
                onPress={() => router.push('/notifications')}
                hitSlop={8}
                accessibilityLabel="알림함 열기"
                style={({ pressed }) => ({
                  width: 42,
                  height: 42,
                  borderRadius: 21,
                  backgroundColor: pressed ? diary.accentSoft : unread > 0 ? diary.accentSoft : diary.paper,
                  borderWidth: 1.5,
                  borderColor: unread > 0 ? diary.accent : diary.line,
                  alignItems: 'center',
                  justifyContent: 'center',
                })}
              >
                <Ionicons
                  name={unread > 0 ? 'notifications' : 'notifications-outline'}
                  size={20}
                  color={unread > 0 ? diary.accent : diary.ink}
                />
                {unread > 0 ? (
                  <View
                    style={{
                      position: 'absolute',
                      top: -4,
                      right: -4,
                      minWidth: 19,
                      height: 19,
                      borderRadius: 10,
                      paddingHorizontal: 4,
                      backgroundColor: diary.accent,
                      borderWidth: 2,
                      borderColor: diary.paper,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800', lineHeight: 12 }}>
                      {unread > 99 ? '99+' : unread}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            </View>

            <View
              style={{
                flexDirection: 'row',
                backgroundColor: diary.paper,
                borderRadius: 20,
                borderWidth: 1.5,
                borderColor: diary.binding,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  width: 14,
                  backgroundColor: diary.paperSoft,
                  borderRightWidth: 1,
                  borderRightColor: diary.line,
                }}
              />

              <View style={{ flex: 1, padding: 16 }}>
                <Text style={{ fontSize: 21, fontWeight: '800', color: diary.ink, letterSpacing: -0.4 }}>
                  안녕하세요, {profile?.display_name || '팀원'}님 👋
                </Text>
                <View
                  style={{
                    alignSelf: 'flex-start',
                    backgroundColor: diary.highlight,
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    marginTop: 6,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: diary.ink }}>
                    {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}일 ({WEEKDAYS[selectedDate.getDay()]}) · 오늘 챙길 팀과 일정
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    gap: 4,
                    marginTop: 14,
                    paddingBottom: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: diary.line,
                  }}
                >
                  {weekDays.map((d) => {
                    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
                      d.getDate(),
                    ).padStart(2, '0')}`;
                    const isSelected = key === activeDateKey;
                    return (
                      <Pressable
                        key={key}
                        onPress={() => setSelectedDate(d)}
                        style={{
                          flex: 1,
                          alignItems: 'center',
                          paddingVertical: 7,
                          borderRadius: 10,
                          backgroundColor: isSelected ? diary.highlight : 'transparent',
                        }}
                      >
                        <Text style={{ fontSize: 11, fontWeight: '600', color: diary.inkMuted }}>
                          {WEEKDAYS[d.getDay()]}
                        </Text>
                        <Text style={{ fontSize: 14, fontWeight: '800', color: diary.ink, marginTop: 2 }}>
                          {d.getDate()}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={{ marginTop: 8 }}>
                  {quickMemos.map((memo) => {
                    const done = !!checkedMemoIds[memo.id];
                    return (
                      <Pressable
                        key={memo.id}
                        onPress={() => setCheckedMemoIds((prev) => ({ ...prev, [memo.id]: !done }))}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 8,
                          paddingVertical: 9,
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: diary.line,
                        }}
                      >
                        <View
                          style={{
                            width: 17,
                            height: 17,
                            borderRadius: 5,
                            borderWidth: 1.5,
                            borderColor: done ? diary.accent : diary.inkSub,
                            backgroundColor: done ? diary.accent : 'transparent',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {done && <Ionicons name="checkmark" size={12} color="#fff" />}
                        </View>
                        <Text style={{ fontSize: 11, fontWeight: '800', color: diary.inkSub, width: 42 }}>
                          {memo.time}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            flex: 1,
                            fontSize: 13.5,
                            fontWeight: '600',
                            color: done ? diary.inkMuted : diary.ink,
                            textDecorationLine: done ? 'line-through' : 'none',
                          }}
                        >
                          {memo.title}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            {session?.user.is_anonymous ? (
              <Pressable
                onPress={() => router.push('/profile')}
                style={({ pressed }) => ({
                  marginTop: 12,
                  backgroundColor: pressed ? diary.paper : diary.paperSoft,
                  borderColor: diary.line,
                  borderWidth: 1,
                  borderRadius: 14,
                  paddingHorizontal: 14,
                  paddingVertical: 11,
                })}
              >
                <Text style={{ color: diary.ink, fontSize: 13, lineHeight: 19 }}>
                  👀 게스트로 둘러보는 중이에요. 이 기기에서만 유지돼요.{' '}
                  <Text style={{ color: diary.accent, fontWeight: '700', textDecorationLine: 'underline' }}>
                    이메일 등록하고 계속 쓰기 →
                  </Text>
                </Text>
              </Pressable>
            ) : null}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, marginTop: 14 }}
            >
              <Button
                title="+ 팀 만들기"
                onPress={() => router.push('/team/create')}
                style={{ backgroundColor: diary.accent, borderColor: diary.accent, borderRadius: 12 }}
              />
              <Button
                title="코드 참여"
                variant="secondary"
                onPress={() => router.push('/team/join')}
                style={{ backgroundColor: diary.paper, borderColor: diary.line, borderRadius: 12 }}
              />
              <Button
                title="💛 친구 팀"
                variant="secondary"
                onPress={() => router.push('/team/friend-teams')}
                style={{ backgroundColor: diary.paper, borderColor: diary.line, borderRadius: 12 }}
              />
            </ScrollView>

            {unreadNotes.length > 0 && (
              <Card
                style={{
                  marginTop: 14,
                  backgroundColor: diary.paper,
                  borderColor: diary.accent,
                  borderWidth: 1,
                  borderRadius: 16,
                  paddingVertical: 10,
                  paddingHorizontal: 10,
                }}
              >
                <View style={[styles.row, { justifyContent: 'space-between', paddingHorizontal: 6, paddingBottom: 6 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={{ fontWeight: '800', color: diary.ink, fontSize: 14 }}>🔔 새 알림</Text>
                    <View
                      style={{
                        backgroundColor: diary.accentSoft,
                        borderRadius: 999,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                      }}
                    >
                      <Text style={{ color: diary.accent, fontWeight: '800', fontSize: 12 }}>{unread}건</Text>
                    </View>
                  </View>
                  <Pressable onPress={() => router.push('/notifications')} hitSlop={8}>
                    <Text style={{ color: diary.accent, fontWeight: '700', fontSize: 13 }}>전체 보기 →</Text>
                  </Pressable>
                </View>
                {unreadNotes.slice(0, 3).map((n) => (
                  <NotificationRow key={n.id} n={n} />
                ))}
              </Card>
            )}

            <Card
              onPress={() => router.push('/assistant')}
              style={{
                marginTop: 14,
                backgroundColor: diary.accent,
                borderColor: diary.accent,
                borderRadius: 18,
                paddingVertical: 18,
                paddingHorizontal: 16,
              }}
            >
              <View style={[styles.row, { gap: 12 }]}>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 16,
                    backgroundColor: diary.paper,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 26 }}>🤖</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: '#FFFFFF', fontSize: 17, letterSpacing: -0.2 }}>
                    AI 비서에게 물어보세요
                  </Text>
                  <Text style={{ color: diary.paperSoft, marginTop: 2, fontSize: 13 }}>
                    내 일정·할 일·공지를 보고 바로 답해줘요
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
              </View>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                {['오늘 일정 알려줘', '이번 주 마감 할 일은?', '안 읽은 공지 요약해줘'].map((q) => (
                  <Pressable
                    key={q}
                    onPress={() => router.push({ pathname: '/assistant', params: { q } })}
                    style={({ pressed }) => ({
                      backgroundColor: pressed ? diary.highlight : diary.paper,
                      borderRadius: 999,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                    })}
                  >
                    <Text style={{ color: diary.ink, fontSize: 12.5, fontWeight: '700' }}>💬 {q}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>

            {invites.map((inv) => (
              <Card
                key={inv.id}
                style={{
                  marginTop: 12,
                  backgroundColor: diary.paper,
                  borderColor: diary.accent,
                  borderWidth: 1.5,
                  borderRadius: 16,
                }}
              >
                <Text style={{ color: diary.ink, fontSize: 15, lineHeight: 21 }}>
                  💌 <Text style={{ fontWeight: '800' }}>{inv.inviter_name || '친구'}</Text>님이{' '}
                  <Text style={{ fontWeight: '800' }}>{inv.team_name}</Text>
                  {inv.course_name ? <Text style={{ color: diary.inkSub }}> (📚 {inv.course_name})</Text> : null} 팀에 초대했어요
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  <Button
                    title="수락"
                    small
                    onPress={() => acceptInvite(inv)}
                    style={{ flex: 1, backgroundColor: diary.accent, borderColor: diary.accent, borderRadius: 10 }}
                  />
                  <Button
                    title="거절"
                    small
                    variant="secondary"
                    onPress={() => declineInvite(inv)}
                    style={{ flex: 1, backgroundColor: diary.paperSoft, borderColor: diary.line, borderRadius: 10 }}
                  />
                </View>
              </Card>
            ))}

            <Card
              style={{
                marginTop: 14,
                backgroundColor: diary.paper,
                borderColor: diary.line,
                borderRadius: 18,
                padding: 16,
              }}
            >
              <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'baseline' }]}>
                <Text style={{ fontWeight: '800', color: diary.ink, fontSize: 15 }}>📊 방문 통계</Text>
                <Text style={{ fontSize: 12, color: diary.inkSub }}>최근 7일 합계 {weekTotal}회</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
                <Text style={{ fontSize: 25, fontWeight: '800', color: diary.accent }}>오늘 {todayCount}회</Text>
                <Text style={{ fontSize: 12, color: diary.inkMuted }}>회원·게스트 주체별 일 1회 기록</Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: diary.paperSoft,
                    borderColor: diary.line,
                    borderWidth: 1,
                    borderRadius: 12,
                    paddingVertical: 9,
                    paddingHorizontal: 12,
                  }}
                >
                  <Text style={{ fontSize: 11, color: diary.inkSub, fontWeight: '600' }}>누적 방문 기록</Text>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: diary.ink, marginTop: 2 }}>
                    {summaryStats.totalVisitLogs}회
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: diary.paperSoft,
                    borderColor: diary.line,
                    borderWidth: 1,
                    borderRadius: 12,
                    paddingVertical: 9,
                    paddingHorizontal: 12,
                  }}
                >
                  <Text style={{ fontSize: 11, color: diary.inkSub, fontWeight: '600' }}>누적 사용자 기록</Text>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: diary.ink, marginTop: 2 }}>
                    {summaryStats.totalUniqueVisitors}명
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: 6,
                  marginTop: 16,
                  height: 78,
                }}
              >
                {recentVisits.map((item) => {
                  const isToday = item.date === todayKey;
                  const barHeight = Math.max(6, Math.round((item.count / maxCount) * 44));
                  const shortLabel = item.date.slice(5).replace('-', '/');
                  return (
                    <View key={item.date} style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={{ fontSize: 11, color: diary.inkSub, marginBottom: 4, fontWeight: '600' }}>
                        {item.count}
                      </Text>
                      <View
                        style={{
                          width: '100%',
                          maxWidth: 24,
                          height: barHeight,
                          borderRadius: 6,
                          backgroundColor: isToday ? diary.accent : diary.paperSoft,
                          borderWidth: 1,
                          borderColor: isToday ? diary.accent : diary.line,
                        }}
                      />
                      <Text
                        style={{
                          fontSize: 11,
                          marginTop: 4,
                          fontWeight: isToday ? '800' : '400',
                          color: isToday ? diary.ink : diary.inkMuted,
                        }}
                      >
                        {isToday ? '오늘' : shortLabel}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </Card>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: diary.ink }}>참여 중인 팀</Text>
              <Text style={{ fontSize: 12, color: diary.inkSub }}>{teams?.length ?? 0}개</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <Loading />
          ) : (
            <EmptyState icon="people-outline" title="아직 참여한 팀이 없어요" hint="팀을 만들거나 초대 코드로 참여해보세요." />
          )
        }
        renderItem={({ item }) => (
          <Card
            onPress={() => router.push({ pathname: '/team/[id]', params: { id: item.id } })}
            style={{
              backgroundColor: diary.paper,
              borderColor: diary.line,
              borderRadius: 16,
              marginBottom: 10,
            }}
          >
            <View style={[styles.row, { gap: 12 }]}>
              <TeamIcon team={item} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: diary.ink }]} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.course_name ? (
                  <Text style={[styles.sub, { color: diary.accent, fontWeight: '700', marginTop: 2 }]} numberOfLines={1}>
                    📚 {item.course_name}
                  </Text>
                ) : null}
                {item.description ? (
                  <Text style={[styles.sub, { color: diary.inkSub, marginTop: 2 }]} numberOfLines={1}>
                    {item.description}
                  </Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={20} color={diary.inkMuted} />
            </View>
          </Card>
        )}
      />
    </View>
  );
}
