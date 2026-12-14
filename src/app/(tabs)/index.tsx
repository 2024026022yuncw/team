import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { TeamIcon } from '@/components/CoursePicker';
import { NotificationRow } from '@/components/NotificationList';
import { Button, Card, EmptyState, Loading, styles } from '@/components/ui';
import { Alert } from '@/lib/alert';
import { acceptTeamInvite, declineTeamInvite, listMyTeamInvites, listMyTeamsWithPrefs } from '@/lib/api';
import { useAuth, useUserId } from '@/lib/auth';
import { useAsync, useRealtime } from '@/lib/hooks';
import { useNotifications } from '@/lib/notifications';
import { errorMessage } from '@/lib/supabase';
import { colors } from '@/lib/theme';
import type { Team, TeamInvite } from '@/lib/types';

export default function TeamsScreen() {
  const router = useRouter();
  const { profile, session } = useAuth();
  const userId = useUserId();
  const { items: notes, unread } = useNotifications();
  const unreadNotes = notes.filter((n) => !n.read_at);
  const { data: teams, loading, reload } = useAsync<Team[]>(listMyTeamsWithPrefs, [], []);
  const { data: invites, setData: setInvites, reload: reloadInvites } = useAsync<TeamInvite[]>(listMyTeamInvites, [], []);

  useRealtime(`my-invites-${userId}`, [{ table: 'team_invites', filter: `invitee=eq.${userId}` }], reloadInvites);

  const handleRefresh = useCallback(() => {
    reload();
    reloadInvites();
  }, [reload, reloadInvites]);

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
    <View style={styles.screen}>
      <FlatList
        data={teams}
        keyExtractor={(t) => t.id}
        contentContainerStyle={[styles.content, { paddingBottom: 32 }]}
        refreshControl={<RefreshControl refreshing={false} onRefresh={handleRefresh} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 16 }}>
            <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={[styles.h1, { marginBottom: 0 }]}>안녕하세요, {profile?.display_name || '팀원'}님 👋</Text>
                <Text style={[styles.sub, { marginTop: 4 }]}>오늘 챙길 팀과 일정을 한눈에 확인하세요</Text>
              </View>
              <Pressable
                onPress={() => router.push('/notifications')}
                hitSlop={8}
                accessibilityLabel="알림함 열기"
                style={({ pressed }) => ({
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: pressed ? colors.primarySoft : unread > 0 ? colors.primarySoft : colors.card,
                  borderWidth: 1,
                  borderColor: unread > 0 ? colors.primary : colors.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                })}
              >
                <Ionicons
                  name={unread > 0 ? 'notifications' : 'notifications-outline'}
                  size={22}
                  color={unread > 0 ? colors.primary : colors.text}
                />
                {unread > 0 ? (
                  <View
                    style={{
                      position: 'absolute',
                      top: -4,
                      right: -4,
                      minWidth: 20,
                      height: 20,
                      borderRadius: 10,
                      paddingHorizontal: 5,
                      backgroundColor: colors.primary,
                      borderWidth: 2,
                      borderColor: colors.card,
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

            {session?.user.is_anonymous ? (
              <Pressable
                onPress={() => router.push('/profile')}
                style={({ pressed }) => ({
                  marginTop: 12,
                  backgroundColor: pressed ? colors.primarySoft : colors.card,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                })}
              >
                <Text style={{ color: colors.text, fontSize: 13, lineHeight: 19 }}>
                  👀 게스트로 둘러보는 중이에요. 이 기기에서만 유지돼요.{' '}
                  <Text style={{ color: colors.primary, fontWeight: '700', textDecorationLine: 'underline' }}>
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
              <Button title="+ 팀 만들기" onPress={() => router.push('/team/create')} />
              <Button title="코드 참여" variant="secondary" onPress={() => router.push('/team/join')} />
              <Button title="💛 친구 팀" variant="secondary" onPress={() => router.push('/team/friend-teams')} />
            </ScrollView>

            {unreadNotes.length > 0 && (
              <Card style={{ marginTop: 14, paddingVertical: 10, paddingHorizontal: 10 }}>
                <View style={[styles.row, { justifyContent: 'space-between', paddingHorizontal: 6, paddingBottom: 6 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={{ fontWeight: '800', color: colors.text, fontSize: 14 }}>🔔 새 알림</Text>
                    <View
                      style={{
                        backgroundColor: colors.primarySoft,
                        borderRadius: 999,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                      }}
                    >
                      <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>{unread}건</Text>
                    </View>
                  </View>
                  <Pressable onPress={() => router.push('/notifications')} hitSlop={8}>
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>전체 보기 →</Text>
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
                backgroundColor: colors.primary,
                borderColor: colors.primary,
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
                    backgroundColor: '#fff',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 26 }}>🤖</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: '#fff', fontSize: 17, letterSpacing: -0.2 }}>
                    AI 비서에게 물어보세요
                  </Text>
                  <Text style={{ color: 'rgba(255,255,255,0.88)', marginTop: 2, fontSize: 13 }}>
                    내 일정·할 일·공지를 보고 바로 답해줘요
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </View>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                {['오늘 일정 알려줘', '이번 주 마감 할 일은?', '안 읽은 공지 요약해줘'].map((q) => (
                  <Pressable
                    key={q}
                    onPress={() => router.push({ pathname: '/assistant', params: { q } })}
                    style={({ pressed }) => ({
                      backgroundColor: pressed ? 'rgba(255,255,255,0.85)' : '#fff',
                      borderRadius: 999,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                    })}
                  >
                    <Text style={{ color: colors.primary, fontSize: 12.5, fontWeight: '700' }}>💬 {q}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>

            {invites.map((inv) => (
              <Card key={inv.id} style={{ marginTop: 12, borderColor: colors.primary, borderWidth: 1.5 }}>
                <Text style={{ color: colors.text, fontSize: 15, lineHeight: 21 }}>
                  💌 <Text style={{ fontWeight: '800' }}>{inv.inviter_name || '친구'}</Text>님이{' '}
                  <Text style={{ fontWeight: '800' }}>{inv.team_name}</Text>
                  {inv.course_name ? <Text style={styles.sub}> (📚 {inv.course_name})</Text> : null} 팀에 초대했어요
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  <Button title="수락" small onPress={() => acceptInvite(inv)} style={{ flex: 1 }} />
                  <Button title="거절" small variant="secondary" onPress={() => declineInvite(inv)} style={{ flex: 1 }} />
                </View>
              </Card>
            ))}

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>참여 중인 팀</Text>
              <Text style={styles.sub}>{teams?.length ?? 0}개</Text>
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
          <Card onPress={() => router.push({ pathname: '/team/[id]', params: { id: item.id } })} style={{ marginBottom: 10 }}>
            <View style={[styles.row, { gap: 12 }]}>
              <TeamIcon team={item} />
              <View style={{ flex: 1 }}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.course_name ? (
                  <Text style={[styles.sub, { color: colors.primary, fontWeight: '600', marginTop: 2 }]} numberOfLines={1}>
                    📚 {item.course_name}
                  </Text>
                ) : null}
                {item.description ? (
                  <Text style={[styles.sub, { marginTop: 2 }]} numberOfLines={1}>
                    {item.description}
                  </Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </View>
          </Card>
        )}
      />
    </View>
  );
}