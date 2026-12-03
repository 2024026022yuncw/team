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
    bg: '#E7EFE0',
    paper: '#FCFDF9',
    paperDeep: '#DCE7D2',
    line: '#C5D3B8',
    ink: '#293326',
    inkSub: '#53624F',
    inkMuted: '#7E8D79',
    accent: '#548558',
    stamp: '#CF6E80',
    saturday: '#467494',
    inkLight: '#FCFDF9',
    todayFill: '#FCECEF',
    cancelledBg: '#E1E7DC',
    freeSlot: 'rgba(84, 133, 88, 0.16)',
    entryColors: ['#548558', '#CF6E80', '#467494', '#C4933F', '#72889C', '#937199', '#C4724E', '#448576'],
  },
  summer: {
    season: 'summer',
    label: '여름',
    bg: '#DFEDF0',
    paper: '#FAFEFF',
    paperDeep: '#CFE2E6',
    line: '#B6CDD2',
    ink: '#213239',
    inkSub: '#47616C',
    inkMuted: '#728C97',
    accent: '#277582',
    stamp: '#D26149',
    saturday: '#34669E',
    inkLight: '#FAFEFF',
    todayFill: '#FCECE7',
    cancelledBg: '#DCE6E9',
    freeSlot: 'rgba(39, 117, 130, 0.16)',
    entryColors: ['#277582', '#D26149', '#34669E', '#CE9B2E', '#469586', '#6276D1', '#C25163', '#23678F'],
  },
  autumn: {
    season: 'autumn',
    label: '가을',
    bg: '#EFE3CB',
    paper: '#FCF9F2',
    paperDeep: '#E5D5B6',
    line: '#D2C09E',
    ink: '#352C23',
    inkSub: '#6E5F4E',
    inkMuted: '#94836E',
    accent: '#66785A',
    stamp: '#C25F47',
    saturday: '#516E8E',
    inkLight: '#FFFDF9',
    todayFill: '#FCECE6',
    cancelledBg: '#E8DFCE',
    freeSlot: 'rgba(102, 120, 90, 0.16)',
    entryColors: ['#718365', '#51748D', '#C25F47', '#BE8B35', '#926276', '#666A94', '#B04B3F', '#468276'],
  },
  winter: {
    season: 'winter',
    label: '겨울',
    bg: '#E2E8F0',
    paper: '#FAFBFD',
    paperDeep: '#D2DCE8',
    line: '#B8C5D4',
    ink: '#232C37',
    inkSub: '#4B596B',
    inkMuted: '#758496',
    accent: '#416385',
    stamp: '#9F3F49',
    saturday: '#37546E',
    inkLight: '#FAFBFD',
    todayFill: '#FBE8EB',
    cancelledBg: '#DCE2EA',
    freeSlot: 'rgba(65, 99, 133, 0.16)',
    entryColors: ['#416385', '#9F3F49', '#527371', '#83643E', '#626491', '#37546E', '#AD5B50', '#467266'],
  },
};

export function getSeasonTheme(setting: SeasonSetting = 'auto', date: Date = new Date()): SeasonPalette {
  const activeSeason = setting === 'auto' ? getCurrentSeason(date) : setting;
  return PALETTES[activeSeason];
}
git add src/lib/season.ts
git commit -m "Sharpen seasonal background and surface contrast"
git push
