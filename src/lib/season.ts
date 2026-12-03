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
