import { useState } from 'react';
import type { Boss } from '../types';
import { formatWeekdayDate, remaining, timeSince, calculateWindowProgress, generateGuildReport, getServerMeta } from '../utils';
import { getBossTactics } from '../data/bossTactics';
import { useCardSpotlight } from '../hooks/useCardSpotlight';
import Countdown from './Countdown';
import StatusBadge from './StatusBadge';

type Props = {
  boss: Boss;
  now: number;
  isFocused: boolean;
  isPinned: boolean;
  onSelect: (boss: Boss) => void;
  onTogglePin: (key: string) => void;
};

export default function BossCard({
  boss,
  now,
  isFocused,
  isPinned,
  onSelect,
  onTogglePin,
}: Props) {
  const [copied, setCopied] = useState(false);
  const tactics = getBossTactics(boss.boss);
  const bossKey = `${boss.boss}-${boss.server}`;
  const serverMeta = getServerMeta(boss.server);
  const { ref, onMouseMove, onMouseLeave } = useCardSpotlight<HTMLElement>();

  const rem = remaining(boss.spawnMin, now);
  const isAvailable = rem.total === 0;
  const windowInfo = calculateWindowProgress(boss.spawnMin, boss.spawnMax, now);
  const isWindowOpen = boss.type === 'window' && windowInfo.isOpen;
  const isUrgent = isAvailable || isWindowOpen || (rem.total > 0 && rem.total <= 900);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const text = generateGuildReport(boss, now);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTogglePin(bossKey);
  };

  return (
    <article
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={`mu-boss-card spotlight-card ${isFocused ? 'card-is-focused' : ''} ${
        isUrgent ? 'card-is-urgent' : ''
      } ${isPinned ? 'card-is-pinned' : ''}`}
      onClick={() => onSelect(boss)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onSelect(boss);
        }
      }}
    >
      {/* Camada de Borda Iluminada pelo Cursor (Spotlight Border) */}
      <div className="card-spotlight-border" aria-hidden="true" />

      {/* Laser Beam animado para alvos com janela aberta ou vivos */}
      {(isWindowOpen || isAvailable) && <div className="card-laser-beam" />}

      {/* Imagem de Fundo do Card com Gradiente e Profundidade */}
      <div
        className="card-bg-artwork"
        style={{ backgroundImage: `url(${tactics.image})` }}
      />
      <div className="card-artwork-tint" />

      {/* Cabeçalho do Card */}
      <div className="card-top-header">
        <div className="card-boss-meta">
          <div className="card-threat-stars">
            {'★'.repeat(tactics.threatLevel)}
          </div>
          <h3 className="card-boss-name">{boss.boss}</h3>
          <div className="card-server-badges-row">
            <span className="card-server-tag">{boss.server}</span>
            <span className={`card-category-tag ${serverMeta.badgeClass}`}>
              {serverMeta.badgeLabel}
            </span>
          </div>
        </div>

        <div className="card-pin-wrap">
          <button
            type="button"
            className={`card-pin-btn ${isPinned ? 'pinned' : ''}`}
            onClick={handlePin}
            title={isPinned ? 'Desafixar alvo' : 'Fixar no topo'}
          >
            {isPinned ? '★' : '☆'}
          </button>
        </div>
      </div>

      {/* Badge de Status e Mapa */}
      <div className="card-status-line">
        <StatusBadge
          status={boss.status}
          available={isAvailable}
          windowOpen={isWindowOpen}
          compact
        />
        <span className="card-map-text">📍 {tactics.map.split(' ')[0]}</span>
      </div>

      {/* Bloco de Horário e Previsão de Respawn */}
      <div className="card-time-box">
        {boss.type === 'window' ? (
          <div className="card-window-content">
            <span className="card-time-label">FAIXA DE RESPAWN:</span>
            <div className="card-window-dates">
              <span>De: <b>{formatWeekdayDate(boss.spawnMin)}</b></span>
              {boss.spawnMax && (
                <span>Até: <b>{formatWeekdayDate(boss.spawnMax)}</b></span>
              )}
            </div>

            <div className="card-mini-track">
              <div
                className={`card-track-fill ${isWindowOpen ? 'open' : ''}`}
                style={{ width: `${windowInfo.progress}%` }}
              />
            </div>
            <span className="card-window-state-text">
              {isWindowOpen
                ? '🟢 JANELA ABERTA AGORA!'
                : `⏳ Inicia em ${rem.display}`}
            </span>
          </div>
        ) : (
          <div className="card-fixed-content">
            <span className="card-time-label">RESPAWN EXATO PREVISTO:</span>
            <Countdown spawn={boss.spawnMin} now={now} />
            <span className="card-exact-date">
              📅 {formatWeekdayDate(boss.spawnMin)}
            </span>
          </div>
        )}
      </div>

      {/* Último Caçador */}
      <div className="card-killer-footer">
        <span className="killer-label">Último Abate:</span>
        <span className="killer-player">
          {boss.player ? `⚔️ ${boss.player}` : 'Não registrado'} ({timeSince(boss.morte, now)})
        </span>
      </div>

      {/* Botão de Inspecionar / Copiar */}
      <div className="card-bottom-actions">
        <span className="card-inspect-hint">
          {isFocused ? '▶ Em Foco' : '🔍 Inspecionar'}
        </span>
        <button
          type="button"
          className="card-copy-btn"
          onClick={handleCopy}
          title="Copiar dados para a Guilda"
        >
          {copied ? '✓ Copiado' : '📋 Copiar'}
        </button>
      </div>
    </article>
  );
}