import { useState } from 'react';
import type { RankingData, PlayerRanking } from '../types';
import { getBossTactics } from '../data/bossTactics';
import { getServerMeta } from '../utils';

type Props = {
  data: RankingData | null;
  loading: boolean;
  bossFilter: string;
  onBossFilterChange: (boss: string) => void;
  serverFilter: string;
  onServerFilterChange: (server: string) => void;
  bossList: string[];
  serverList: string[];
};

export default function HallOfFame({
  data,
  loading,
  bossFilter,
  onBossFilterChange,
  serverFilter,
  onServerFilterChange,
  bossList,
  serverList,
}: Props) {
  const [selectedView, setSelectedView] = useState<'general' | 'by-boss'>('general');
  const [activeBossTab, setActiveBossTab] = useState<string>('Lord Ferea');
  const [searchPlayer, setSearchPlayer] = useState('');

  if (!data && loading) {
    return (
      <div className="loading-state">
        <i />
        <b>Carregando Hall da Fama e histórico de caçadores...</b>
      </div>
    );
  }

  if (!data || data.leaderboard.length === 0) {
    return (
      <div className="empty-feed-box">
        <p>Nenhum registro de caçador encontrado para os filtros selecionados.</p>
      </div>
    );
  }

  const filteredLeaderboard = data.leaderboard.filter((p) => {
    if (!searchPlayer) return true;
    return p.player.toLowerCase().includes(searchPlayer.toLowerCase());
  });

  const top3 = filteredLeaderboard.slice(0, 3);

  const currentBossRanking = data.rankingsByBoss[activeBossTab] || [];
  const currentBossTactics = getBossTactics(activeBossTab);

  return (
    <section className="hall-of-fame-section" id="hall-da-fama">
      {/* Cabeçalho do Hall da Fama */}
      <div className="hof-header-banner">
        <div className="hof-title-group">
          <span className="hof-badge-tag">🏆 RANKING OFICIAL DE CAÇADORES</span>
          <h2 className="hof-main-title">Quem Matou Mais? — Hall da Fama MegaMU</h2>
          <p className="hof-subtitle">
            Histórico acumulado de todos os abates legítimos registrados nos servidores.
          </p>
        </div>

        <div className="hof-stats-summary">
          <div className="hof-stat-pill">
            <span>TOTAL DE ABATES GRAVADOS</span>
            <b>{data.totalRecordedKills}</b>
          </div>
          <div className="hof-stat-pill">
            <span>CAÇADORES ÚNICOS</span>
            <b>{data.leaderboard.length}</b>
          </div>
        </div>
      </div>

      {/* Barra de Navegação entre Visão Geral e Por Boss */}
      <div className="hof-nav-bar">
        <div className="hof-view-switch">
          <button
            type="button"
            className={`hof-switch-btn ${selectedView === 'general' ? 'active' : ''}`}
            onClick={() => setSelectedView('general')}
          >
            👑 Ranking Geral (Todos os Bosses)
          </button>
          <button
            type="button"
            className={`hof-switch-btn ${selectedView === 'by-boss' ? 'active' : ''}`}
            onClick={() => setSelectedView('by-boss')}
          >
            🎯 Ranking Individual por Boss
          </button>
        </div>

        {selectedView === 'general' && (
          <div className="hof-filters-group">
            <div className="hof-search-input-wrap">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Buscar jogador..."
                value={searchPlayer}
                onChange={(e) => setSearchPlayer(e.target.value)}
              />
            </div>

            <select
              className="hof-select"
              value={bossFilter}
              onChange={(e) => onBossFilterChange(e.target.value)}
            >
              <option value="Todos">Todos os Bosses</option>
              {bossList.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              className="hof-select"
              value={serverFilter}
              onChange={(e) => onServerFilterChange(e.target.value)}
            >
              <option value="Todos">Todos os Servidores</option>
              {serverList.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* VISÃO 1: RANKING GERAL */}
      {selectedView === 'general' && (
        <div className="hof-general-view">
          {/* PÓDIO DOS TOP 3 */}
          {top3.length > 0 && (
            <div className="hof-podium-grid">
              {/* 2º Lugar */}
              {top3[1] && (
                <div className="podium-card rank-2">
                  <div className="podium-medal">🥈 2º LUGAR</div>
                  <h3 className="podium-player-name">{top3[1].player}</h3>
                  <div className="podium-kills-count">
                    <b>{top3[1].totalKills}</b>
                    <span>ABATES</span>
                  </div>
                  <div className="podium-details">
                    <span>Especialidade: <b>{top3[1].favoriteBoss || '—'}</b></span>
                    <span>Servidor: <b>{top3[1].favoriteServer || '—'}</b></span>
                  </div>
                </div>
              )}

              {/* 1º Lugar (Campeão Supremo) */}
              {top3[0] && (
                <div className="podium-card rank-1">
                  <div className="podium-crown">👑</div>
                  <div className="podium-medal">🥇 1º LUGAR — CAMPEÃO</div>
                  <h3 className="podium-player-name">{top3[0].player}</h3>
                  <div className="podium-kills-count">
                    <b>{top3[0].totalKills}</b>
                    <span>ABATES TOTAIS</span>
                  </div>
                  <div className="podium-details">
                    <span>Alvo Favorito: <b>{top3[0].favoriteBoss || '—'}</b> ({top3[0].favoriteBossKills}x)</span>
                    <span>Servidor Principal: <b>{top3[0].favoriteServer || '—'}</b></span>
                    <span className="last-kill-sub">Último abate: {top3[0].lastKillBoss} no {top3[0].lastKillServer} ({top3[0].lastKillDate})</span>
                  </div>
                </div>
              )}

              {/* 3º Lugar */}
              {top3[2] && (
                <div className="podium-card rank-3">
                  <div className="podium-medal">🥉 3º LUGAR</div>
                  <h3 className="podium-player-name">{top3[2].player}</h3>
                  <div className="podium-kills-count">
                    <b>{top3[2].totalKills}</b>
                    <span>ABATES</span>
                  </div>
                  <div className="podium-details">
                    <span>Especialidade: <b>{top3[2].favoriteBoss || '—'}</b></span>
                    <span>Servidor: <b>{top3[2].favoriteServer || '—'}</b></span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TABELA DE CLASSIFICAÇÃO COMPLETA */}
          <div className="hof-table-card">
            <div className="hof-table-header-row">
              <span>POSIÇÃO</span>
              <span>NOME DO CAÇADOR</span>
              <span>TOTAL DE ABATES</span>
              <span>ALVO FAVORITO</span>
              <span>SERVIDOR FAVORITO</span>
              <span>ÚLTIMO ABATE</span>
            </div>

            {filteredLeaderboard.map((p: PlayerRanking, index: number) => {
              const meta = getServerMeta(p.favoriteServer || '');
              return (
                <div className="hof-table-data-row" key={p.player}>
                  <span className="hof-rank-num">
                    {index === 0 && '🥇'}
                    {index === 1 && '🥈'}
                    {index === 2 && '🥉'}
                    {index > 2 && `#${index + 1}`}
                  </span>

                  <span className="hof-player-cell">
                    <b>⚔️ {p.player}</b>
                  </span>

                  <span className="hof-kills-cell">
                    <b>{p.totalKills}</b> mortes
                  </span>

                  <span className="hof-fav-boss-cell">
                    {p.favoriteBoss ? (
                      <span className="fav-boss-chip">
                        🎯 {p.favoriteBoss} ({p.favoriteBossKills}x)
                      </span>
                    ) : (
                      '—'
                    )}
                  </span>

                  <span className="hof-fav-server-cell">
                    {p.favoriteServer ? (
                      <span className={`server-category-pill ${meta.badgeClass}`}>
                        {p.favoriteServer} · {meta.badgeLabel}
                      </span>
                    ) : (
                      '—'
                    )}
                  </span>

                  <span className="hof-last-kill-cell">
                    {p.lastKillDate ? (
                      <small>
                        {p.lastKillBoss} ({p.lastKillServer}) em {p.lastKillDate.split(' ')[0]}
                      </small>
                    ) : (
                      '—'
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VISÃO 2: RANKING INDIVIDUAL POR BOSS */}
      {selectedView === 'by-boss' && (
        <div className="hof-boss-view">
          {/* Seletor de Boss */}
          <div className="hof-boss-selector-row">
            {Object.keys(data.rankingsByBoss).map((bName) => (
              <button
                key={bName}
                type="button"
                className={`hof-boss-tab-btn ${activeBossTab === bName ? 'active' : ''}`}
                onClick={() => setActiveBossTab(bName)}
              >
                {bName} ({data.bossKillCounts[bName] || 0})
              </button>
            ))}
          </div>

          {/* Destaque do Boss e seu Top 10 */}
          <div className="hof-boss-spotlight-card">
            <div className="boss-spotlight-left">
              <img
                src={currentBossTactics.image}
                alt={activeBossTab}
                className="boss-spotlight-img"
              />
              <div className="boss-spotlight-info">
                <h3>{activeBossTab}</h3>
                <p>📍 {currentBossTactics.map} · [{currentBossTactics.coordinates}]</p>
                <span className="spotlight-total-badge">
                  Total de {data.bossKillCounts[activeBossTab] || 0} abates registrados
                </span>
              </div>
            </div>

            <div className="boss-spotlight-ranking">
              <h4>👑 TOP 10 CAÇADORES DE {activeBossTab.toUpperCase()}</h4>
              {currentBossRanking.length === 0 ? (
                <p className="no-kills-text">Nenhum abate registrado ainda para este boss.</p>
              ) : (
                <div className="boss-hunter-list">
                  {currentBossRanking.map((hunter, idx) => (
                    <div className="boss-hunter-row" key={hunter.player}>
                      <span className="boss-hunter-rank">
                        {idx === 0 && '🥇'}
                        {idx === 1 && '🥈'}
                        {idx === 2 && '🥉'}
                        {idx > 2 && `#${idx + 1}`}
                      </span>
                      <b className="boss-hunter-name">⚔️ {hunter.player}</b>
                      <span className="boss-hunter-kills">
                        <b>{hunter.kills}</b> {hunter.kills === 1 ? 'abate' : 'abates'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
