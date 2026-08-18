import { useMemo, useState, useEffect, useRef } from 'react';
import type { Boss, ContractFilterStatus, ServerCategoryFilter, ActiveTab } from './types';
import Header from './components/Header';
import BossHero from './components/BossHero';
import ServerSelector from './components/ServerSelector';
import BossCard from './components/BossCard';
import UpcomingSpawns from './components/UpcomingSpawns';
import KillLog from './components/KillLog';
import HallOfFame from './components/HallOfFame';
import { useBossData } from './hooks/useBossData';
import { useRankings } from './hooks/useRankings';
import { remaining, calculateWindowProgress, getServerMeta } from './utils';
import { playSpawnAlert, playUpcomingAlert } from './utils/audioNotifier';

type Group = 'fixed' | 'window';
const groupInfo: Record<Group, { title: string; description: string }> = {
  fixed: {
    title: 'RESPAWN DE HORÁRIO FIXO',
    description: 'Bosses com contagem exata e pontual pós-morte (Selupan, Nix, Nightmare)',
  },
  window: {
    title: 'JANELAS DE RESPAWN VARIÁVEL (MIN / MAX)',
    description: 'Bosses com faixa de horário provável (Lord Ferea, God of Darkness, Core Magriffy, Lord Silvester)',
  },
};

export default function App() {
  const { bosses, now, updatedAt, loading, error, refresh } = useBossData();

  // Aba ativa
  const [activeTab, setActiveTab] = useState<ActiveTab>('radar');

  // Filtros
  const [selectedBoss, setSelectedBoss] = useState('Todos');
  const [selectedServer, setSelectedServer] = useState('Todos');
  const [serverCategoryFilter, setServerCategoryFilter] = useState<ServerCategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<ContractFilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Rankings e Hall da Fama
  const { data: rankingData, loading: loadingRankings, refresh: refreshRankings } = useRankings(selectedBoss, selectedServer);

  // Boss atualmente inspecionado no Banner Principal
  const [focusedBossKey, setFocusedBossKey] = useState<string | null>(null);

  // Alvos fixados (persistência em localStorage)
  const [pinnedKeys, setPinnedKeys] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bq_pinned_bosses');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Preferência de som
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('bq_sound_enabled');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  // Acordeões de grupo
  const [closed, setClosed] = useState<Record<Group, boolean>>({
    fixed: false,
    window: false,
  });

  const notifiedBossesRef = useRef<Set<string>>(new Set());

  // Salva alvos fixados
  useEffect(() => {
    try {
      localStorage.setItem('bq_pinned_bosses', JSON.stringify(pinnedKeys));
    } catch (e) {
      console.warn('Erro ao salvar alvos fixados:', e);
    }
  }, [pinnedKeys]);

  // Salva preferência de som
  useEffect(() => {
    try {
      localStorage.setItem('bq_sound_enabled', JSON.stringify(soundEnabled));
    } catch (e) {
      console.warn('Erro ao salvar preferência de som:', e);
    }
  }, [soundEnabled]);

  // Alertas sonoros automáticos
  useEffect(() => {
    if (!soundEnabled || bosses.length === 0) return;

    bosses.forEach((boss) => {
      const key = `${boss.boss}-${boss.server}`;
      const isPinned = pinnedKeys.includes(key);
      const rem = remaining(boss.spawnMin, now);
      const windowInfo = calculateWindowProgress(boss.spawnMin, boss.spawnMax, now);
      const isAliveOrWindow = rem.total === 0 || (boss.type === 'window' && windowInfo.isOpen);

      if (isAliveOrWindow && !notifiedBossesRef.current.has(`${key}-spawn`)) {
        notifiedBossesRef.current.add(`${key}-spawn`);
        playSpawnAlert();
      }

      if (isPinned && rem.total > 0 && rem.total <= 300 && !notifiedBossesRef.current.has(`${key}-soon`)) {
        notifiedBossesRef.current.add(`${key}-soon`);
        playUpcomingAlert();
      }
    });
  }, [bosses, now, pinnedKeys, soundEnabled]);

  const togglePin = (key: string) => {
    setPinnedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleRefreshAll = () => {
    refresh();
    refreshRankings();
  };

  // Listas de opções
  const bossNames = useMemo(() => {
    const set = new Set(bosses.map((b) => b.boss));
    return ['Todos', ...Array.from(set).sort()];
  }, [bosses]);

  const serverNames = useMemo(() => {
    const set = new Set(bosses.map((b) => b.server));
    return ['Todos', ...Array.from(set).sort()];
  }, [bosses]);

  // Bosses filtrados
  const filteredBosses = useMemo(() => {
    return bosses.filter((boss) => {
      const bossKey = `${boss.boss}-${boss.server}`;
      const isPinned = pinnedKeys.includes(bossKey);
      const rem = remaining(boss.spawnMin, now);
      const windowInfo = calculateWindowProgress(boss.spawnMin, boss.spawnMax, now);
      const isAvailable = rem.total === 0;
      const isWindowOpen = boss.type === 'window' && windowInfo.isOpen;
      const serverMeta = getServerMeta(boss.server);

      // Filtro por Nome
      if (selectedBoss !== 'Todos' && boss.boss !== selectedBoss) return false;

      // Filtro por Servidor Específico
      if (selectedServer !== 'Todos' && boss.server !== selectedServer) return false;

      // Filtro por Categoria do Servidor
      if (serverCategoryFilter !== 'all' && serverMeta.category !== serverCategoryFilter) return false;

      // Filtro por Busca de Texto
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = boss.boss.toLowerCase().includes(query);
        const matchServer = boss.server.toLowerCase().includes(query);
        const matchPlayer = boss.player ? boss.player.toLowerCase().includes(query) : false;
        const matchMap = boss.map ? boss.map.toLowerCase().includes(query) : false;
        if (!matchName && !matchServer && !matchPlayer && !matchMap) return false;
      }

      // Filtro de Status
      if (statusFilter === 'pinned' && !isPinned) return false;
      if (statusFilter === 'alive' && !isAvailable && !isWindowOpen) return false;
      if (statusFilter === 'soon' && (rem.total <= 0 || rem.total > 1800)) return false;

      return true;
    });
  }, [bosses, selectedBoss, selectedServer, serverCategoryFilter, statusFilter, searchQuery, pinnedKeys, now]);

  // Contadores para o Seletor
  const statusCounts = useMemo(() => {
    let alive = 0;
    let soon = 0;

    bosses.forEach((boss) => {
      const rem = remaining(boss.spawnMin, now);
      const windowInfo = calculateWindowProgress(boss.spawnMin, boss.spawnMax, now);
      if (rem.total === 0 || (boss.type === 'window' && windowInfo.isOpen)) {
        alive++;
      } else if (rem.total > 0 && rem.total <= 1800) {
        soon++;
      }
    });

    return {
      all: bosses.length,
      alive,
      soon,
      pinned: pinnedKeys.length,
    };
  }, [bosses, now, pinnedKeys]);

  const serverCategoryCounts = useMemo(() => {
    const counts: Record<ServerCategoryFilter, number> = { all: bosses.length, vip: 0, hunt: 0, noob: 0, mid: 0, free: 0 };
    bosses.forEach((b) => {
      const meta = getServerMeta(b.server);
      counts[meta.category]++;
    });
    return counts;
  }, [bosses]);

  // Contadores por Boss e por Servidor
  const bossCounts = useMemo(() => {
    const counts: Record<string, number> = { Todos: bosses.length };
    bosses.forEach((b) => {
      counts[b.boss] = (counts[b.boss] || 0) + 1;
    });
    return counts;
  }, [bosses]);

  const serverCounts = useMemo(() => {
    const counts: Record<string, number> = { Todos: bosses.length };
    bosses.forEach((b) => {
      counts[b.server] = (counts[b.server] || 0) + 1;
    });
    return counts;
  }, [bosses]);

  // Boss em Foco no Banner
  const focusedBoss = useMemo(() => {
    if (focusedBossKey) {
      const found = bosses.find((b) => `${b.boss}-${b.server}` === focusedBossKey);
      if (found) return found;
    }
    // Fallback: Próximo boss a nascer
    return bosses.length > 0 ? bosses[0] : null;
  }, [bosses, focusedBossKey]);

  // Bosses agrupados por tipo
  const grouped = useMemo(() => {
    const groups: Record<Group, Boss[]> = { fixed: [], window: [] };
    filteredBosses.forEach((b) => {
      if (b.type === 'fixed') groups.fixed.push(b);
      else groups.window.push(b);
    });
    return groups;
  }, [filteredBosses]);

  return (
    <div className="professional-gaming-theme">
      {/* Header com Abas */}
      <Header
        updatedAt={updatedAt}
        loading={loading || loadingRankings}
        onRefresh={handleRefreshAll}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main>
        {error && (
          <div className="error-banner" role="alert">
            <strong>⚠️ Falha de Conexão:</strong> {error}. Exibindo dados locais em cache.
          </div>
        )}

        {/* ==================================================================
            ABA 1: RADAR DE RESPAWNS
           ================================================================== */}
        {activeTab === 'radar' && (
          <>
            {/* Banner Principal do Boss em Foco / Próximo a Nascer */}
            {focusedBoss && (
              <BossHero
                boss={focusedBoss}
                now={now}
                isPinned={pinnedKeys.includes(`${focusedBoss.boss}-${focusedBoss.server}`)}
                onTogglePin={togglePin}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled(!soundEnabled)}
                isAutomaticNext={!focusedBossKey}
              />
            )}

            {/* Barra de Estatísticas */}
            <section className="stats-glass-bar">
              <div className="stat-glass-card">
                <span className="stat-glass-icon">🛡️</span>
                <div>
                  <span className="stat-value">{bosses.length}</span>
                  <span className="stat-label">MONITORES ATIVOS</span>
                </div>
              </div>

              <div className="stat-glass-card">
                <span className="stat-glass-icon">🟢</span>
                <div>
                  <span className="stat-value">{statusCounts.alive}</span>
                  <span className="stat-label">VIVOS / JANELA ABERTA</span>
                </div>
              </div>

              <div className="stat-glass-card">
                <span className="stat-glass-icon">⏳</span>
                <div>
                  <span className="stat-value">{statusCounts.soon}</span>
                  <span className="stat-label">RESPAWN EM ATÉ 30M</span>
                </div>
              </div>

              <div className="stat-glass-card">
                <span className="stat-glass-icon">⭐</span>
                <div>
                  <span className="stat-value">{pinnedKeys.length}</span>
                  <span className="stat-label">ALVOS FIXADOS</span>
                </div>
              </div>
            </section>

            {/* Filtros e Seletores de Servidor */}
            <ServerSelector
              bosses={bossNames}
              activeBoss={selectedBoss}
              servers={serverNames}
              activeServer={selectedServer}
              activeServerCategory={serverCategoryFilter}
              onServerCategoryChange={setServerCategoryFilter}
              counts={bossCounts}
              serverCounts={serverCounts}
              categoryCounts={serverCategoryCounts}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              pinnedCount={statusCounts.pinned}
              aliveCount={statusCounts.alive}
              soonCount={statusCounts.soon}
              totalFiltered={filteredBosses.length}
              totalAll={bosses.length}
              onBoss={setSelectedBoss}
              onServer={setSelectedServer}
              onResetFilters={() => {
                setSelectedBoss('Todos');
                setSelectedServer('Todos');
                setServerCategoryFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
              }}
            />

            {/* Grid Principal de Cards + Sidebar */}
            <div className="app-tracker-layout" id="bosses">
              <div className="app-cards-feed">
                <div className="feed-header">
                  <div>
                    <p className="feed-kicker">CATÁLOGO TÁTICO</p>
                    <h2 className="feed-title">Todos os Bosses em Monitoramento</h2>
                  </div>
                  <span className="feed-badge">{filteredBosses.length} alvos listados</span>
                </div>

                {filteredBosses.length === 0 ? (
                  <div className="empty-feed-box">
                    <p>Nenhum boss encontrado para os filtros selecionados.</p>
                    <button
                      type="button"
                      className="empty-reset-btn"
                      onClick={() => {
                        setSelectedBoss('Todos');
                        setSelectedServer('Todos');
                        setServerCategoryFilter('all');
                        setStatusFilter('all');
                        setSearchQuery('');
                      }}
                    >
                      Limpar Filtros
                    </button>
                  </div>
                ) : (
                  (['window', 'fixed'] as Group[]).map((groupKey) => {
                    const list = grouped[groupKey];
                    if (list.length === 0) return null;
                    const isClosed = closed[groupKey];
                    const info = groupInfo[groupKey];

                    return (
                      <section className="group-accordion" key={groupKey}>
                        <button
                          type="button"
                          className="accordion-trigger"
                          onClick={() =>
                            setClosed((prev) => ({
                              ...prev,
                              [groupKey]: !prev[groupKey],
                            }))
                          }
                        >
                          <span className="accordion-bullet">
                            {groupKey === 'window' ? '◈' : '◆'}
                          </span>
                          <div className="accordion-text">
                            <b>{info.title}</b>
                            <small>{info.description}</small>
                          </div>
                          <span className="accordion-chevron">
                            {isClosed ? '+' : '−'}
                          </span>
                        </button>

                        {!isClosed && (
                          <div className="modern-card-grid">
                            {list.map((boss) => {
                              const key = `${boss.boss}-${boss.server}`;
                              return (
                                <BossCard
                                  key={key}
                                  boss={boss}
                                  now={now}
                                  isFocused={focusedBossKey === key}
                                  isPinned={pinnedKeys.includes(key)}
                                  onSelect={(b) => {
                                    setFocusedBossKey(`${b.boss}-${b.server}`);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  onTogglePin={togglePin}
                                />
                              );
                            })}
                          </div>
                        )}
                      </section>
                    );
                  })
                )}
              </div>

              {/* Sidebar: Linha do Tempo dos Próximos Spawns */}
              <aside className="app-sidebar-sticky">
                <UpcomingSpawns
                  bosses={bosses}
                  now={now}
                  selectedBossKey={focusedBossKey || undefined}
                  onSelectBoss={(b) => {
                    setFocusedBossKey(`${b.boss}-${b.server}`);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </aside>
            </div>

            {/* Histórico Recente de Abates */}
            <KillLog
              bosses={bosses}
              now={now}
              onSelectBoss={(b) => {
                setFocusedBossKey(`${b.boss}-${b.server}`);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}

        {/* ==================================================================
            ABA 2: HALL DA FAMA (QUEM MATOU MAIS)
           ================================================================== */}
        {activeTab === 'hall-of-fame' && (
          <HallOfFame
            data={rankingData}
            loading={loadingRankings}
            bossFilter={selectedBoss}
            onBossFilterChange={setSelectedBoss}
            serverFilter={selectedServer}
            onServerFilterChange={setSelectedServer}
            bossList={bossNames}
            serverList={serverNames}
          />
        )}

        {/* ==================================================================
            ABA 3: HISTÓRICO COMPLETO DE ABATES GRAVADOS
           ================================================================== */}
        {activeTab === 'history' && (
          <KillLog
            bosses={bosses}
            historicalKills={rankingData?.recentKills || []}
            now={now}
            isFullView
            onSelectBoss={(b) => {
              setFocusedBossKey(`${b.boss}-${b.server}`);
              setActiveTab('radar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* Rodapé Oficial */}
      <footer className="pro-site-footer">
        <div className="footer-content">
          <img src="/assets/megamu_logo.png" alt="MegaMU" className="footer-logo" />
          <p>MegaMU Boss Radar & Caçadores © 2026 — Sincronizado automaticamente com o log oficial.</p>
          <p>
            Desenvolvido para caçadas de elite com alerta em tempo real.
          </p>
        </div>
      </footer>
    </div>
  );
}
