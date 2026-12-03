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
    accent: '#528256',
    stamp: '#D15B74',
    saturday: '#467494',
    inkLight: '#FFFDFD',
    todayFill: '#FBE3E9',
    cancelledBg: '#EDE1E4',
    freeSlot: 'rgba(82, 130, 86, 0.16)',
    entryColors: ['#528256', '#D15B74', '#467494', '#C4933F', '#72889C', '#937199', '#C4724E', '#448576'],
  },
  summer: {
    season: 'summer',
    label: '여름',
    bg: '#D8EEF2',
    paper: '#FAFEFF',
    paperDeep: '#C3E2E8',
    line: '#A8CFD6',
    ink: '#1E3138',
    inkSub: '#43606B',
    inkMuted: '#6D8A96',
    accent: '#1F6E7D',
    stamp: '#D26149',
    saturday: '#2F629C',
    inkLight: '#FAFEFF',
    todayFill: '#FCECE7',
    cancelledBg: '#D4E4E8',
    freeSlot: 'rgba(31, 110, 125, 0.16)',
    entryColors: ['#1F6E7D', '#D26149', '#2F629C', '#CE9B2E', '#469586', '#6276D1', '#C25163', '#23678F'],
  },
  autumn: {
    season: 'autumn',
    label: '가을',
    bg: '#F3DFC1',
    paper: '#FFFDF8',
    paperDeep: '#E8CEA8',
    line: '#D6B88D',
    ink: '#382B1E',
    inkSub: '#6E5A46',
    inkMuted: '#96806A',
    accent: '#B8563E',
    stamp: '#66785A',
    saturday: '#4E6B8A',
    inkLight: '#FFFDF8',
    todayFill: '#FBE8DF',
    cancelledBg: '#EADDC8',
    freeSlot: 'rgba(184, 86, 62, 0.16)',
    entryColors: ['#B8563E', '#66785A', '#4E6B8A', '#C48A2C', '#926276', '#666A94', '#A64638', '#468276'],
  },
  winter: {
    season: 'winter',
    label: '겨울',
    bg: '#DCE4F2',
    paper: '#FAFBFD',
    paperDeep: '#C8D4E8',
    line: '#AEBDD6',
    ink: '#212B38',
    inkSub: '#47576B',
    inkMuted: '#708196',
    accent: '#3B5B82',
    stamp: '#9F3F49',
    saturday: '#345270',
    inkLight: '#FAFBFD',
    todayFill: '#FBE8EB',
    cancelledBg: '#D5DDEA',
    freeSlot: 'rgba(59, 91, 130, 0.16)',
    entryColors: ['#3B5B82', '#9F3F49', '#527371', '#83643E', '#626491', '#345270', '#AD5B50', '#467266'],
  },
};

export function getSeasonTheme(setting: SeasonSetting = 'auto', date: Date = new Date()): SeasonPalette {
  const activeSeason = setting === 'auto' ? getCurrentSeason(date) : setting;
  return PALETTES[activeSeason];
}
