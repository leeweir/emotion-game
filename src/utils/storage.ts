export type WeatherZone = 'green' | 'yellow' | 'red' | 'blue';

export interface BraverySun {
  id: string;
  title: string;
  praiseVoice: string;
  createdAt: string;
}

export interface SOSRecord {
  id: string;
  timestamp: string;
  initialZone: WeatherZone;
  bridgeCardTitle?: string;
}

export interface SavedArtwork {
  id: string;
  dataUrl: string;
  title: string;
  createdAt: string;
}

export interface GameProgress {
  dewdrops: number;
  goldenShields: number;
  savedArtworks: SavedArtwork[];
  unlockedDecor: string[];
  pendingSuns: BraverySun[];
  claimedSuns: BraverySun[];
  sosRecords: SOSRecord[];
  completedModules: string[];
  sessionActivitiesDone: number;
  isSleeping: boolean;
}

const STORAGE_KEY = 'huhu_forest_progress_v1';

const DEFAULT_PROGRESS: GameProgress = {
  dewdrops: 3, // 初始赠送3颗露珠，方便小朋友体验树屋装扮的正向反馈
  goldenShields: 0,
  savedArtworks: [],
  unlockedDecor: ['cushion'],
  pendingSuns: [],
  claimedSuns: [],
  sosRecords: [],
  completedModules: [],
  sessionActivitiesDone: 0,
  isSleeping: false,
};

export function loadProgress(): GameProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(next: GameProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export interface DecorItem {
  id: string;
  name: string;
  cost: number;
  desc: string;
}

export const TREEHOUSE_DECOR_ITEMS: DecorItem[] = [
  { id: 'cushion', name: '云朵软抱枕', cost: 2, desc: '生气或累了可以抱紧软乎乎的靠垫' },
  { id: 'windchime', name: '星星木风铃', cost: 2, desc: '微风吹过会发出叮咚的安静歌声' },
  { id: 'mushroom', name: '暖光小蘑菇', cost: 3, desc: '在角落亮起暖暖的微光守护呼呼' },
  { id: 'plant', name: '四叶草盆栽', cost: 3, desc: '每次深呼吸都会跟着轻轻摇摆' },
  { id: 'garland', name: '森林彩旗串', cost: 4, desc: '记录每一次勇敢停下来的小胜利' },
  { id: 'sleepingbag', name: '月亮小睡窝', cost: 4, desc: '玩累了钻进去美美睡午觉' },
];

export const PARENT_BRAVERY_TEMPLATES = [
  {
    key: 'no_throw',
    title: '写错字或没搭好时，忍住没有摔东西',
    praiseVoice: '爸爸妈妈悄悄告诉我，你今天遇到没做好或者写错字的时候，忍住了没有摔东西！呼呼为你感到超级骄傲！',
  },
  {
    key: 'good_sport',
    title: '比赛或游戏输了，慢慢平静下来了',
    praiseVoice: '听说你今天游戏输了的时候，虽然心里有点不甘心，但很快就让自己平静下来了！你的大脑又升级啦！',
  },
  {
    key: 'pause_breath',
    title: '快发火时记得先喊暂停或深呼吸',
    praiseVoice: '太棒啦！你在黄色小火苗快变火山的时候，记得用暂停魔法和深呼吸帮自己降温，你是真正的火苗小侦探！',
  },
  {
    key: 'repair_talk',
    title: '发完脾气后愿意和好、说出感受',
    praiseVoice: '每个人都会有生气的时候，但你今天冷静下来后愿意好好沟通和好，这是特别勇敢的森林魔法！',
  },
  {
    key: 'calm_exit',
    title: '约定时间到了，顺顺利利放下平板',
    praiseVoice: '谢谢你遵守约定，温柔地跟呼呼说再见并放下平板，呼呼把最亮的一颗太阳果送给你！',
  },
];
