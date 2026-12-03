import { getSeasonTheme } from '@/lib/season';

const season = getSeasonTheme('auto');

export const colors = {
  primary: season.accent,
  primarySoft: season.paperDeep,
  text: season.ink,
  textSub: season.inkSub,
  textMuted: season.inkMuted,
  border: season.line,
  bg: season.bg,
  card: season.paper,
  danger: season.stamp,
  success: season.accent,
  warning: '#B87D3B',git add src/lib/theme.ts
git commit -m "Test autumn season theme"
git push
  sunday: season.stamp,
  saturday: season.saturday,
};

// 멤버별 아바타 색 (user id 해시로 고정, 계절 팔레트 연동)
const AVATAR_COLORS = season.entryColors;

export function colorFor(id: string | null | undefined): string {
  if (!id) return colors.textMuted;
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export const radius = { sm: 8, md: 12, lg: 16 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };