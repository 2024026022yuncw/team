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
    bg: '#F7E6EA',
    paper: '#FFFDFD',
    paperDeep: '#EED6DC',
    line: '#DFC2CA',
    ink: '#33262A',
    inkSub: '#665057',
    inkMuted: '#917A81',
    accent: '#4F8254',
    stamp: '#D15B74',
    saturday: '#467494',
    inkLight: '#FFFDFD',
    todayFill: '#FBE3E9',
    cancelledBg: '#EDE1E4',
    freeSlot: 'rgba(79, 130, 84, 0.16)',
    entryColors: ['#4F8254', '#D15B74', '#467494', '#C4933F', '#72889C', '#937199', '#C4724E', '#448576'],
  },
  summer: {
    season: 'summer',
    label: '여름',
    bg: '#F5EBB8',
    paper: '#FFFDF5',
    paperDeep: '#E6D896',
    line: '#D4C274',
    ink: '#2E2B1C',
    inkSub: '#5E583B',
    inkMuted: '#877F58',
    accent: '#1E638C',
    stamp: '#C9563C',
    saturday: '#2F6F68',
    inkLight: '#FFFDF5',
    todayFill: '#FDF4D2',
    cancelledBg: '#EAE2C3',
    freeSlot: 'rgba(30, 99, 140, 0.16)',
    entryColors: ['#1E638C', '#C9563C', '#2F6F68', '#B88422', '#6C5FA8', '#3B7EA1', '#D16D47', '#4D7C44'],
  },
  autumn: {
    season: 'autumn',
    label: '가을',
    bg: '#F2E3C9',
    paper: '#FFFDF8',
    paperDeep: '#E3CFAF',
    line: '#CCB38D',
    ink: '#33271B',
    inkSub: '#63503D',
    inkMuted: '#8C7660',
    accent: '#4F6E47',
    stamp: '#B54E35',
    saturday: '#3E6285',
    inkLight: '#FFFDF8',
    todayFill: '#FCEAD7',
    cancelledBg: '#E6D9C3',
    freeSlot: 'rgba(79, 110, 71, 0.16)',
    entryColors: ['#4F6E47', '#B54E35', '#3E6285', '#C2862B', '#85586F', '#3C7570', '#9E4232', '#6B783E'],
  },
  winter: {
    season: 'winter',
    label: '겨울',
    bg: '#ECEFF6',
    paper: '#FCFDFE',
    paperDeep: '#DCE2EE',
    line: '#C3CCE0',
    ink: '#1E2433',
    inkSub: '#4B556B',
    inkMuted: '#788399',
    accent: '#A31D3B',
    stamp: '#285A8C',
    saturday: '#366096',
    inkLight: '#FCFDFE',
    todayFill: '#F7E6EB',
    cancelledBg: '#E1E5EF',
    freeSlot: 'rgba(163, 29, 59, 0.16)',
    entryColors: ['#A31D3B', '#285A8C', '#4D5C94', '#B56B2A', '#6D4C94', '#366096', '#C23856', '#3A6B82'],
  },
};

export function getSeasonTheme(setting: SeasonSetting = 'spring', date: Date = new Date()): SeasonPalette {
  const activeSeason = setting === 'auto' ? getCurrentSeason(date) : setting;
  return PALETTES[activeSeason];
}
