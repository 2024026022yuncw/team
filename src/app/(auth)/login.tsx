import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, type TextInputInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AccountSwitcher } from '@/components/AccountSwitcher';
import { EmailInput, isValidEmail } from '@/components/EmailInput';
import { Button, Field, Input, Segmented, styles } from '@/components/ui';
import { finishAddingAccount } from '@/lib/accounts';
import { Alert } from '@/lib/alert';
import { useAuth } from '@/lib/auth';
import { errorMessage, supabase } from '@/lib/supabase';
import { colors } from '@/lib/theme';

const diary = {
  backdrop: '#EFE7D8',
  paper: '#FAF5EA',
  paperSoft: '#F2E8D5',
  line: '#E4D8C2',
  border: '#CBB89A',
  ink: '#2B2219',
  inkSub: '#6B5E50',
  highlight: '#FCE99F',
};

export default function LoginScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const [guestBusy, setGuestBusy] = useState(false);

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
      const { error } = await supabase.auth.signInAnonymously({ options: { data: { display_name: `게스트${tag}` } } });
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
      } else {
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
    <SafeAreaView style={[styles.screen, { backgroundColor: diary.backdrop }]}>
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
          {/* 다이어리 커버 프레임 */}
          <View
            style={{
              width: '100%',
              maxWidth: 460,
              alignSelf: 'center',
              backgroundColor: diary.paper,
              borderRadius: 22,
              borderWidth: 1.5,
              borderColor: diary.border,
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {/* 좌측 제본 라인 */}
            <View
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                width: 14,
                backgroundColor: diary.paperSoft,
                borderRightWidth: 1,
                borderRightColor: diary.line,
              }}
            />

            {/* 우측 상단 다이어리 책갈피 태그 */}
            <View
              style={{
                alignSelf: 'flex-end',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: diary.paperSoft,
                borderBottomLeftRadius: 10,
                borderLeftWidth: 1,
                borderBottomWidth: 1,
                borderColor: diary.line,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Ionicons name="bookmark" size={13} color={colors.primary} />
              <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 0.6, color: diary.inkSub }}>
                TEAM DIARY
              </Text>
            </View>

            <View style={{ paddingLeft: 28, paddingRight: 22, paddingTop: 12, paddingBottom: 26 }}>
              <View style={{ alignItems: 'center', marginBottom: 26 }}>
                <View
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 20,
                    backgroundColor: colors.primary,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  <Ionicons name="people" size={38} color="#fff" />
                </View>
                <Text style={{ fontSize: 26, fontWeight: '800', color: diary.ink, letterSpacing: -0.4 }}>
                  팀플 캘린더
                </Text>
                <Text style={[styles.sub, { color: diary.inkSub, marginTop: 3 }]}>팀플 모임</Text>
                <View
                  style={{
                    backgroundColor: diary.highlight,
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

              {/* "다른 계정 추가" 중: 지금 계정은 그대로 살아 있음 */}
              {session && (
                <View
                  style={[
                    styles.row,
                    {
                      justifyContent: 'space-between',
                      marginBottom: 12,
                      backgroundColor: diary.paperSoft,
                      borderColor: diary.line,
                      borderWidth: 1,
                      borderRadius: 12,
                      padding: 12,
                    },
                  ]}
                >
                  <Text style={{ color: colors.primary, fontWeight: '600', flex: 1 }}>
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

              {/* 이 기기에 저장된 다른 계정 */}
              <AccountSwitcher currentUserId={session?.user.id} />

              <Segmented
                options={[
                  { value: 'login', label: '로그인' },
                  { value: 'signup', label: '회원가입' },
                ]}
                value={mode}
                onChange={setMode}
              />
              <View style={{ height: 22 }} />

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
                  // 엔터: 비밀번호가 비어 있으면 비밀번호 칸으로, 이미 입력돼 있으면 바로 로그인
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

              <Button title={mode === 'login' ? '로그인' : '가입하기'} onPress={submit} loading={busy} />

              {/* 게스트 체험 */}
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
