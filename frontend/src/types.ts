export type BossStatus = 'upcoming' | 'alive' | 'missed';

export type Boss = {
  boss:     string;
  type:     'fixed' | 'window';
  player:   string;
  server:   string;
  map:      string;
  morte:    string;
  spawnMin: string;
  spawnMax: string | null;
  status:   BossStatus;
};

export type ContractFilterStatus = 'all' | 'alive' | 'soon' | 'pinned';
export type ServerCategoryFilter = 'all' | 'vip' | 'hunt' | 'noob' | 'mid' | 'free';
export type ActiveTab = 'radar' | 'hall-of-fame' | 'history';

export interface PlayerRanking {
  player: string;
  totalKills: number;
  favoriteBoss: string | null;
  favoriteBossKills: number;
  favoriteServer: string | null;
  byBoss: Record<string, number>;
  lastKillDate: string;
  lastKillBoss: string;
  lastKillServer: string;
}

export interface BossSpecificHunter {
  player: string;
  kills: number;
}

export interface HistoricalKill {
  boss: string;
  server: string;
  map: string;
  player: string;
  morte: string;
  morteDate: string;
  timestamp: number;
}

export interface RankingData {
  totalRecordedKills: number;
  filteredKillsCount: number;
  leaderboard: PlayerRanking[];
  rankingsByBoss: Record<string, BossSpecificHunter[]>;
  bossKillCounts: Record<string, number>;
  recentKills: HistoricalKill[];
}

export type FilterState = {
  searchQuery: string;
  selectedBoss: string;
  selectedServer: string;
  serverCategoryFilter: ServerCategoryFilter;
  statusFilter: ContractFilterStatus;
};
