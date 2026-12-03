export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonSetting = 'auto' | SeasonKey;

export type SeasonPalette = {
  season: SeasonKey;
  label: string;
  bg: string;
  paper: string;
  paperDeep: string;
  line: string;
  ink: string;
  inkSub: string;
  inkMuted: string;
  accent: string;
  stamp: string;
  saturday: string;
  inkLight: string;
  todayFill: string;
  cancelledBg: string;
  freeSlot: string;
  entryColors: string[];
};

export function getCurrentSeason(date: Date = new Date()): SeasonKey {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

const PALETTES: Record<SeasonKey, SeasonPalette> = {
  spring: {
    season: 'spring',
    label: '봄',
    bg: '#F4F6EE',
    paper: '#FCFBF6',
    paperDeep: '#EBF0E2',
    line: '#D6DEC9',
    ink: '#2F382C',
    inkSub: '#5E6B5A',
    inkMuted: '#889484',
    accent: '#5E8C61',
    stamp: '#D47A8A',
    saturday: '#4E7C9A',
    inkLight: '#FCFDF9',
    todayFill: '#FDF0F3',
    cancelledBg: '#EAECE4',
    freeSlot: 'rgba(94, 140, 97, 0.14)',
    entryColors: ['#5E8C61', '#D47A8A', '#4E7C9A', '#C89B4B', '#7B8FA1', '#9A7AA0', '#C97B5A', '#4C8C7D'],
  },
  summer: {
    season: 'summer',
    label: '여름',
    bg: '#EEF4F5',
    paper: '#FAFDFD',
    paperDeep: '#E2ECEE',
    line: '#C7D8DC',
    ink: '#25363D',
    inkSub: '#4E6873',
    inkMuted: '#7B939D',
    accent: '#2E7D8A',
    stamp: '#D96B52',
    saturday: '#3B6EA5',
    inkLight: '#FAFEFF',
    todayFill: '#FDF0EC',
    cancelledBg: '#E4ECEE',
    freeSlot: 'rgba(46, 125, 138, 0.14)',
    entryColors: ['#2E7D8A', '#D96B52', '#3B6EA5', '#D4A238', '#4F9D8E', '#6B7FD7', '#C85A6B', '#2A6F97'],
  },
  autumn: {
    season: 'autumn',
    label: '가을',
    bg: '#F5EFE2',
    paper: '#FAF6EE',
    paperDeep: '#EFE7D6',
    line: '#DFD4BE',
    ink: '#3A3128',
    inkSub: '#756756',
    inkMuted: '#9B8C78',
    accent: '#6E7F63',
    stamp: '#C96A52',
    saturday: '#5A7696',
    inkLight: '#FFFDF9',
    todayFill: '#FDF1EC',
    cancelledBg: '#EFEAE0',
    freeSlot: 'rgba(110, 127, 99, 0.14)',
    entryColors: ['#7A8B6F', '#5A7D95', '#C96A52', '#C4933F', '#9A6B7E', '#6F739C', '#B85448', '#4E8A7E'],
  },
  winter: {
    season: 'winter',
    label: '겨울',
    bg: '#EFF2F6',
    paper: '#F9FBFD',
    paperDeep: '#E3E9F0',
    line: '#CBD4E0',
    ink: '#29323D',
    inkSub: '#546273',
    inkMuted: '#7F8D9E',
    accent: '#4A6B8C',
    stamp: '#A84852',
    saturday: '#3E5C76',
    inkLight: '#FAFBFD',
    todayFill: '#FBECEE',
    cancelledBg: '#E5E9EF',
    freeSlot: 'rgba(74, 107, 140, 0.14)',
    entryColors: ['#4A6B8C', '#A84852', '#5B7C7A', '#8C6D46', '#6B6D99', '#3E5C76', '#B5655A', '#4F7A6E'],
  },
};

export function getSeasonTheme(setting: SeasonSetting = 'auto', date: Date = new Date()): SeasonPalette {
  const activeSeason = setting === 'auto' ? getCurrentSeason(date) : setting;
  return PALETTES[activeSeason];
}
import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { addMonths, formatMonth, monthGrid, toDateKey, todayKey, WEEKDAYS } from '@/lib/date';
import { getSeasonTheme, type SeasonSetting } from '@/lib/season';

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
  /** 계절 테마 ('auto' 기본값) */
  season?: SeasonSetting;
};

export function MonthCalendar({
  month,
  onMonthChange,
  selected,
  onSelect,
  dots,
  disablePast,
  season = 'auto',
}: Props) {
  const palette = useMemo(() => getSeasonTheme(season), [season]);
  const s = useMemo(() => createStyles(palette), [palette]);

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
          <Ionicons name="chevron-back" size={20} color={palette.ink} />
        </Pressable>

        <View style={s.titleWrap}>
          <Text style={s.eyebrow}>{palette.season.toUpperCase()} PLANNER</Text>
          <Text style={s.monthText}>{formatMonth(month)}</Text>
        </View>

        <Pressable
          onPress={() => onMonthChange(addMonths(month, 1))}
          hitSlop={12}
          style={s.navBtn}
          accessibilityLabel="다음 달"
        >
          <Ionicons name="chevron-forward" size={20} color={palette.ink} />
        </Pressable>
      </View>

      <View style={s.week}>
        {WEEKDAYS.map((w, i) => (
          <Text
            key={w}
            style={[
              s.weekday,
              i === 0 && { color: palette.stamp },
              i === 6 && { color: palette.saturday },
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
                    dow === 0 && { color: palette.stamp },
                    dow === 6 && { color: palette.saturday },
                    !inMonth && { opacity: 0.32 },
                    disabled && { opacity: 0.25 },
                    !isSelected && isToday && { color: palette.stamp, fontWeight: '700' },
                    isSelected && { color: palette.inkLight, fontWeight: '700' },
                  ]}
                >
                  {d.getDate()}
                </Text>
              </View>
              <View style={s.dots}>
                {dayColors.slice(0, 3).map((c, i) => (
                  <View key={i} style={[s.dot, { backgroundColor: c || palette.accent }]} />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function createStyles(palette: ReturnType<typeof getSeasonTheme>) {
  return StyleSheet.create({
    sheet: {
      backgroundColor: palette.paper,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: palette.line,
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
      borderBottomColor: palette.paperDeep,
    },
    navBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: palette.paperDeep,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleWrap: {
      alignItems: 'center',
    },
    eyebrow: {
      fontSize: 10,
      letterSpacing: 1.4,
      color: palette.inkSub,
      fontWeight: '600',
    },
    monthText: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.ink,
      marginTop: 1,
    },
    week: {
      flexDirection: 'row',
      marginTop: 6,
      paddingBottom: 4,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.line,
    },
    weekday: {
      flex: 1,
      textAlign: 'center',
      fontSize: 12,
      fontWeight: '600',
      color: palette.inkSub,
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
      backgroundColor: palette.accent,
    },
    today: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: palette.stamp,
      backgroundColor: palette.todayFill,
    },
    dayText: {
      fontSize: 14.5,
      color: palette.ink,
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
}
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getSeasonTheme, type SeasonSetting } from '@/lib/season';

export const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
export const WEEKDAYS_ONLY = [1, 2, 3, 4, 5];
export const FULL_WEEK = [1, 2, 3, 4, 5, 6, 0];

export const ENTRY_COLORS = getSeasonTheme('auto').entryColors;

const HOUR_H = 52;

export function formatMin(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

/** 시간표에 표시할 시간 범위 (기본 9~18시, 일정에 맞춰 확장) */
export function hourRange(starts: number[], ends: number[]): [number, number] {
  const minStart = starts.length ? Math.min(...starts) : 9 * 60;
  const maxEnd = ends.length ? Math.max(...ends) : 18 * 60;
  return [Math.min(9, Math.floor(minStart / 60)), Math.max(18, Math.ceil(maxEnd / 60))];
}

/** 시간표 칸에 그릴 블록 (수업/휴강/개인 일정 공통) */
export type GridBlock = {
  key: string;
  day: number;
  start: number;
  end: number;
  title: string;
  sub?: string;
  color: string;
  variant?: 'normal' | 'cancelled' | 'personal';
};

type BlocksProps = {
  mode: 'blocks';
  days: number[];
  blocks: GridBlock[];
  /** 요일 아래 표시할 날짜 (예: { 1: "11/16" }) */
  dayDates?: Record<number, string>;
  /** 블록 아래 보조 정보(강의실 등) 표시 여부 */
  showSub?: boolean;
  onPressBlock?: (b: GridBlock) => void;
  onPressEmpty?: (day: number, hour: number) => void;
  season?: SeasonSetting;
};

type HeatProps = {
  mode: 'heat';
  days: number[];
  dayDates?: Record<number, string>;
  /** `${day}|${slot}` (slot = 30분 단위 index) → 바쁜 사람 수 */
  busy: Map<string, number>;
  total: number;
  range: [number, number];
  selected?: string | null;
  onPressSlot?: (day: number, slot: number) => void;
  season?: SeasonSetting;
};

export function TimetableGrid(props: BlocksProps | HeatProps) {
  const palette = useMemo(() => getSeasonTheme(props.season ?? 'auto'), [props.season]);
  const s = useMemo(() => createStyles(palette), [palette]);

  const [startHour, endHour] =
    props.mode === 'blocks'
      ? hourRange(
          props.blocks.map((b) => b.start),
          props.blocks.map((b) => b.end),
        )
      : props.range;
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const height = hours.length * HOUR_H;

  return (
    <View style={s.sheet}>
      {/* 요일 헤더 */}
      <View style={s.headerRow}>
        <View style={s.timeCol} />
        {props.days.map((d) => (
          <Text
            key={d}
            style={[
              s.dayHeader,
              d === 0 && { color: palette.stamp },
              d === 6 && { color: palette.saturday },
            ]}
          >
            {DAY_LABELS[d]}
            {props.dayDates?.[d] ? (
              <Text style={s.dayDate}>
                {'\n'}
                {props.dayDates[d]}
              </Text>
            ) : null}
          </Text>
        ))}
      </View>

      <View style={{ flexDirection: 'row' }}>
        {/* 시간 라벨 */}
        <View style={[s.timeCol, { height }]}>
          {hours.map((h) => (
            <Text key={h} style={[s.hourLabel, { top: (h - startHour) * HOUR_H - 6 }]}>
              {h}
            </Text>
          ))}
        </View>

        {props.days.map((d) => (
          <View key={d} style={[s.dayCol, { height }]}>
            {/* 시간 격자 */}
            {hours.map((h) => (
              <View key={h} style={[s.hourLine, { top: (h - startHour) * HOUR_H }]} />
            ))}

            {props.mode === 'blocks' ? (
              <>
                {props.onPressEmpty &&
                  hours.map((h) => (
                    <Pressable
                      key={`e${h}`}
                      onPress={() => props.onPressEmpty!(d, h)}
                      style={[s.emptyCell, { top: (h - startHour) * HOUR_H }]}
                      accessibilityLabel={`${DAY_LABELS[d]}요일 ${h}시에 추가`}
                    />
                  ))}
                {props.blocks
                  .filter((b) => b.day === d)
                  .map((b) => {
                    const top = ((b.start - startHour * 60) / 60) * HOUR_H;
                    const h = ((b.end - b.start) / 60) * HOUR_H;
                    const cancelled = b.variant === 'cancelled';
                    const personal = b.variant === 'personal';
                    const blockColor = b.color || palette.entryColors[0];
                    return (
                      <Pressable
                        key={b.key}
                        onPress={() => props.onPressBlock?.(b)}
                        style={[
                          s.block,
                          { top, height: Math.max(h - 2, 18), backgroundColor: blockColor },
                          cancelled && s.cancelled,
                          personal && {
                            backgroundColor: palette.paper,
                            borderWidth: 1.5,
                            borderStyle: 'dashed',
                            borderColor: blockColor,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            s.blockTitle,
                            cancelled && { color: palette.inkSub, textDecorationLine: 'line-through' },
                            personal && { color: blockColor },
                          ]}
                          numberOfLines={h > 40 ? 2 : 1}
                        >
                          {cancelled ? `휴강 · ${b.title}` : b.title}
                        </Text>
                        {props.showSub !== false && b.sub && h > 50 && !cancelled ? (
                          <Text style={[s.blockSub, personal && { color: palette.inkSub }]} numberOfLines={1}>
                            {b.sub}
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
              </>
            ) : (
              Array.from({ length: hours.length * 2 }, (_, i) => {
                const slot = startHour * 2 + i;
                const key = `${d}|${slot}`;
                const count = props.busy.get(key) ?? 0;
                const ratio = props.total ? count / props.total : 0;
                const selected = props.selected === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => props.onPressSlot?.(d, slot)}
                    style={[
                      s.heatCell,
                      {
                        top: i * (HOUR_H / 2),
                        backgroundColor:
                          count === 0 ? palette.freeSlot : `${palette.stamp}${Math.round((0.18 + 0.65 * ratio) * 255).toString(16).padStart(2, '0')}`,
                      },
                      selected && { borderWidth: 2, borderColor: palette.ink },
                    ]}
                  />
                );
              })
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

function createStyles(palette: ReturnType<typeof getSeasonTheme>) {
  return StyleSheet.create({
    sheet: {
      backgroundColor: palette.paper,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: palette.line,
      paddingHorizontal: 8,
      paddingTop: 10,
      paddingBottom: 10,
    },
    headerRow: {
      flexDirection: 'row',
      marginBottom: 6,
      paddingBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: palette.paperDeep,
    },
    timeCol: { width: 26 },
    dayHeader: {
      flex: 1,
      textAlign: 'center',
      fontSize: 13,
      fontWeight: '700',
      color: palette.ink,
    },
    hourLabel: {
      position: 'absolute',
      right: 5,
      fontSize: 10,
      color: palette.inkMuted,
    },
    dayCol: {
      flex: 1,
      position: 'relative',
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderColor: palette.line,
    },
    hourLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: palette.paperDeep,
    },
    emptyCell: { position: 'absolute', left: 0, right: 0, height: HOUR_H },
    block: {
      position: 'absolute',
      left: 2,
      right: 2,
      borderRadius: 8,
      padding: 4,
      overflow: 'hidden',
    },
    blockTitle: { color: palette.inkLight, fontSize: 11, fontWeight: '700' },
    cancelled: {
      backgroundColor: palette.cancelledBg,
      borderWidth: 1,
      borderColor: palette.line,
      opacity: 0.85,
    },
    dayDate: {
      fontSize: 10,
      fontWeight: '500',
      color: palette.inkMuted,
    },
    blockSub: {
      color: palette.inkLight,
      opacity: 0.9,
      fontSize: 10,
      marginTop: 2,
    },
    heatCell: {
      position: 'absolute',
      left: 1,
      right: 1,
      height: HOUR_H / 2 - 1,
      borderRadius: 4,
    },
  });
}
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode, Ref } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { getSeasonTheme, type SeasonSetting } from '@/lib/season';
import { colorFor, radius, space } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

const defaultDiary = getSeasonTheme('auto');

// ------------------------------------------------------------------ Button
type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  season?: SeasonSetting;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  icon,
  style,
  small,
  season = 'auto',
}: ButtonProps) {
  const diary = getSeasonTheme(season);
  const palette = {
    primary: { bg: diary.accent, fg: diary.inkLight, border: diary.accent },
    secondary: { bg: diary.paper, fg: diary.ink, border: diary.line },
    danger: { bg: diary.paper, fg: diary.stamp, border: diary.stamp },
    ghost: { bg: 'transparent', fg: diary.accent, border: 'transparent' },
  }[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: inactive ? 0.5 : pressed ? 0.82 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Ionicons name={icon} size={small ? 16 : 18} color={palette.fg} style={{ marginRight: 6 }} />}
          <Text style={[styles.buttonText, small && { fontSize: 14 }, { color: palette.fg }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

// ------------------------------------------------------------------ Input
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ marginBottom: space.lg }}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export function Input({ ref, ...props }: TextInputProps & { ref?: Ref<TextInputInstance> }) {
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={defaultDiary.inkMuted}
      {...props}
      style={[styles.input, props.multiline && { minHeight: 96, textAlignVertical: 'top' }, props.style]}
    />
  );
}

// ------------------------------------------------------------------ Card
export function Card({
  children,
  style,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.86 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

// ------------------------------------------------------------------ Avatar
export function Avatar({ id, name, size = 32 }: { id: string | null | undefined; name: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colorFor(id),
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: defaultDiary.inkLight,
      }}
    >
      <Text style={{ color: defaultDiary.inkLight, fontWeight: '700', fontSize: size * 0.42 }}>
        {(name || '?').slice(0, 1)}
      </Text>
    </View>
  );
}

// ------------------------------------------------------------------ Misc
export function EmptyState({ icon, title, hint }: { icon: IconName; title: string; hint?: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={38} color={defaultDiary.inkMuted} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint ? <Text style={styles.emptyHint}>{hint}</Text> : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.empty}>
      <ActivityIndicator color={defaultDiary.accent} />
    </View>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={[styles.row, { justifyContent: 'space-between', marginTop: space.lg, marginBottom: space.sm }]}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {right}
    </View>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  /** badge: 0보다 크면 라벨 옆에 빨간 숫자 표시 (예: 안 읽은 공지 수) */
  options: { value: T; label: string; badge?: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const active = o.value === value;
        const badge = o.badge && o.badge > 0 ? (o.badge > 99 ? '99+' : String(o.badge)) : null;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[styles.segment, active && styles.segmentActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={badge ? `${o.label}, 안 읽은 글 ${badge}개` : o.label}
          >
            <View style={[styles.row, { gap: 4 }]}>
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{o.label}</Text>
              {badge && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badge}</Text>
                </View>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
  color = defaultDiary.accent,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        active
          ? { backgroundColor: color, borderColor: color }
          : { backgroundColor: defaultDiary.paper, borderColor: defaultDiary.line },
      ]}
    >
      <Text style={{ color: active ? defaultDiary.inkLight : defaultDiary.ink, fontSize: 13, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Fab({ onPress, icon = 'add' }: { onPress: () => void; icon?: IconName }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
      accessibilityLabel="추가"
    >
      <Ionicons name={icon} size={28} color={defaultDiary.inkLight} />
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  button: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSmall: { height: 36, paddingHorizontal: space.md, borderRadius: radius.sm },
  buttonText: { fontSize: 16, fontWeight: '600' },
  label: { fontSize: 13.5, fontWeight: '700', color: defaultDiary.inkSub, marginBottom: 6, letterSpacing: 0.2 },
  input: {
    borderWidth: 1,
    borderColor: defaultDiary.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    fontSize: 16,
    color: defaultDiary.ink,
    backgroundColor: defaultDiary.paper,
  },
  card: {
    backgroundColor: defaultDiary.paper,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: 1,
    borderColor: defaultDiary.line,
    marginBottom: space.md,
  },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: defaultDiary.inkSub },
  emptyHint: { fontSize: 14, color: defaultDiary.inkMuted, textAlign: 'center', paddingHorizontal: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: defaultDiary.ink },
  segmented: {
    flexDirection: 'row',
    backgroundColor: defaultDiary.paperDeep,
    borderRadius: radius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: defaultDiary.line,
  },
  segment: { flex: 1, paddingVertical: 8, borderRadius: radius.sm, alignItems: 'center' },
  segmentActive: {
    backgroundColor: defaultDiary.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: defaultDiary.line,
    shadowColor: defaultDiary.ink,
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  segmentText: { fontSize: 14, color: defaultDiary.inkSub, fontWeight: '600' },
  segmentTextActive: { color: defaultDiary.accent, fontWeight: '700' },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    backgroundColor: defaultDiary.stamp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: defaultDiary.inkLight, fontSize: 11, fontWeight: '800' },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, marginRight: 8, marginBottom: 8 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: defaultDiary.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: defaultDiary.inkLight,
    shadowColor: defaultDiary.ink,
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  screen: { flex: 1, backgroundColor: defaultDiary.bg },
  content: { padding: space.lg, paddingBottom: 120 },
  title: { fontSize: 18, fontWeight: '700', color: defaultDiary.ink },
  sub: { fontSize: 14, color: defaultDiary.inkSub },
  muted: { fontSize: 13, color: defaultDiary.inkMuted },
});
git add .
git commit -m "Add seasonal diary color themes"
git push
