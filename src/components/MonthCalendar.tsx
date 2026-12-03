import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { addMonths, formatMonth, monthGrid, toDateKey, todayKey, WEEKDAYS } from '@/lib/date';
import { colors } from '@/lib/theme';

const diary = {
  paper: '#FAF6EE',
  paperDeep: '#F2EBD9',
  line: '#E3DAC7',
  ink: '#3A3128',
  inkSub: '#7D6F5D',
  accent: '#6E7F63', // 세이지 그린 포인트
  stamp: '#C96A52', // 테라코타 스탬프(오늘/일요일 강조)
  saturday: '#5A7696',
  selectedInk: '#FFFDF9',
};

type Props = {
  month: Date;
  onMonthChange: (m: Date) => void;
  /** 선택된 날짜(단일) 또는 날짜들(다중) */
  selected: string | string[];
  onSelect: (key: string) => void;
  /** 날짜별 점 색상 목록 (최대 3개 표시) */
  dots?: Record<string, string[]>;
  /** 오늘 이전 날짜 선택 불가 */
  disablePast?: boolean;
};

export function MonthCalendar({ month, onMonthChange, selected, onSelect, dots, disablePast }: Props) {
  const days = monthGrid(month);
  const today = todayKey();
  const selectedSet = new Set(Array.isArray(selected) ? selected : [selected]);

  return (
    <View style={s.sheet}>
      <View style={s.header}>
        <Pressable
          onPress={() => onMonthChange(addMonths(month, -1))}
          hitSlop={12}
          style={s.navBtn}
          accessibilityLabel="이전 달"
        >
          <Ionicons name="chevron-back" size={20} color={diary.ink} />
        </Pressable>

        <View style={s.titleWrap}>
          <Text style={s.eyebrow}>MONTHLY PLANNER</Text>
          <Text style={s.monthText}>{formatMonth(month)}</Text>
        </View>

        <Pressable
          onPress={() => onMonthChange(addMonths(month, 1))}
          hitSlop={12}
          style={s.navBtn}
          accessibilityLabel="다음 달"
        >
          <Ionicons name="chevron-forward" size={20} color={diary.ink} />
        </Pressable>
      </View>

      <View style={s.week}>
        {WEEKDAYS.map((w, i) => (
          <Text
            key={w}
            style={[
              s.weekday,
              i === 0 && { color: colors.sunday ?? diary.stamp },
              i === 6 && { color: colors.saturday ?? diary.saturday },
            ]}
          >
            {w}
          </Text>
        ))}
      </View>

      <View style={s.grid}>
        {days.map((d) => {
          const key = toDateKey(d);
          const inMonth = d.getMonth() === month.getMonth();
          const isSelected = selectedSet.has(key);
          const isToday = key === today;
          const disabled = disablePast && key < today;
          const dayColors = dots?.[key] ?? [];
          const dow = d.getDay();

          return (
            <Pressable
              key={key}
              style={s.cell}
              onPress={() => !disabled && onSelect(key)}
              disabled={disabled}
              accessibilityLabel={key}
              accessibilityState={{ selected: isSelected, disabled }}
            >
              <View
                style={[
                  s.dayCircle,
                  !isSelected && isToday && s.today,
                  isSelected && s.selected,
                ]}
              >
                <Text
                  style={[
                    s.dayText,
                    dow === 0 && { color: colors.sunday ?? diary.stamp },
                    dow === 6 && { color: colors.saturday ?? diary.saturday },
                    !inMonth && { opacity: 0.32 },
                    disabled && { opacity: 0.25 },
                    !isSelected && isToday && { color: diary.stamp, fontWeight: '700' },
                    isSelected && { color: diary.selectedInk, fontWeight: '700' },
                  ]}
                >
                  {d.getDate()}
                </Text>
              </View>
              <View style={s.dots}>
                {dayColors.slice(0, 3).map((c, i) => (
                  <View key={i} style={[s.dot, { backgroundColor: c || diary.accent }]} />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  sheet: {
    backgroundColor: diary.paper,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: diary.line,
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: diary.paperDeep,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: diary.paperDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    alignItems: 'center',
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.4,
    color: diary.inkSub,
    fontWeight: '600',
  },
  monthText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text ?? diary.ink,
    marginTop: 1,
  },
  week: {
    flexDirection: 'row',
    marginTop: 6,
    paddingBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: diary.line,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSub ?? diary.inkSub,
    paddingVertical: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    paddingVertical: 4,
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: {
    backgroundColor: colors.primary ?? diary.accent,
  },
  today: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: diary.stamp,
    backgroundColor: '#FDF1EC',
  },
  dayText: {
    fontSize: 14.5,
    color: colors.text ?? diary.ink,
  },
  dots: {
    flexDirection: 'row',
    height: 6,
    gap: 2.5,
    marginTop: 2,
    alignItems: 'center',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
