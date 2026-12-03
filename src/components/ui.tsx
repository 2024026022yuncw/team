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

import { colorFor, colors, radius, space } from '@/lib/theme';

const diary = {
  bg: '#F5EFE2',
  paper: '#FAF6EE',
  paperDeep: '#EFE7D6',
  line: '#DFD4BE',
  ink: '#3A3128',
  inkSub: '#756756',
  inkMuted: '#9B8C78',
  accent: '#6E7F63', // 세이지 그린
  stamp: '#C96A52', // 테라코타 스탬프
  inkLight: '#FFFDF9',
};

export type IconName = ComponentProps<typeof Ionicons>['name'];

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
};

export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, small }: ButtonProps) {
  const primaryBg = colors.primary ?? diary.accent;
  const dangerFg = colors.danger ?? diary.stamp;
  const palette = {
    primary: { bg: primaryBg, fg: diary.inkLight, border: primaryBg },
    secondary: { bg: diary.paper, fg: diary.ink, border: diary.line },
    danger: { bg: diary.paper, fg: dangerFg, border: dangerFg },
    ghost: { bg: 'transparent', fg: primaryBg, border: 'transparent' },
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
      placeholderTextColor={diary.inkMuted}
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
        borderColor: diary.inkLight,
      }}
    >
      <Text style={{ color: diary.inkLight, fontWeight: '700', fontSize: size * 0.42 }}>
        {(name || '?').slice(0, 1)}
      </Text>
    </View>
  );
}

// ------------------------------------------------------------------ Misc
export function EmptyState({ icon, title, hint }: { icon: IconName; title: string; hint?: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={38} color={diary.inkMuted} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint ? <Text style={styles.emptyHint}>{hint}</Text> : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.empty}>
      <ActivityIndicator color={colors.primary ?? diary.accent} />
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
  color = colors.primary ?? diary.accent,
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
          : { backgroundColor: diary.paper, borderColor: diary.line },
      ]}
    >
      <Text style={{ color: active ? diary.inkLight : diary.ink, fontSize: 13, fontWeight: '600' }}>{label}</Text>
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
      <Ionicons name={icon} size={28} color={diary.inkLight} />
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
  label: { fontSize: 13.5, fontWeight: '700', color: diary.inkSub, marginBottom: 6, letterSpacing: 0.2 },
  input: {
    borderWidth: 1,
    borderColor: diary.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    fontSize: 16,
    color: diary.ink,
    backgroundColor: diary.paper,
  },
  card: {
    backgroundColor: diary.paper,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: 1,
    borderColor: diary.line,
    marginBottom: space.md,
  },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: diary.inkSub },
  emptyHint: { fontSize: 14, color: diary.inkMuted, textAlign: 'center', paddingHorizontal: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: diary.ink },
  segmented: {
    flexDirection: 'row',
    backgroundColor: diary.paperDeep,
    borderRadius: radius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: diary.line,
  },
  segment: { flex: 1, paddingVertical: 8, borderRadius: radius.sm, alignItems: 'center' },
  segmentActive: {
    backgroundColor: diary.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: diary.line,
    shadowColor: diary.ink,
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  segmentText: { fontSize: 14, color: diary.inkSub, fontWeight: '600' },
  segmentTextActive: { color: colors.primary ?? diary.accent, fontWeight: '700' },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    backgroundColor: colors.danger ?? diary.stamp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: diary.inkLight, fontSize: 11, fontWeight: '800' },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, marginRight: 8, marginBottom: 8 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary ?? diary.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: diary.inkLight,
    shadowColor: diary.ink,
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  screen: { flex: 1, backgroundColor: diary.bg },
  content: { padding: space.lg, paddingBottom: 120 },
  title: { fontSize: 18, fontWeight: '700', color: diary.ink },
  sub: { fontSize: 14, color: diary.inkSub },
  muted: { fontSize: 13, color: diary.inkMuted },
});
