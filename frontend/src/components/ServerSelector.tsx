import type { ContractFilterStatus, ServerCategoryFilter } from '../types';

type Props = {
  bosses: string[];
  activeBoss: string;
  servers: string[];
  activeServer: string;
  activeServerCategory: ServerCategoryFilter;
  onServerCategoryChange: (cat: ServerCategoryFilter) => void;
  counts: Record<string, number>;
  serverCounts: Record<string, number>;
  categoryCounts: Record<ServerCategoryFilter, number>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: ContractFilterStatus;
  onStatusFilterChange: (status: ContractFilterStatus) => void;
  pinnedCount: number;
  aliveCount: number;
  soonCount: number;
  totalFiltered: number;
  totalAll: number;
  onBoss: (name: string) => void;
  onServer: (name: string) => void;
  onResetFilters: () => void;
};

export default function ServerSelector({
  bosses,
  activeBoss,
  servers,
  activeServer,
  activeServerCategory,
  onServerCategoryChange,
  counts,
  serverCounts,
  categoryCounts,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  pinnedCount,
  aliveCount,
  soonCount,
  totalFiltered,
  totalAll,
  onBoss,
  onServer,
  onResetFilters,
}: Props) {
  const isAnyFilterActive =
    activeBoss !== 'Todos' ||
    activeServer !== 'Todos' ||
    activeServerCategory !== 'all' ||
    statusFilter !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <section className="mu-control-bar" id="filtros">
      {/* Linha 1: Busca e Filtros Rápidos de Status */}
      <div className="mu-filter-search-row">
        <div className="mu-search-wrapper">
          <span className="mu-search-icon">🔍</span>
          <input
            type="text"
            className="mu-search-input"
            placeholder="Buscar por Boss, Servidor, Jogador ou Mapa..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="mu-clear-btn"
              onClick={() => onSearchChange('')}
              title="Limpar busca"
            >
              ✕
            </button>
          )}
        </div>

        <div className="mu-status-pills">
          <button
            type="button"
            className={`mu-status-btn ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => onStatusFilterChange('all')}
          >
            Todos <i>{totalAll}</i>
          </button>
          <button
            type="button"
            className={`mu-status-btn btn-alive ${statusFilter === 'alive' ? 'active' : ''}`}
            onClick={() => onStatusFilterChange('alive')}
          >
            🟢 Vivos / Janela <i>{aliveCount}</i>
          </button>
          <button
            type="button"
            className={`mu-status-btn btn-soon ${statusFilter === 'soon' ? 'active' : ''}`}
            onClick={() => onStatusFilterChange('soon')}
          >
            ⏱️ Próximos (&lt; 2h) <i>{soonCount}</i>
          </button>
          <button
            type="button"
            className={`mu-status-btn btn-pinned ${statusFilter === 'pinned' ? 'active' : ''}`}
            onClick={() => onStatusFilterChange('pinned')}
          >
            ⭐ Fixados <i>{pinnedCount}</i>
          </button>
        </div>

        {isAnyFilterActive && (
          <button
            type="button"
            className="mu-reset-btn"
            onClick={onResetFilters}
            title="Limpar todos os filtros"
          >
            ↺ Limpar Filtros
          </button>
        )}
      </div>

      {/* Linha 2: Tipo de Servidor (VIP / Hunt / 149rr / 190rr / Free) */}
      <div className="mu-filter-chips-row">
        <b className="filter-title">TIPO SERVIDOR:</b>
        <div className="mu-chips-group">
          <button
            type="button"
            className={`mu-chip ${activeServerCategory === 'all' ? 'selected' : ''}`}
            onClick={() => onServerCategoryChange('all')}
          >
            TODOS OS TIPOS
          </button>
          <button
            type="button"
            className={`mu-chip chip-vip ${activeServerCategory === 'vip' ? 'selected' : ''}`}
            onClick={() => onServerCategoryChange('vip')}
          >
            ⭐ VIP (Sv14 pra cima) <span className="chip-counter">{categoryCounts.vip || 0}</span>
          </button>
          <button
            type="button"
            className={`mu-chip chip-hunt ${activeServerCategory === 'hunt' ? 'selected' : ''}`}
            onClick={() => onServerCategoryChange('hunt')}
          >
            🎯 HUNT (Sv19) <span className="chip-counter">{categoryCounts.hunt || 0}</span>
          </button>
          <button
            type="button"
            className={`mu-chip chip-noob ${activeServerCategory === 'noob' ? 'selected' : ''}`}
            onClick={() => onServerCategoryChange('noob')}
          >
            🔰 INICIANTE ≤149 RR (Sv10) <span className="chip-counter">{categoryCounts.noob || 0}</span>
          </button>
          <button
            type="button"
            className={`mu-chip chip-mid ${activeServerCategory === 'mid' ? 'selected' : ''}`}
            onClick={() => onServerCategoryChange('mid')}
          >
            🛡️ INTERMEDIÁRIO 190 RR (Sv11/12) <span className="chip-counter">{categoryCounts.mid || 0}</span>
          </button>
          <button
            type="button"
            className={`mu-chip chip-free ${activeServerCategory === 'free' ? 'selected' : ''}`}
            onClick={() => onServerCategoryChange('free')}
          >
            🌐 FREE (Sv1 ao 9) <span className="chip-counter">{categoryCounts.free || 0}</span>
          </button>
        </div>
      </div>

      {/* Linha 3: Filtro por Boss */}
      <div className="mu-filter-chips-row">
        <b className="filter-title">FILTRAR BOSS:</b>
        <div className="mu-chips-group">
          {['Todos', ...bosses].map((boss) => (
            <button
              key={boss}
              type="button"
              onClick={() => onBoss(boss)}
              className={`mu-chip ${boss === activeBoss ? 'selected' : ''}`}
            >
              {boss === 'Todos' ? 'TODOS OS BOSSES' : boss}
              {boss !== 'Todos' && <span className="chip-counter">{counts[boss] || 0}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Linha 4: Filtro por Servidor Específico */}
      <div className="mu-filter-chips-row">
        <b className="filter-title">SERVIDOR:</b>
        <div className="mu-chips-group">
          {['Todos', ...servers].map((server) => (
            <button
              key={server}
              type="button"
              onClick={() => onServer(server)}
              className={`mu-chip ${server === activeServer ? 'selected' : ''}`}
            >
              {server === 'Todos' ? 'TODOS' : server}
              {server !== 'Todos' && <span className="chip-counter">{serverCounts[server] || 0}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mu-filter-info-footer">
        <span>Exibindo <b>{totalFiltered}</b> de <b>{totalAll}</b> bosses de respawn monitorados</span>
      </div>
    </section>
  );
}
