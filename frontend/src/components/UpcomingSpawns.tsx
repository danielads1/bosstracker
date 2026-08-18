import type { Boss } from '../types';
import Countdown from './Countdown';
import StatusBadge from './StatusBadge';
import { remaining, calculateWindowProgress, formatWeekdayDate, getServerMeta } from '../utils';
import { getBossTactics } from '../data/bossTactics';

type Props = {
  bosses: Boss[];
  now: number;
  onSelectBoss?: (boss: Boss) => void;
  selectedBossKey?: string;
};

export default function UpcomingSpawns({
  bosses,
  now,
  onSelectBoss,
  selectedBossKey,
}: Props) {
  return (
    <aside className="mu-side-panel upcoming-timeline-panel" id="respawns">
      <div className="mu-panel-header">
        <div className="panel-title-group">
          <span className="panel-emblem">⚡</span>
          <div>
            <p>ORDEM DOS PRÓXIMOS RESPAWNS</p>
            <span>FILA CRONOLÓGICA DE SPAWN</span>
          </div>
        </div>
        <span className="mu-count-badge">{bosses.length}</span>
      </div>

      <div className="mu-timeline-list">
        {bosses.length === 0 ? (
          <div className="timeline-empty">Nenhum boss encontrado nos filtros.</div>
        ) : (
          bosses.map((boss, index) => {
            const tactics = getBossTactics(boss.boss);
            const seconds = remaining(boss.spawnMin, now).total;
            const windowInfo = calculateWindowProgress(boss.spawnMin, boss.spawnMax, now);
            const isWindowOpen = boss.type === 'window' && windowInfo.isOpen;
            const bossKey = `${boss.boss}-${boss.server}`;
            const isSelected = selectedBossKey === bossKey;
            const serverMeta = getServerMeta(boss.server);

            return (
              <div
                className={`mu-timeline-card ${seconds === 0 || isWindowOpen ? 'is-ready-card' : ''} ${
                  isSelected ? 'is-selected-card' : ''
                }`}
                key={bossKey}
                onClick={() => onSelectBoss?.(boss)}
                role="button"
                tabIndex={0}
                title="Clique para inspecionar este boss no topo"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    onSelectBoss?.(boss);
                  }
                }}
              >
                <span className="mu-rank-num">#{index + 1}</span>

                <div
                  className="mu-timeline-avatar"
                  style={{ backgroundImage: `url(${tactics.image})` }}
                />

                <div className="mu-timeline-info">
                  <div className="timeline-name-line">
                    <b className="timeline-boss-name">{boss.boss}</b>
                    <span className="timeline-server-pill">{boss.server}</span>
                    <span className={`timeline-cat-pill ${serverMeta.badgeClass}`}>{serverMeta.badgeLabel}</span>
                  </div>
                  <span className="timeline-date-preview">
                    {boss.type === 'window'
                      ? `Janela: ${formatWeekdayDate(boss.spawnMin)}`
                      : `Previsão: ${formatWeekdayDate(boss.spawnMin)}`}
                  </span>
                </div>

                <div className="mu-timeline-status-col">
                  <Countdown spawn={boss.spawnMin} now={now} />
                  <StatusBadge
                    status={boss.status}
                    available={seconds === 0}
                    windowOpen={isWindowOpen}
                    compact
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
