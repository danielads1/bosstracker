export interface BossTactic {
  name: string;
  aliases: string[];
  map: string;
  coordinates: string;
  image: string;
  threatLevel: 1 | 2 | 3 | 4 | 5 | 6;
  element: 'Gelo' | 'Fogo' | 'Escuridão' | 'Vento' | 'Terra';
  description: string;
  tactics: string[];
  topDrops: string[];
}

export const BOSS_TACTICS: Record<string, BossTactic> = {
  'Selupan': {
    name: 'Selupan',
    aliases: ['Selupan', 'Raklion Boss'],
    map: 'Raklion (Incubadora / Hatchery)',
    coordinates: '172, 24',
    image: '/bosses/selupan.jpg',
    threatLevel: 4,
    element: 'Gelo',
    description: 'Aranha colossal de gelo em Raklion. É necessário destruir os Spider Eggs para quebrar sua invulnerabilidade.',
    tactics: [
      'Destrua todos os Spider Eggs antes de focar o boss.',
      'Mantenha buffs de Greater Defense e Damage de EE ativos na party.',
      'Saia da área circular de congelamento no chão.',
    ],
    topDrops: ['Socket Items (Seeds/Spheres)', 'Selupan Horn', 'Joias Especiais', 'Ruud / Box of Kundun'],
  },
  'Nightmare': {
    name: 'Nightmare',
    aliases: ['Nightmare', 'Kanturu Core'],
    map: 'Kanturu Core (Kanturu 3)',
    coordinates: '139, 185',
    image: '/bosses/nightmare.jpg',
    threatLevel: 4,
    element: 'Escuridão',
    description: 'Guardião mecânico do núcleo de Kanturu, protegido por mãos gigantes flutuantes de aço.',
    tactics: [
      'Equipe a Moonstone Pendant para entrar no evento.',
      'Destrua a Mão Esquerda e Direita antes de atacar o corpo principal.',
      'Ataque concentrado de longa distância para evitar o dano em área.',
    ],
    topDrops: ['Itens Ancient', 'Ancient Box', 'Joias de Harmonia', 'Ruud de Kanturu'],
  },
  'Nix': {
    name: 'Nix',
    aliases: ['Nix', 'Nixie'],
    map: 'Nixies Lake (Altar Central)',
    coordinates: '115, 108',
    image: '/bosses/nix.jpg',
    threatLevel: 5,
    element: 'Gelo',
    description: 'Dragão elemental supremo dos lagos de Nixie. Cria redemoinhos de água e tempestades de gelo mortais.',
    tactics: [
      'Requer grupo organizado (Party) com EE de buff e alto DPS.',
      'Ao ver o círculo vermelho no chão, recue imediatamente.',
      'Armas elementais de Fogo e Vento causam dano bônus.',
    ],
    topDrops: ['Nixie Holy Water', 'Silver Heart Weapons / Darkangel', 'Ruud Massivo', 'Box of Ancient'],
  },
  'Lord Ferea': {
    name: 'Lord Ferea',
    aliases: ['Lord Ferea', 'Lord of Ferea'],
    map: 'Ferea (Altar de Cristal)',
    coordinates: '124, 118',
    image: '/bosses/ferea.jpg',
    threatLevel: 5,
    element: 'Fogo',
    description: 'Soberano em chamas de Ferea. Invoca o Ferea General que recupera sua vida se não for eliminado rapidamente.',
    tactics: [
      'Elimine o Ferea General assim que for invocado para cortar a cura do boss.',
      'Evite ficar em linha reta frontal para não tomar o corte perfurante.',
      'Use debuffs de redução de defesa e ataques elementais.',
    ],
    topDrops: ['Ferea Crystal', 'Bloodangel Weapons & Armor', 'Darkangel Anvils', 'Ruud Boxes'],
  },
  'God of Darkness': {
    name: 'God of Darkness',
    aliases: ['God of Darkness', 'Darkness', 'Swamp Boss'],
    map: 'Swamp of Darkness (Profundezas)',
    coordinates: '130, 235',
    image: '/bosses/darkness.jpg',
    threatLevel: 6,
    element: 'Escuridão',
    description: 'Entidade suprema das trevas no Swamp of Darkness. Golpes ignoram armadura convencional.',
    tactics: [
      'Janela de respawn ampla (72h a 168h). Mantenha alertas ativados.',
      'Indispensável EE com buffs maximizados e suporte contínuo.',
      'Elimine rapidamente os servos das trevas invocados.',
    ],
    topDrops: ['Awakening Soul', 'Holyangel Anvils', 'Blue Eye / Silver Heart', 'Grandes Quantidades de Ruud'],
  },
  'Core Magriffy': {
    name: 'Core Magriffy',
    aliases: ['Core Magriffy', 'Magriffy', 'Nars Boss'],
    map: 'Nars (Plataforma do Núcleo)',
    coordinates: '185, 140',
    image: '/bosses/magriffy.jpg',
    threatLevel: 4,
    element: 'Vento',
    description: 'Golem arcano dimensional de Nars com pentagramas arcanos e tempestades repulsoras.',
    tactics: [
      'Verifique seus Errtels e Pentagrama antes de entrar na plataforma.',
      'Posicione-se próximo a pilares para não ser empurrado para o abismo.',
      'Acompanhe a janela de respawn (85h a 93h).',
    ],
    topDrops: ['Pentagramas Raros', 'Errtels Especiais', 'Joias de Evolução', 'Box de Pentagrama'],
  },
  'Kundun': {
    name: 'Kundun',
    aliases: ['Kundun', 'Lord of Kundun', 'Kalima Boss'],
    map: 'Kalima 7 (Altar de Kundun)',
    coordinates: '26, 76',
    image: '/bosses/kundun.jpg',
    threatLevel: 4,
    element: 'Escuridão',
    description: 'O lendário mestre das trevas e imperador do mal de MU Online. Alta regeneração e ataques sombrios.',
    tactics: [
      'Requer Lost Map +7 para acessar Kalima 7.',
      'Foco de DPS constante para superar a taxa de cura do Kundun.',
      'Mantenha buffs defensivos ativos.',
    ],
    topDrops: ['Itens Ancient Top', 'Joias Bless/Soul/Chaos', 'Box of Kundun +5', 'Ruud'],
  },
  'Medusa': {
    name: 'Medusa',
    aliases: ['Medusa', 'Peace Swamp Boss'],
    map: 'Swamp of Peace (Altar da Medusa)',
    coordinates: '135, 105',
    image: '/bosses/medusa.jpg',
    threatLevel: 4,
    element: 'Terra',
    description: 'Rainha das serpentes de Swamp of Peace. Causa petrificação e veneno massivo em área.',
    tactics: [
      'Cuidado com a habilidade de petrificar a party.',
      'Tenha poções e cura rápida de EE prontas.',
      'Mantenha dano à distância para mitigar o veneno.',
    ],
    topDrops: ['Itens Socket', 'Joias Raras', 'Box of Medusa', 'Ruud'],
  },
  'Lord Silvester': {
    name: 'Lord Silvester',
    aliases: ['Lord Silvester', 'Silvester', 'Uruk Boss'],
    map: 'Uruk Mountain (Altar Silvester)',
    coordinates: '128, 110',
    image: '/bosses/silvester.jpg',
    threatLevel: 4,
    element: 'Vento',
    description: 'Guardião guerreiro das montanhas de Uruk, envolto em escudos elementais de vento e trovão.',
    tactics: [
      'Utilize pentagrama de atributo forte contra Vento.',
      'Evite os tornados invocados na arena.',
    ],
    topDrops: ['Pentagramas', 'Errtels', 'Ruud', 'Joias de Evolução'],
  },
  'Erohim': {
    name: 'Erohim',
    aliases: ['Erohim', 'Land of Trials Boss'],
    map: 'Land of Trials',
    coordinates: '180, 85',
    image: '/bosses/erohim.jpg',
    threatLevel: 3,
    element: 'Escuridão',
    description: 'O senhor caído da Terra dos Julgamentos, acessível pela guilda dona do Castle Siege.',
    tactics: [
      'Derrote os guardiões antes de engajar o combate direto.',
      'Mantenha DPS contínuo.',
    ],
    topDrops: ['Itens Ancient', 'Joias de Criação', 'Joias de Harmonia'],
  },
};

export function getBossTactics(bossName: string): BossTactic {
  if (BOSS_TACTICS[bossName]) {
    return BOSS_TACTICS[bossName];
  }

  const key = Object.keys(BOSS_TACTICS).find(
    (k) => bossName.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(bossName.toLowerCase())
  );

  if (key && BOSS_TACTICS[key]) {
    return BOSS_TACTICS[key];
  }

  return {
    name: bossName,
    aliases: [bossName],
    map: 'Área Especial',
    coordinates: 'Spot do Boss',
    image: '/bosses/ferea.jpg',
    threatLevel: 3,
    element: 'Escuridão',
    description: `Alvo registrado no MegaMU: ${bossName}.`,
    tactics: [
      'Organize grupo com suporte de Elf e buffs adequados.',
      'Monitore o temporizador de respawn para garantir a prioridade.',
    ],
    topDrops: ['Itens Especiais', 'Joias', 'Ruud'],
  };
}
