type Props = {
  boss: string;
  className?: string;
};

const getType = (boss: string) => {
  const b = boss.toLowerCase();
  if (b.includes('selupan')) return 'selupan';
  if (b.includes('nightmare')) return 'nightmare';
  if (b.includes('nix')) return 'nix';
  if (b.includes('ferea')) return 'ferea';
  if (b.includes('darkness')) return 'darkness';
  if (b.includes('magriffy')) return 'magriffy';
  return 'default';
};

export default function BossIcon({ boss, className = '' }: Props) {
  const type = getType(boss);

  return (
    <span className={`boss-icon ${type} ${className}`} title={boss}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path
          className="aura"
          d="M32 3 39 16l14-5-5 14 13 7-13 7 5 14-14-5-7 13-7-13-14 5 5-14-13-7 13-7-5-14 14 5z"
        />
        {type === 'selupan' && (
          <>
            <path
              className="body"
              d="M18 47c0-16 5-28 14-28s14 12 14 28l-6-6-8 13-8-13z"
            />
            <path className="wing" d="M27 29 10 17l5 20m12-8 17-12-5 20" />
          </>
        )}
        {type === 'nightmare' && (
          <>
            <path
              className="body"
              d="M19 47V25l8-10 5 9 5-9 8 10v22l-7-6-6 12-6-12z"
            />
            <path className="wing" d="m27 27-10-14m20 14 10-14" />
          </>
        )}
        {type === 'nix' && (
          <>
            <path
              className="wing"
              d="M32 8c-3 18-21 13-22 30 10-7 17-3 22 10 5-13 12-17 22-10C53 21 35 26 32 8z"
            />
            <path className="body" d="m32 20 7 17-7 15-7-15z" />
          </>
        )}
        {type === 'ferea' && (
          <>
            <path className="body" d="M18 44 22 20l10-9 10 9 4 24-14 11z" />
            <path className="wing" d="M22 27 9 34l12 4m21-11 13 7-12 4" />
          </>
        )}
        {type === 'darkness' && (
          <>
            <path
              className="body"
              d="M14 46c3-20 11-31 18-35 7 4 15 15 18 35l-18 10z"
            />
            <path className="wing" d="M21 24 8 13m35 11 13-11" />
          </>
        )}
        {type === 'magriffy' && (
          <>
            <path className="body" d="M17 43 22 19h20l5 24-15 12z" />
            <path
              className="wing"
              d="m22 25-11 8 11 5m20-13 11 8-11 5"
            />
          </>
        )}
        {type === 'default' && (
          <>
            <path className="body" d="M20 45 24 22l8-8 8 8 4 23-12 10z" />
            <path className="wing" d="M24 28 10 32l14 4m16-4 14-4-14 4" />
          </>
        )}
        <circle className="core" cx="32" cy="34" r="5" />
        <circle className="eye left" cx="26" cy="30" r="2" />
        <circle className="eye right" cx="38" cy="30" r="2" />
      </svg>
    </span>
  );
}
