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
    bg: '#EAE2F2',
    paper: '#FDFCFF',
    paperDeep: '#D6C9E3',
    line: '#C0B0D1',
    ink: '#2D2436',
    inkSub: '#5A4B6B',
    inkMuted: '#827294',
    accent: '#B54E35',
    stamp: '#48755C',
    saturday: '#4B6B94',
    inkLight: '#FDFCFF',
    todayFill: '#F5E6F7',
    cancelledBg: '#DFD8E8',
    freeSlot: 'rgba(181, 78, 53, 0.16)',
    entryColors: ['#B54E35', '#48755C', '#4B6B94', '#C48A2C', '#7D538F', '#3E7A78', '#A64638', '#6D7A44'],
  },
  winter: {
    season: 'winter',
    label: '겨울',
    bg: '#DCF0EC',
    paper: '#FAFEFD',
    paperDeep: '#C2E0DA',
    line: '#A4C9C2',
    ink: '#1D302D',
    inkSub: '#43615C',
    inkMuted: '#6A8C86',
    accent: '#8C3449',
    stamp: '#2F628A',
    saturday: '#3B5E8C',
    inkLight: '#FAFEFD',
    todayFill: '#E3F5F1',
    cancelledBg: '#CFE3DF',
    freeSlot: 'rgba(140, 52, 73, 0.16)',
    entryColors: ['#8C3449', '#2F628A', '#47786E', '#9E6B2B', '#5E568F', '#3B5E8C', '#B0465E', '#357369'],
  },
};

export function getSeasonTheme(setting: SeasonSetting = 'auto', date: Date = new Date()): SeasonPalette {
  const activeSeason = setting === 'auto' ? getCurrentSeason(date) : setting;
  return PALETTES[activeSeason];
}
