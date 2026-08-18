export type ServerCategory = 'all' | 'free' | 'noob' | 'mid' | 'vip' | 'hunt';

export interface ServerMeta {
  server: string;
  category: ServerCategory;
  categoryLabel: string;
  badgeLabel: string;
  badgeClass: string;
  description: string;
}

export function getServerMeta(serverName: string): ServerMeta {
  const clean = serverName.trim();
  const lower = clean.toLowerCase();

  // Sv10: Até 149 Resets
  if (lower === 'sv10' || lower === 'server 10' || lower === '10') {
    return {
      server: clean,
      category: 'noob',
      categoryLabel: 'Iniciante (≤149 RR)',
      badgeLabel: '≤149 RR',
      badgeClass: 'badge-server-noob',
      description: 'Servidor para personagens com até 149 resets',
    };
  }

  // Sv11 e Sv12: Até 190 Resets
  if (lower === 'sv11' || lower === 'sv12' || lower === 'server 11' || lower === 'server 12') {
    return {
      server: clean,
      category: 'mid',
      categoryLabel: 'Intermediário (190 RR)',
      badgeLabel: '190 RR',
      badgeClass: 'badge-server-mid',
      description: 'Servidor para personagens com até 190 resets',
    };
  }

  // Sv19: Servidor de Hunt
  if (lower === 'sv19' || lower === 'server 19' || lower === '19') {
    return {
      server: clean,
      category: 'hunt',
      categoryLabel: 'HUNT',
      badgeLabel: 'HUNT',
      badgeClass: 'badge-server-hunt',
      description: 'Servidor exclusivo de Hunt / Caça',
    };
  }

  // Sv14 pra cima e SvC: VIP / MegaVIP
  const numMatch = clean.match(/\d+/);
  const num = numMatch ? parseInt(numMatch[0], 10) : null;
  const isVip = (num !== null && num >= 14) || lower.includes('svc') || lower.includes('vip');

  if (isVip) {
    return {
      server: clean,
      category: 'vip',
      categoryLabel: 'VIP',
      badgeLabel: 'VIP',
      badgeClass: 'badge-server-vip',
      description: 'Servidor MegaVIP / VIP',
    };
  }

  // Restante: FREE (Sv1 a Sv9)
  return {
    server: clean,
    category: 'free',
    categoryLabel: 'FREE',
    badgeLabel: 'FREE',
    badgeClass: 'badge-server-free',
    description: 'Servidor Free Geral',
  };
}
