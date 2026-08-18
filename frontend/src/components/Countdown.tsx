import { remaining } from '../utils';

type Props = {
  spawn: string;
  now: number;
  large?: boolean;
  compact?: boolean;
};

export default function Countdown({ spawn, now, large = false, compact = false }: Props) {
  const value = remaining(spawn, now);

  if (compact) {
    return (
      <span className={`countdown-badge ${value.total === 0 ? 'is-ready' : ''}`}>
        {value.display}
      </span>
    );
  }

  return (
    <div className={`countdown ${large ? 'large' : ''} ${value.total === 0 ? 'is-ready' : ''}`}>
      <strong key={value.display} className="countdown-value">
        {value.display}
      </strong>
      {large && (
        <span>
          {value.total === 0 ? '⚡ TARGET PRONTO PARA COMBATE' : 'TEMPO ESTIMADO ATÉ RESPAWN'}
        </span>
      )}
    </div>
  );
}
