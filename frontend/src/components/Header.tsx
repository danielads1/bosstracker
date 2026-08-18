import type { ActiveTab } from '../types';

type Props = {
  updatedAt: number | null;
  loading: boolean;
  onRefresh: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
};

export default function Header({
  updatedAt,
  loading,
  onRefresh,
  soundEnabled,
  onToggleSound,
  activeTab,
  onTabChange,
}: Props) {
  return (
    <>
      <header className="site-header">
        <div className="brand" onClick={() => onTabChange('radar')} style={{ cursor: 'pointer' }}>
          <img
            src="/assets/megamu_logo.png"
            alt="MegaMU Logo"
            className="official-brand-logo"
          />
          <div className="brand-text-block">
            <h1 className="brand-title">BOSS TRACKER</h1>
            <span className="brand-subtitle">MEGAMU MONITOR EM TEMPO REAL</span>
          </div>
        </div>

        <nav className="main-nav" aria-label="Navegação principal">
          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'radar' ? 'active' : ''}`}
            onClick={() => onTabChange('radar')}
          >
            🎯 Radar de Spawns
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'hall-of-fame' ? 'active' : ''}`}
            onClick={() => onTabChange('hall-of-fame')}
          >
            🏆 Quem Matou Mais?
          </button>
          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => onTabChange('history')}
          >
            📜 Histórico Completo
          </button>
        </nav>

        <div className="system-state">
          <div className="online-indicator">
            <span className="pulse-dot" /> AO VIVO
          </div>

          <button
            type="button"
            className={`sound-toggle-btn ${soundEnabled ? 'sound-active' : 'sound-muted'}`}
            onClick={onToggleSound}
            title={soundEnabled ? 'Silenciar alertas sonoros' : 'Ativar alertas sonoros de respawn'}
          >
            {soundEnabled ? '🔔 Alertas Ligados' : '🔕 Silenciado'}
          </button>

          <span className="sync-time-badge">
            {updatedAt
              ? `Atualizado às ${new Date(updatedAt).toLocaleTimeString('pt-BR')}`
              : 'Conectando...'}
          </span>

          <button
            type="button"
            className={`refresh-btn-modern ${loading ? 'is-loading' : ''}`}
            onClick={onRefresh}
            disabled={loading}
            aria-label="Atualizar dados de bosses"
            title="Recarregar registros oficiais do MegaMU"
          >
            ↻
          </button>
        </div>
      </header>

      <div className="sub-header-strip">
        <span className="live-pill">SINCRONIZAÇÃO OFICIAL</span>
        <span>•</span>
        <span>MEGAMU LOG EM TEMPO REAL</span>
        <span>•</span>
        <span>BANCO HISTÓRICO PERSISTENTE ATIVO</span>
        <span>•</span>
        <span className="sync-state-pill">{updatedAt ? 'DADOS ATUALIZADOS' : 'SINCRONIZANDO'}</span>
      </div>
    </>
  );
}
