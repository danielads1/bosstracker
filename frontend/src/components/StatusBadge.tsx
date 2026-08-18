import type { BossStatus } from '../types';

type Props = {
  status?: BossStatus;
  available?: boolean;
  windowOpen?: boolean;
  compact?: boolean;
};

export default function StatusBadge({ status, available, windowOpen = false, compact = false }: Props) {
  let state = 'waiting';
  let label = 'AGUARDANDO';

  if (windowOpen || (status === 'alive' && windowOpen)) {
    state = 'window';
    label = 'JANELA ABERTA';
  } else if (status === 'alive' || available) {
    state = 'ready';
    label = 'VIVO / PRONTO';
  } else if (status === 'missed') {
    state = 'missed';
    label = 'JANELA PERDIDA';
  } else {
    state = 'waiting';
    label = 'EM ESPERA';
  }

  return (
    <span className={`status-badge ${state} ${compact ? 'compact' : ''}`}>
      <i className="status-dot" />
      <span className="status-text">{label}</span>
    </span>
  );
}
