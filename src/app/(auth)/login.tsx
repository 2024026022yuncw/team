import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, type TextInputInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AccountSwitcher } from '@/components/AccountSwitcher';
import { EmailInput, isValidEmail } from '@/components/EmailInput';
import { Button, Field, Input, Segmented, styles } from '@/components/ui';
import { finishAddingAccount } from '@/lib/accounts';
import { Alert } from '@/lib/alert';
import { useAuth } from '@/lib/auth';
import { getSeasonTheme, type SeasonKey } from '@/lib/season';
import { errorMessage, supabase } from '@/lib/supabase';
import { getRecentVisits, getTodayKey, getVisitSummaryStats, type VisitSummaryStats } from '@/lib/visits';

type DailyVisitItem = { date: string; count: number };

const DIARY_TAG: Record<SeasonKey, string> = {
  spring: 'SPRING DIARY',
  summer: 'SUMMER DIARY',
  autumn: 'AUTUMN DIARY',
  winter: 'WINTER DIARY',
};

export default function LoginScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const diary = getSeasonTheme();

  const [mode, setMode] = useState<'login' | 'signup' | 'stats'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const [guestBusy, setGuestBusy] = useState(false);

  const [recentVisits, setRecentVisits] = useState<DailyVisitItem[]>([]);
  const [summaryStats, setSummaryStats] = useState<VisitSummaryStats>({
    totalVisitLogs: 0,
    totalUniqueVisitors: 0,
  });

  const loadVisits = useCallback(async () => {
    try {
      const [list, stats] = await Promise.all([getRecentVisits(7), getVisitSummaryStats()]);
      setRecentVisits(list);
      setSummaryStats(stats);
    } catch {
      // 비로그인 상태 조회 실패 시 기본값 유지
    }
  }, []);

  useEffect(() => {
    loadVisits();
  }, [loadVisits]);

  const todayKey = getTodayKey();
  const todayCount = recentVisits.find((v) => v.date === todayKey)?.count ?? 0;
  const weekTotal = recentVisits.reduce((sum, v) => sum + v.count, 0);
  const maxCount = Math.max(1, ...recentVisits.map((v) => v.count));

  /** 다른 계정 추가 중이었다면 끝내고 처음 화면으로 (같은 계정으로 다시 로그인한 경우도 포함) */
  function doneAdding() {
    if (!session) return;
    finishAddingAccount();
    router.replace('/');
  }

  /** 게스트(익명 로그인): 진짜 계정이 만들어지고 이 기기에 로그인 상태가 저장됨 */
  async function startGuest() {
    if (guestBusy) return;
    setGuestBusy(true);
    try {
      const tag = String(Math.floor(1000 + Math.random() * 9000));
      const { error } = await supabase.auth.signInAnonymously({
        options: { data: { display_name: `게스트${tag}` } },
      });
      if (error) throw error;
      doneAdding();
    } catch (e) {
      Alert.alert('게스트 시작 실패', errorMessage(e));
    } finally {
      setGuestBusy(false);
    }
  }

  async function submit() {
    if (busy) return; // 엔터 연타로 중복 요청 방지
    if (!email.trim() || !password) {
      Alert.alert('입력 확인', '이메일과 비밀번호를 입력해주세요.');
      return;
    }
    if (!isValidEmail(email)) {
      Alert.alert('입력 확인', '이메일 주소를 확인해주세요. (예: hong@naver.com)');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      Alert.alert('입력 확인', '팀원들에게 보일 이름을 입력해주세요.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        doneAdding();
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: name.trim() } },
        });
        if (error) throw error;
        if (!data.session) {
          Alert.alert('이메일을 확인해주세요', '가입 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인하세요.');
          setMode('login');
        }
      }
    } catch (e) {
      Alert.alert('실패', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: diary.bg }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: 18,
            paddingVertical: 28,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              width: '100%',
              maxWidth: 460,
              alignSelf: 'center',
              backgroundColor: diary.paper,
              borderRadius: 22,
              borderWidth: 1.5,
              borderColor: diary.line,
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <View
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                width: 14,
                backgroundColor: diary.paperDeep,
                borderRightWidth: 1,
                borderRightColor: diary.line,
              }}
            />

            <View
              style={{
                alignSelf: 'flex-end',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: diary.paperDeep,
                borderBottomLeftRadius: 10,
                borderLeftWidth: 1,
                borderBottomWidth: 1,
                borderColor: diary.line,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Ionicons name="bookmark" size={13} color={diary.accent} />
              <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 0.6, color: diary.inkSub }}>
                {DIARY_TAG[diary.season]}
              </Text>
            </View>

            <View style={{ paddingLeft: 28, paddingRight: 22, paddingTop: 12, paddingBottom: 26 }}>
              <View style={{ alignItems: 'center', marginBottom: 26 }}>
                <View
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 20,
                    backgroundColor: diary.accent,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  <Ionicons name="people" size={38} color={diary.inkLight} />
                </View>
                <Text style={{ fontSize: 26, fontWeight: '800', color: diary.ink, letterSpacing: -0.4 }}>
                  팀플 캘린더
                </Text>
                <Text style={[styles.sub, { color: diary.inkSub, marginTop: 3 }]}>팀플 모임</Text>
                <View
                  style={{
                    backgroundColor: diary.todayFill,
                    paddingHorizontal: 10,
                    paddingVertical: 3,
                    borderRadius: 6,
                    marginTop: 8,
                  }}
                >
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: diary.ink }}>
                    일정 공유부터 역할 분담까지 한 곳에서
                  </Text>
                </View>
              </View>

              {session && (
                <View
                  style={[
                    styles.row,
                    {
                      justifyContent: 'space-between',
                      marginBottom: 12,
                      backgroundColor: diary.todayFill,
                      borderColor: diary.line,
                      borderWidth: 1,
                      borderRadius: 12,
                      padding: 12,
                    },
                  ]}
                >
                  <Text style={{ color: diary.accent, fontWeight: '600', flex: 1 }}>
                    다른 계정 추가 중 · 지금 계정은 저장돼 있어요
                  </Text>
                  <Button
                    title="취소"
                    small
                    variant="secondary"
                    onPress={() => {
                      finishAddingAccount();
                      router.replace('/');
                    }}
                  />
                </View>
              )}

              <AccountSwitcher currentUserId={session?.user.id} />

              <Segmented
                options={[
                  { value: 'login', label: '로그인' },
                  { value: 'signup', label: '회원가입' },
                  { value: 'stats', label: '방문 통계' },
                ]}
                value={mode}
                onChange={(next) => {
                  setMode(next);
                  if (next === 'stats') loadVisits();
                }}
              />
              <View style={{ height: 22 }} />

              {mode === 'stats' ? (
                <View>
                  <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'baseline' }]}>
                    <Text style={{ fontWeight: '800', color: diary.ink, fontSize: 15 }}>📊 방문 통계</Text>
                    <Text style={[styles.sub, { color: diary.inkSub, fontSize: 12.5 }]}>
                      최근 7일 합계 {weekTotal}회
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
                    <Text style={{ fontSize: 24, fontWeight: '800', color: diary.accent }}>오늘 {todayCount}회</Text>
                    <Text style={[styles.muted, { color: diary.inkSub, fontSize: 12 }]}>
                      회원·게스트 주체별 일 1회 기록
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                    <View
                      style={{
                        flex: 1,
                        backgroundColor: diary.bg,
                        borderRadius: 10,
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                      }}
                    >
                      <Text style={[styles.muted, { color: diary.inkSub, fontSize: 12 }]}>누적 방문 기록</Text>
                      <Text style={{ fontSize: 16, fontWeight: '800', color: diary.ink, marginTop: 2 }}>
                        {summaryStats.totalVisitLogs}회
                      </Text>
                    </View>
                    <View
                      style={{
                        flex: 1,
                        backgroundColor: diary.bg,
                        borderRadius: 10,
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                      }}
                    >
                      <Text style={[styles.muted, { color: diary.inkSub, fontSize: 12 }]}>누적 사용자 기록</Text>
                      <Text style={{ fontSize: 16, fontWeight: '800', color: diary.ink, marginTop: 2 }}>
                        {summaryStats.totalUniqueVisitors}명
                      </Text>
                    </View>
                  </View>

                  {recentVisits.length > 0 && (
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        gap: 6,
                        marginTop: 16,
                        height: 82,
                      }}
                    >
                      {recentVisits.map((item) => {
                        const isToday = item.date === todayKey;
                        const barHeight = Math.max(6, Math.round((item.count / maxCount) * 46));
                        const shortLabel = item.date.slice(5).replace('-', '/');
                        return (
                          <View key={item.date} style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={{ fontSize: 11, color: diary.inkSub, marginBottom: 4 }}>{item.count}</Text>
                            <View
                              style={{
                                width: '100%',
                                maxWidth: 24,
                                height: barHeight,
                                borderRadius: 6,
                                backgroundColor: isToday ? diary.accent : diary.paperDeep,
                              }}
                            />
                            <Text
                              style={{
                                fontSize: 11,
                                marginTop: 4,
                                fontWeight: isToday ? '700' : '400',
                                color: isToday ? diary.ink : diary.inkSub,
                              }}
                            >
                              {isToday ? '오늘' : shortLabel}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              ) : (
                <>
                  {mode === 'signup' && (
                    <Field label="이름">
                      <Input
                        value={name}
                        onChangeText={setName}
                        placeholder="홍길동"
                        maxLength={20}
                        returnKeyType="next"
                        submitBehavior="submit"
                        onSubmitEditing={() => emailRef.current?.focus()}
                      />
                    </Field>
                  )}
                  <Field label="이메일">
                    <EmailInput
                      inputRef={emailRef}
                      value={email}
                      onChange={setEmail}
                      onSubmitEditing={() => (password ? submit() : passwordRef.current?.focus())}
                    />
                  </Field>
                  <Field label="비밀번호">
                    <Input
                      ref={passwordRef}
                      value={password}
                      onChangeText={setPassword}
                      placeholder="6자 이상"
                      secureTextEntry
                      autoComplete={mode === 'login' ? 'password' : 'new-password'}
                      returnKeyType="go"
                      onSubmitEditing={submit}
                    />
                  </Field>

                  <Button
                    title={mode === 'login' ? '로그인' : '가입하기'}
                    onPress={submit}
                    loading={busy}
                    style={{ backgroundColor: diary.accent, borderColor: diary.accent }}
                  />
                </>
              )}

              <View style={[styles.row, { marginVertical: 20, gap: 8 }]}>
                <View style={{ flex: 1, height: 1, backgroundColor: diary.line }} />
                <Text style={[styles.muted, { color: diary.inkSub }]}>또는</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: diary.line }} />
              </View>
              <Button
                title="👀 가입 없이 게스트로 둘러보기"
                variant="secondary"
                onPress={startGuest}
                loading={guestBusy}
                style={{ backgroundColor: diary.paperDeep, borderColor: diary.line }}
              />
              <Text style={[styles.muted, { color: diary.inkSub, textAlign: 'center', marginTop: 10, lineHeight: 18 }]}>
                게스트 계정은 이 기기·브라우저에서 계속 유지돼요.{'\n'}나중에 내 정보에서 이메일을 등록하면 그대로 정식 계정이 돼요.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}