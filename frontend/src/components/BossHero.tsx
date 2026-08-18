import { useState } from 'react';
import type { Boss } from '../types';
import { formatWeekdayDate, remaining, timeSince, calculateWindowProgress, generateGuildReport, getServerMeta } from '../utils';
import { getBossTactics } from '../data/bossTactics';
import { useCardSpotlight } from '../hooks/useCardSpotlight';
import Countdown from './Countdown';
import StatusBadge from './StatusBadge';
import { playSpawnAlert } from '../utils/audioNotifier';

type Props = {
  boss: Boss;
  now: number;
  isPinned: boolean;
  onTogglePin: (key: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isAutomaticNext?: boolean;
};

export default function BossHero({
  boss,
  now,
  isPinned,
  onTogglePin,
  soundEnabled,
  onToggleSound,
  isAutomaticNext = false,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const tactics = getBossTactics(boss.boss);
  const bossKey = `${boss.boss}-${boss.server}`;
  const rem = remaining(boss.spawnMin, now);
  const isAvailable = rem.total === 0;
  const windowInfo = calculateWindowProgress(boss.spawnMin, boss.spawnMax, now);
  const isWindowOpen = boss.type === 'window' && windowInfo.isOpen;
  const serverMeta = getServerMeta(boss.server);
  const { ref, onMouseMove, onMouseLeave } = useCardSpotlight<HTMLElement>();

  const handleCopyReport = async () => {
    try {
      const text = generateGuildReport(boss, now);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleTestAudio = () => {
    setIsPlayingAudio(true);
    playSpawnAlert();
    setTimeout(() => setIsPlayingAudio(false), 1800);
  };

  const threatStars = '★'.repeat(tactics.threatLevel) + '☆'.repeat(6 - tactics.threatLevel);

  return (
    <section
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={`mu-hero-banner spotlight-card ${isWindowOpen || isAvailable ? 'is-alive-banner' : ''}`}
    >
      {/* Camada de Borda Iluminada pelo Cursor (Spotlight) */}
      <div className="card-spotlight-border" aria-hidden="true" />

      {/* Laser Orbit Beam */}
      <div className="hero-laser-beam" />

      {/* Aura de Fundo com Profundidade */}
      <div
        className="mu-hero-backdrop"
        style={{ backgroundImage: `url(${tactics.image})` }}
      />
      <div className="mu-hero-overlay" />

      {/* Topo do Banner: Status e Indicação */}
      <div className="mu-hero-header">
        <div className="mu-hero-kicker">
          <span className="kicker-emblem">⚡</span>
          <span className="kicker-text">
            {isAutomaticNext ? 'RADAR OFICIAL — PRÓXIMO RESPAWN MEGAMU' : 'ALVO SELECIONADO PARA CAÇADA'}
          </span>
        </div>

        <div className="mu-hero-header-badges">
          <span className={`mu-server-badge ${serverMeta.badgeClass}`}>
            <b>{boss.server}</b>
            <span className="server-category-pill">{serverMeta.badgeLabel}</span>
          </span>

          <span className={`mu-element-badge elem-${tactics.element.toLowerCase()}`}>
            {tactics.element === 'Gelo' && '❄️'}
            {tactics.element === 'Fogo' && '🔥'}
            {tactics.element === 'Escuridão' && '🌑'}
            {tactics.element === 'Vento' && '🌪️'} {tactics.element}
          </span>

          <StatusBadge
            status={boss.status}
            available={isAvailable}
            windowOpen={isWindowOpen}
          />
        </div>
      </div>

      {/* Conteúdo Central */}
      <div className="mu-hero-grid">
        {/* Coluna de Informações e Range de Horário */}
        <div className="mu-hero-info">
          <div className="mu-boss-title-wrap">
            <div className="mu-boss-threat-line">
              <span className="threat-tag">AMEAÇA DO ALVO:</span>
              <span className="threat-stars-gold">{threatStars}</span>
              <span className="respawn-type-pill">
                {boss.type === 'window' ? '◈ JANELA DE HORÁRIO VARIÁVEL' : '◆ RESPAWN DE HORA FIXA'}
              </span>
            </div>

            <h1 className="mu-boss-hero-name">{boss.boss}</h1>

            <div className="mu-hero-spot">
              <span className="spot-map">📍 <b>{tactics.map}</b></span>
              <span className="spot-coords">Spot: <b>[{tactics.coordinates}]</b></span>
            </div>
          </div>

          {/* BOX ULTRA REFINADO: RANGE DE DATA & HORÁRIO */}
          <div className="mu-range-box">
            <div className="range-box-header">
              <span className="range-title-icon">⏱️</span>
              <span className="range-title-text">
                {boss.type === 'window'
                  ? 'FAIXA PROVÁVEL DE NASCIMENTO (RANGE DE DATA E HORA)'
                  : 'HORÁRIO EXATO PREVISTO PARA O RESPAWN'}
              </span>
            </div>

            {boss.type === 'window' ? (
              /* Caso Boss de Janela (Lord Ferea, God of Darkness, Core Magriffy, Lord Silvester) */
              <div className="range-window-body">
                <div className="range-dates-grid">
                  <div className="range-date-card card-start">
                    <span className="range-date-label">PODE NASCER A PARTIR DE:</span>
                    <strong className="range-date-value">
                      {formatWeekdayDate(boss.spawnMin)}
                    </strong>
                    <span className="range-date-sub">(Início da Janela)</span>
                  </div>

                  <div className="range-separator">➔</div>

                  <div className="range-date-card card-end">
                    <span className="range-date-label">LIMITE MÁXIMO ATÉ:</span>
                    <strong className="range-date-value">
                      {boss.spawnMax ? formatWeekdayDate(boss.spawnMax) : '—'}
                    </strong>
                    <span className="range-date-sub">(Fim da Janela)</span>
                  </div>
                </div>

                {/* Status em tempo real */}
                <div className={`range-live-status ${isWindowOpen ? 'status-open-now' : 'status-waiting'}`}>
                  {isWindowOpen ? (
                    <div className="live-status-message">
                      <span className="pulse-icon">🟢</span>
                      <div>
                        <b>JANELA ABERTA AGORA!</b>
                        <p>O boss pode surgir no mapa a qualquer instante até {boss.spawnMax ? formatWeekdayDate(boss.spawnMax) : ''}.</p>
                      </div>
                    </div>
                  ) : rem.total === 0 ? (
                    <div className="live-status-message">
                      <span className="pulse-icon">🟢</span>
                      <div>
                        <b>HORÁRIO ATINGIDO / DISPONÍVEL!</b>
                        <p>Verifique o spot imediatamente no {boss.server} ({serverMeta.categoryLabel}).</p>
                      </div>
                    </div>
                  ) : (
                    <div className="live-status-message">
                      <span className="pulse-icon">⏳</span>
                      <div>
                        <b>FALTAM {rem.display} PARA ABRIR A JANELA</b>
                        <p>Janela de respawn começa em {formatWeekdayDate(boss.spawnMin)}.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Barra de Progresso da Janela */}
                <div className="range-track-wrap">
                  <div className="range-track-bar">
                    <div
                      className={`range-track-fill ${isWindowOpen ? 'active-fill' : ''}`}
                      style={{ width: `${windowInfo.progress}%` }}
                    />
                  </div>
                  <div className="range-track-legend">
                    <span>Início: {formatWeekdayDate(boss.spawnMin)}</span>
                    <span className="pct-text">{windowInfo.progress}% decorrido</span>
                    <span>Término: {boss.spawnMax ? formatWeekdayDate(boss.spawnMax) : ''}</span>
                  </div>
                </div>
              </div>
            ) : (
              /* Caso Boss Fixo (Selupan, Nix, Nightmare) */
              <div className="range-fixed-body">
                <div className="fixed-spawn-row">
                  <div className="fixed-target-time">
                    <span className="fixed-label">HORÁRIO EXATO DE RETORNO:</span>
                    <strong className="fixed-value">
                      {formatWeekdayDate(boss.spawnMin)}
                    </strong>
                    <p className="fixed-explain">
                      Respawn fixo e pontual no {boss.server} ({serverMeta.categoryLabel}).
                    </p>
                  </div>

                  <div className="fixed-countdown-col">
                    <span className="fixed-countdown-label">TEMPO RESTANTE:</span>
                    <Countdown spawn={boss.spawnMin} now={now} large />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dossiê Rápido: Último Abate & Drops */}
          <div className="mu-quick-dossier">
            <div className="dossier-cell">
              <span className="cell-label">ÚLTIMO ABATE REGISTRADO:</span>
              <span className="cell-value killer-val">
                ⚔️ {boss.player ? <b>{boss.player}</b> : 'Não identificado'}
              </span>
              <span className="cell-sub">{boss.morte} ({timeSince(boss.morte, now)})</span>
            </div>

            <div className="dossier-cell">
              <span className="cell-label">PRINCIPAIS DROPS ESPERADOS:</span>
              <div className="mu-drops-chips">
                {tactics.topDrops.slice(0, 3).map((d, i) => (
                  <span className="drop-chip" key={i}>💎 {d}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Botões de Ação do Jogador com Efeito Hover */}
          <div className="mu-actions-bar">
            <button
              type="button"
              className={`mu-btn mu-btn-pin ${isPinned ? 'is-active' : ''}`}
              onClick={() => onTogglePin(bossKey)}
            >
              {isPinned ? '⭐ Alvo Fixado' : '☆ Fixar Alvo'}
            </button>

            <button
              type="button"
              className={`mu-btn mu-btn-sound ${soundEnabled ? 'is-active' : ''}`}
              onClick={onToggleSound}
            >
              {soundEnabled ? '🔔 Alarme Ligado' : '🔕 Alarme Desligado'}
            </button>

            <button
              type="button"
              className={`mu-btn mu-btn-test ${isPlayingAudio ? 'is-playing' : ''}`}
              onClick={handleTestAudio}
              title="Testar som de batalha"
            >
              {isPlayingAudio ? (
                <>
                  <span className="audio-wave-anim">
                    <span /><span /><span />
                  </span>
                  Tocando...
                </>
              ) : (
                '🔊 Testar Alarme'
              )}
            </button>

            <button
              type="button"
              className={`mu-btn mu-btn-copy ${copied ? 'is-copied' : ''}`}
              onClick={handleCopyReport}
            >
              {copied ? '✓ Dados Copiados!' : '📋 Copiar p/ Guilda'}
            </button>
          </div>
        </div>

        {/* Coluna do Retrato do Boss com Moldura Flutuante 3D */}
        <div className="mu-hero-portrait-col">
          <div className="mu-portrait-frame">
            <img src={tactics.image} alt={boss.boss} className="mu-boss-img" />
            <div className="portrait-scanline" />
            <div className="portrait-lore-overlay">
              <h4>Dica Tática MegaMU:</h4>
              <p>{tactics.tactics[0]}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
