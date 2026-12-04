import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Platform, Text } from 'react-native';

import { useAuth } from '@/lib/auth';
import {
  findDuePersonalEvents,
  pushPersonalEventNotification,
  requestBrowserNotificationPermission,
  showBrowserAlarm,
} from '@/lib/personalReminder';
import { loadWeek } from '@/lib/schedule';
import { colors } from '@/lib/theme';
import { recordTodayVisit } from '@/lib/visits';

function TabLabel({ label, color }: { label: string; color: string }) {
  return (
    <Text
      numberOfLines={1}
      allowFontScaling={false}
      maxFontSizeMultiplier={1}
      style={{
        color,
        fontSize: 10.5,
        lineHeight: 14,
        fontWeight: '600',
        marginTop: 2,
        textAlign: 'center',
        includeFontPadding: false,
        ...(Platform.OS === 'web'
          ? ({
              whiteSpace: 'nowrap',
              overflow: 'visible',
            } as const)
          : {}),
      }}
    >
      {label}
    </Text>
  );
}

export default function TabsLayout() {
  const { session, loading } = useAuth();
  const recordedSessionId = useRef<string | null>(null);
  const userId = session?.user.id ?? '';

  useEffect(() => {
    if (loading || !session) return;
    const visitKey = `${session.user.id}:${session.access_token ?? 'active'}`;
    if (recordedSessionId.current === visitKey) return;
    recordedSessionId.current = visitKey;
    recordTodayVisit({
      userId: session.user.id,
      isAnonymous: Boolean(session.user.is_anonymous),
    }).catch((err) => {
      console.error('[AuthGate recordTodayVisit failed]', err);
    });
  }, [session, loading]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    requestBrowserNotificationPermission();

    const checkAlarms = async () => {
      try {
        const today = new Date();
        const { personal } = await loadWeek([userId], today);
        if (cancelled) return;

        const dueList = findDuePersonalEvents(personal, today, 10);
        for (const item of dueList) {
          const title = `⏰ 개인 일정 (${item.timeText})`;
          const body = `${item.event.title} 일정이 곧 시작됩니다.`;

          showBrowserAlarm(title, body);
          await pushPersonalEventNotification({
            userId,
            title,
            body,
            link: '/timetable',
          });
        }
      } catch (err) {
        console.error('[personalReminder check failed]', err);
      }
    };

    checkAlarms();
    const timer = setInterval(checkAlarms, 30_000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [userId]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSub,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'web' ? 66 : 74,
          paddingBottom: Platform.OS === 'web' ? 8 : 12,
          paddingTop: 6,
          ...(Platform.OS === 'web' ? ({ overflow: 'visible' } as const) : {}),
        },
        tabBarItemStyle: {
          paddingHorizontal: 0,
          overflow: 'visible',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '내 팀',
          tabBarLabel: ({ color }) => <TabLabel label="내 팀" color={color} />,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'people' : 'people-outline'} size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="timetable"
        options={{
          title: '시간표',
          tabBarLabel: ({ color }) => <TabLabel label="시간표" color={color} />,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="diary"
        options={{
          title: '다이어리',
          tabBarLabel: ({ color }) => <TabLabel label="다이어리" color={color} />,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'book' : 'book-outline'} size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: '친구',
          tabBarLabel: ({ color }) => <TabLabel label="친구" color={color} />,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'heart' : 'heart-outline'} size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: '내 정보',
          tabBarLabel: ({ color }) => <TabLabel label="내 정보" color={color} />,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={20} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
