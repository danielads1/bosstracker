export * from './utils/serverClassifier';
import type { Boss } from './types';
import { getBossTactics } from './data/bossTactics';

export const formatDate = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export const formatFullDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function formatWeekdayDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '—';
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return '—';

  const diaSemana = DIAS_SEMANA[d.getDay()];
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');

  return `${diaSemana} ${dia}/${mes} às ${h}:${m}:${s}`;
}

export function remaining(date: string, now: number) {
  const total = Math.max(0, Math.ceil((new Date(date).getTime() - now) / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  
  const clock = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  
  return {
    total,
    days,
    hours,
    minutes,
    seconds,
    display: total === 0 ? 'DISPONÍVEL' : days > 0 ? `${days}d ${clock}` : clock,
  };
}

/**
 * Calcula o tempo relativo desde o último abate ("há 2h 15m")
 */
export function timeSince(dateStr: string, now: number): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const diffSec = Math.max(0, Math.floor((now - d.getTime()) / 1000));
    const hours = Math.floor(diffSec / 3600);
    const minutes = Math.floor((diffSec % 3600) / 60);

    if (hours === 0 && minutes < 2) return 'Agora pouco';
    if (hours === 0) return `Há ${minutes}m`;
    if (hours < 24) return `Há ${hours}h ${minutes}m`;
    const days = Math.floor(hours / 24);
    return `Há ${days}d ${hours % 24}h`;
  } catch {
    return dateStr;
  }
}

/**
 * Calcula o progresso percentual da janela de respawn (0 a 100%)
 */
export function calculateWindowProgress(spawnMin: string, spawnMax: string | null, now: number): {
  progress: number;
  isOpen: boolean;
  isExpired: boolean;
  label: string;
} {
  const minTime = new Date(spawnMin).getTime();
  if (!spawnMax) {
    // Boss Fixo: 100% se já passou do spawnMin
    return {
      progress: now >= minTime ? 100 : Math.max(5, Math.min(95, 100 - (minTime - now) / (34 * 36000))),
      isOpen: now >= minTime,
      isExpired: false,
      label: now >= minTime ? 'Horário Atingido (Vivo)' : 'Aguardando Horário',
    };
  }

  const maxTime = new Date(spawnMax).getTime();
  if (now < minTime) {
    return {
      progress: 0,
      isOpen: false,
      isExpired: false,
      label: 'Janela Não Iniciada',
    };
  }

  if (now > maxTime) {
    return {
      progress: 100,
      isOpen: false,
      isExpired: true,
      label: 'Janela Encerrada (Perdido)',
    };
  }

  const windowDuration = maxTime - minTime;
  const elapsed = now - minTime;
  const progress = Math.min(100, Math.max(0, Math.round((elapsed / windowDuration) * 100)));

  return {
    progress,
    isOpen: true,
    isExpired: false,
    label: `Janela Aberta (${progress}%)`,
  };
}

/**
 * Gera texto para cópia rápida e envio no Discord / Guilda
 */
export function generateGuildReport(boss: Boss, now: number): string {
  const tactics = getBossTactics(boss.boss);
  const rem = remaining(boss.spawnMin, now);
  
  let statusTxt = '⏳ AGUARDANDO';
  if (boss.status === 'alive') {
    statusTxt = boss.type === 'window' ? '🟢 JANELA ABERTA (VIVO)' : '🟢 VIVO (RESPAWN PRONTO)';
  } else if (boss.status === 'missed') {
    statusTxt = '🔴 PERDIDO / JANELA FECHADA';
  }

  return `🎯 **[CONTRATO DE CAÇA - MEGAMU]**
👑 **Boss:** ${boss.boss}
🌐 **Servidor:** ${boss.server}
📍 **Mapa:** ${tactics.map} (Coords: ${tactics.coordinates})
⚡ **Status:** ${statusTxt}
⏱️ **Previsão Spawn:** ${formatDate.format(new Date(boss.spawnMin))}${boss.spawnMax ? ` até ${formatDate.format(new Date(boss.spawnMax))}` : ''} (${rem.display})
🗡️ **Último Caçador:** ${boss.player || 'Não registrado'} (${boss.morte})
✨ **Drops Alvo:** ${tactics.topDrops.slice(0, 2).join(', ')}`;
}

export function bossMark(name: string) {
  return name.slice(0, 2).toUpperCase();
}
