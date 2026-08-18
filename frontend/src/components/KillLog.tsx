import { useState, useMemo } from 'react';
import type { Boss, HistoricalKill } from '../types';
import { timeSince, getServerMeta } from '../utils';
import { getBossTactics } from '../data/bossTactics';

type Props = {
  bosses?: Boss[];
  historicalKills?: HistoricalKill[];
  now: number;
  onSelectBoss?: (boss: Boss) => void;
  isFullView?: boolean;
};

export default function KillLog({
  bosses = [],
  historicalKills = [],
  now,
  onSelectBoss,
  isFullView = false,
}: Props) {
  const [selectedBoss, setSelectedBoss] = useState('Todos');
  const [selectedServer, setSelectedServer] = useState('Todos');
  const [searchPlayer, setSearchPlayer] = useState('');
  const [limit, setLimit] = useState(isFullView ? 100 : 30);

  const bossNames = useMemo(() => {
    const list = historicalKills.length > 0 ? historicalKills.map((k) => k.boss) : bosses.map((b) => b.boss);
    return ['Todos', ...Array.from(new Set(list)).sort()];
  }, [bosses, historicalKills]);

  const serverNames = useMemo(() => {
    const list = historicalKills.length > 0 ? historicalKills.map((k) => k.server) : bosses.map((b) => b.server);
    return ['Todos', ...Array.from(new Set(list)).sort()];
  }, [bosses, historicalKills]);

  // Se estiver na aba histórica completa, usa historicalKills; se não, usa o feed de bosses
  const items = useMemo(() => {
    if (historicalKills.length > 0) {
      return historicalKills.filter((item) => {
        if (selectedBoss !== 'Todos' && item.boss !== selectedBoss) return false;
        if (selectedServer !== 'Todos' && item.server !== selectedServer) return false;
        if (searchPlayer && !item.player.toLowerCase().includes(searchPlayer.toLowerCase())) return false;
        return true;
      });
    }

    return bosses.filter((item) => {
      if (selectedBoss !== 'Todos' && item.boss !== selectedBoss) return false;
      if (selectedServer !== 'Todos' && item.server !== selectedServer) return false;
      if (searchPlayer && !item.player.toLowerCase().includes(searchPlayer.toLowerCase())) return false;
      return true;
    });
  }, [historicalKills, bosses, selectedBoss, selectedServer, searchPlayer]);

  return (
    <section className={`mu-kill-archive ${isFullView ? 'is-full-page' : ''}`} id="historico">
      <div className="mu-panel-header">
        <div className="panel-title-group">
          <span className="panel-emblem">📜</span>
          <div>
            <p>{isFullView ? 'HISTÓRICO COMPLETO DE ABATES GRAVADOS' : 'HISTÓRICO OFICIAL DE ABATES'}</p>
            <span>REGISTRO DE CAÇADORES E ÚLTIMAS MORTES NO MEGAMU</span>
          </div>
        </div>
        <span className="mu-count-badge">
          {items.length} {items.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      {/* Barra de Filtros do Histórico */}
      <div className="history-filter-bar">
        <div className="history-search-box">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Filtrar por jogador..."
            value={searchPlayer}
            onChange={(e) => setSearchPlayer(e.target.value)}
          />
        </div>

        <div className="history-selectors">
          <select value={selectedBoss} onChange={(e) => setSelectedBoss(e.target.value)}>
            {bossNames.map((b) => (
              <option key={b} value={b}>
                {b === 'Todos' ? 'Todos os Bosses' : b}
              </option>
            ))}
          </select>

          <select value={selectedServer} onChange={(e) => setSelectedServer(e.target.value)}>
            {serverNames.map((s) => (
              <option key={s} value={s}>
                {s === 'Todos' ? 'Todos os Servidores' : s}
              </option>
            ))}
          </select>

          {isFullView && (
            <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
              <option value={50}>Exibir 50</option>
              <option value={100}>Exibir 100</option>
              <option value={250}>Exibir 250</option>
            </select>
          )}
        </div>
      </div>

      <div className="mu-table-container">
        <div className="mu-log-table">
          <div className="mu-log-header-row">
            <span>ALVO DO MEGAMU</span>
            <span>SERVIDOR & TIPO</span>
            <span>MAPA</span>
            <span>CAÇADOR (PLAYER)</span>
            <span>DATA DO ABATE</span>
            <span>TEMPO DECORRIDO</span>
          </div>

          {items.slice(0, limit).map((item, idx) => {
            const tactics = getBossTactics(item.boss);
            const serverMeta = getServerMeta(item.server);
            const itemKey = `${item.boss}-${item.server}-${item.morte}-${idx}`;

            return (
              <div
                className="mu-log-data-row"
                key={itemKey}
                onClick={() => {
                  if ('spawnMin' in item && onSelectBoss) {
                    onSelectBoss(item as Boss);
                  }
                }}
                title={'spawnMin' in item ? 'Clique para inspecionar no topo' : undefined}
                role="button"
                tabIndex={0}
              >
                <span className="log-boss-cell">
                  <span
                    className="log-boss-mini-thumb"
                    style={{ backgroundImage: `url(${tactics.image})` }}
                  />
                  <b>{item.boss}</b>
                </span>

                <span className="log-server-cell-wrap">
                  <span className="log-server-badge">{item.server}</span>
                  <span className={`log-cat-pill ${serverMeta.badgeClass}`}>{serverMeta.badgeLabel}</span>
                </span>

                <span className="log-map-cell">
                  📍 {item.map || tactics.map.split(' ')[0]}
                </span>

                <span className="log-hunter-cell">
                  <b>⚔️ {item.player || 'Não identificado'}</b>
                </span>

                <span className="log-date-cell">
                  {item.morte}
                </span>

                <span className="log-elapsed-cell">
                  {timeSince(item.morte, now)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
