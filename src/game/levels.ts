import type { SavedProgress, StageData, StoryPage } from './types';

export const CW = 720;
export const CH = 480;
export const VW = 240;
export const VH = 160;

const STORAGE_KEY = 'zaqueu_jerico_progress_v1';

export const JESUS_ENCOUNTER_PAGES: StoryPage[] = [
  {
    scene: 'climb_tree',
    verse: 'Lucas 19:3–4',
    text: 'Zaqueu procurava ver quem era Jesus, mas não podia por causa da multidão, pois era de pequena estatura. Então correu adiante e subiu num sicômoro.',
  },
  {
    scene: 'jesus_stops',
    verse: 'Lucas 19:5a',
    text: 'Quando Jesus chegou àquele lugar, parou sob os ramos da figueira-brava e olhou para cima, atravessando o silêncio da multidão.',
  },
  {
    scene: 'calls_name',
    verse: 'Lucas 19:5b',
    text: '“Zaqueu, desça depressa! Hoje preciso ficar em sua casa.” Mesmo sendo cobrador de impostos rejeitado pela cidade, ele foi chamado pelo nome.',
  },
  {
    scene: 'descend_joy',
    verse: 'Lucas 19:6',
    text: 'Ele desceu rapidamente dos galhos do sicômoro e recebeu Jesus com grande alegria, enquanto toda Jericó observava admirada.',
  },
  {
    scene: 'restitution',
    verse: 'Lucas 19:8',
    text: '“Senhor, darei a metade dos meus bens aos pobres; e, se em alguma coisa defraudei alguém, restituirei quatro vezes mais.”',
  },
  {
    scene: 'salvation',
    verse: 'Lucas 19:9–10',
    text: 'Disse-lhe Jesus: “Hoje houve salvação nesta casa! Pois o Filho do Homem veio buscar e salvar o que estava perdido.”',
  },
];

export const STAGES: StageData[] = [
  // =========================================================================
  // FASE 1: INTRODUÇÃO AO GAME (TUTORIAL GUIADO)
  // =========================================================================
  {
    id: 1,
    title: 'A Coletoria de Jericó',
    subtitle: 'Introdução · Primeiros passos pelos telhados',
    scripture: 'Lucas 19:1–2 — “Jesus entrou em Jericó e atravessava a cidade.”',
    timeOfDay: 'dawn',
    worldW: 880,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 432,
    checkpointY: 142,
    goalX: 834,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 880, h: 32, kind: 'ground', tint: 'sandstone' },
      // Low jump obstacle
      { x: 122, y: 124, w: 28, h: 18, kind: 'building', tint: 'wood' },
      // Market house roof reached via bouncy awning
      { x: 248, y: 88, w: 96, h: 54, kind: 'building', oneWay: true, tint: 'sandstone' },
      // Terracotta tower climbed via wooden trellis
      { x: 468, y: 82, w: 84, h: 60, kind: 'building', oneWay: true, tint: 'terracotta' },
      // Stepping balcony down toward guard patrol
      { x: 564, y: 108, w: 42, h: 8, kind: 'balcony', oneWay: true, tint: 'wood' },
      // Stone cover wall before final gate
      { x: 642, y: 118, w: 22, h: 24, kind: 'building', tint: 'limestone' },
      // Optional high roof over the Roman guard
      { x: 694, y: 92, w: 88, h: 50, kind: 'building', oneWay: true, tint: 'sandstone' },
    ],
    climbables: [
      { x: 458, y: 80, w: 12, h: 62, kind: 'trellis' },
      { x: 684, y: 90, w: 12, h: 52, kind: 'ladder' },
    ],
    awnings: [
      { x: 196, y: 120, w: 36, color: 'crimson', bounceVy: -242 },
    ],
    hides: [
      { id: 's1-h1', x: 616, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's1-h2', x: 760, y: 142, kind: 'jars', label: 'Ânforas' },
    ],
    guards: [
      {
        id: 's1-g1',
        x0: 676,
        x1: 792,
        y: 142,
        speed: 22,
        pause: 1.4,
        range: 64,
        startDir: -1,
      },
    ],
    archers: [],
    coins: [
      { id: 's1-c1', x: 136, y: 108 },
      { id: 's1-c2', x: 274, y: 74 },
      { id: 's1-c3', x: 314, y: 74 },
      { id: 's1-c4', x: 508, y: 68 },
      { id: 's1-c5', x: 738, y: 78 },
    ],
    tips: [
      { id: 't1', x: 28, text: 'Use o D-Pad ou Setas para correr e o botão de Pular (Espaço) sobre o caixote.' },
      { id: 't2', x: 168, text: 'Salte no toldo vermelho para ganhar impulso! Aperte R para um rolamento rápido.' },
      { id: 't3', x: 416, text: 'Encoste na treliça de madeira e segure ↑ para escalar o prédio.' },
      { id: 't4', x: 586, text: 'Soldado romano! Aperte Y para jogar uma pedra e distraí-lo, ou X no feno para se esconder.' },
      { id: 't5', x: 778, text: 'Passe pelo Arco da Cidade para avançar rumo ao encontro com Jesus.' },
    ],
  },

  // =========================================================================
  // FASE 2: AS VIELAS DO MERCADO (ALADDIN SNES AWNINGS)
  // =========================================================================
  {
    id: 2,
    title: 'As Vielas do Mercado',
    subtitle: 'Toldos coloridos sobre as rondas romanas',
    scripture: 'Lucas 19:3 — “Procurava ver quem era Jesus…”',
    timeOfDay: 'morning',
    worldW: 1040,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 520,
    checkpointY: 142,
    goalX: 992,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1040, h: 32, kind: 'ground', tint: 'sandstone' },
      { x: 112, y: 94, w: 86, h: 48, kind: 'building', oneWay: true, tint: 'sandstone' },
      { x: 244, y: 84, w: 94, h: 58, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 382, y: 98, w: 86, h: 44, kind: 'building', oneWay: true, tint: 'sandstone' },
      { x: 486, y: 120, w: 22, h: 22, kind: 'building', tint: 'wood' },
      { x: 570, y: 88, w: 92, h: 54, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 716, y: 78, w: 104, h: 64, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 856, y: 102, w: 78, h: 40, kind: 'building', oneWay: true, tint: 'sandstone' },
    ],
    climbables: [
      { x: 102, y: 92, w: 12, h: 50, kind: 'trellis' },
      { x: 560, y: 86, w: 12, h: 56, kind: 'ladder' },
    ],
    awnings: [
      { x: 204, y: 118, w: 34, color: 'crimson', bounceVy: -246 },
      { x: 344, y: 120, w: 34, color: 'gold', bounceVy: -240 },
      { x: 672, y: 114, w: 36, color: 'teal', bounceVy: -252 },
      { x: 824, y: 122, w: 30, color: 'gold', bounceVy: -236 },
    ],
    hides: [
      { id: 's2-h1', x: 162, y: 142, kind: 'stall', label: 'Tenda de panos' },
      { id: 's2-h2', x: 360, y: 142, kind: 'jars', label: 'Ânforas' },
      { id: 's2-h3', x: 622, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's2-h4', x: 800, y: 142, kind: 'stall', label: 'Barraca' },
    ],
    guards: [
      { id: 's2-g1', x0: 192, x1: 332, y: 142, speed: 26, pause: 1.1, range: 68, startDir: 1 },
      { id: 's2-g2', x0: 590, x1: 748, y: 142, speed: 28, pause: 1.0, range: 72, startDir: -1 },
      { id: 's2-g3', x0: 760, x1: 932, y: 142, speed: 30, pause: 0.9, range: 68, startDir: 1 },
    ],
    archers: [],
    coins: [
      { id: 's2-c1', x: 156, y: 80 },
      { id: 's2-c2', x: 221, y: 86 },
      { id: 's2-c3', x: 292, y: 70 },
      { id: 's2-c4', x: 616, y: 74 },
      { id: 's2-c5', x: 690, y: 66 },
      { id: 's2-c6', x: 768, y: 64 },
    ],
    tips: [
      { id: 's2-t1', x: 32, text: 'Os toldos do bazar impulsionam você por cima das patrulhas romanas.' },
    ],
  },

  // =========================================================================
  // FASE 3: OS TELHADOS DOS OLEIROS (VERTICAL CLIMBING & ROOFTOP GUARD)
  // =========================================================================
  {
    id: 3,
    title: 'Os Telhados dos Oleiros',
    subtitle: 'Escalada de muros de barro e oficinas altas',
    scripture: 'Salmo 18:29 — “Com o meu Deus posso saltar muralhas.”',
    timeOfDay: 'morning',
    worldW: 1120,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 544,
    checkpointY: 142,
    goalX: 1072,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1120, h: 32, kind: 'ground', tint: 'sandstone' },
      { x: 108, y: 102, w: 72, h: 40, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 196, y: 72, w: 126, h: 70, kind: 'building', oneWay: true, tint: 'sandstone' },
      // Solid kiln wall on ground forcing climb or high route
      { x: 344, y: 112, w: 28, h: 30, kind: 'building', tint: 'terracotta' },
      { x: 394, y: 92, w: 114, h: 50, kind: 'building', oneWay: true, tint: 'sandstone' },
      // Second section: stacked potter workshops
      { x: 590, y: 102, w: 78, h: 40, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 682, y: 68, w: 148, h: 74, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 846, y: 96, w: 58, h: 8, kind: 'balcony', oneWay: true, tint: 'wood' },
      { x: 920, y: 84, w: 96, h: 58, kind: 'building', oneWay: true, tint: 'terracotta' },
    ],
    climbables: [
      { x: 98, y: 100, w: 12, h: 42, kind: 'trellis' },
      { x: 186, y: 70, w: 12, h: 72, kind: 'masonry' },
      { x: 384, y: 90, w: 12, h: 52, kind: 'trellis' },
      { x: 580, y: 100, w: 12, h: 42, kind: 'ladder' },
      { x: 672, y: 66, w: 12, h: 76, kind: 'masonry' },
    ],
    awnings: [
      { x: 516, y: 120, w: 34, color: 'crimson', bounceVy: -240 },
      { x: 874, y: 120, w: 34, color: 'gold', bounceVy: -248 },
    ],
    hides: [
      { id: 's3-h1', x: 256, y: 142, kind: 'jars', label: 'Ânforas de barro' },
      { id: 's3-h2', x: 452, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's3-h3', x: 742, y: 142, kind: 'archway', label: 'Vão da olaria' },
      { id: 's3-h4', x: 960, y: 142, kind: 'jars', label: 'Ânforas' },
    ],
    guards: [
      { id: 's3-g1', x0: 214, x1: 306, y: 72, speed: 24, pause: 1.2, range: 58, startDir: 1 },
      { id: 's3-g2', x0: 386, x1: 504, y: 142, speed: 28, pause: 1.0, range: 70, startDir: -1 },
      { id: 's3-g3', x0: 702, x1: 814, y: 68, speed: 26, pause: 1.1, range: 62, startDir: -1 },
      { id: 's3-g4', x0: 880, x1: 1024, y: 142, speed: 30, pause: 0.9, range: 72, startDir: 1 },
    ],
    archers: [],
    coins: [
      { id: 's3-c1', x: 142, y: 88 },
      { id: 's3-c2', x: 260, y: 56 },
      { id: 's3-c3', x: 448, y: 76 },
      { id: 's3-c4', x: 756, y: 52 },
      { id: 's3-c5', x: 874, y: 80 },
      { id: 's3-c6', x: 968, y: 68 },
    ],
    tips: [
      { id: 's3-t1', x: 158, text: 'Cuidado: há soldados patrulhando também no alto dos telhados!' },
    ],
  },

  // =========================================================================
  // FASE 4: O PÁTIO DA GUARNIÇÃO (STEALTH & SOLID COVER)
  // =========================================================================
  {
    id: 4,
    title: 'O Pátio da Guarnição',
    subtitle: 'Furtividade entre muros de pedra e guaritas',
    scripture: 'Provérbios 22:3 — “O prudente percebe o perigo e busca refúgio.”',
    timeOfDay: 'noon',
    worldW: 1160,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 572,
    checkpointY: 142,
    goalX: 1112,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1160, h: 32, kind: 'ground', tint: 'limestone' },
      // Solid garrison walls that break guard vision cones
      { x: 142, y: 118, w: 22, h: 24, kind: 'building', tint: 'limestone' },
      { x: 196, y: 92, w: 96, h: 8, kind: 'balcony', oneWay: true, tint: 'wood' },
      { x: 318, y: 116, w: 24, h: 26, kind: 'building', tint: 'limestone' },
      { x: 374, y: 86, w: 132, h: 56, kind: 'building', oneWay: true, tint: 'limestone' },
      // Second half garrison yard
      { x: 636, y: 118, w: 24, h: 24, kind: 'building', tint: 'limestone' },
      { x: 678, y: 88, w: 118, h: 8, kind: 'balcony', oneWay: true, tint: 'wood' },
      { x: 822, y: 116, w: 24, h: 26, kind: 'building', tint: 'limestone' },
      { x: 868, y: 80, w: 138, h: 62, kind: 'building', oneWay: true, tint: 'limestone' },
    ],
    climbables: [
      { x: 186, y: 90, w: 12, h: 52, kind: 'ladder' },
      { x: 364, y: 84, w: 12, h: 58, kind: 'masonry' },
      { x: 668, y: 86, w: 12, h: 56, kind: 'ladder' },
      { x: 858, y: 78, w: 12, h: 64, kind: 'masonry' },
    ],
    awnings: [
      { x: 522, y: 120, w: 34, color: 'crimson', bounceVy: -242 },
    ],
    hides: [
      { id: 's4-h1', x: 112, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's4-h2', x: 256, y: 142, kind: 'archway', label: 'Arco do quartel' },
      { id: 's4-h3', x: 438, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's4-h4', x: 612, y: 142, kind: 'jars', label: 'Barris' },
      { id: 's4-h5', x: 752, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's4-h6', x: 944, y: 142, kind: 'archway', label: 'Guarita' },
    ],
    guards: [
      { id: 's4-g1', x0: 176, x1: 304, y: 142, speed: 30, pause: 0.9, range: 74, startDir: 1 },
      { id: 's4-g2', x0: 360, x1: 508, y: 142, speed: 32, pause: 1.0, range: 76, startDir: -1 },
      { id: 's4-g3', x0: 672, x1: 806, y: 142, speed: 32, pause: 0.85, range: 76, startDir: 1 },
      { id: 's4-g4', x0: 882, x1: 992, y: 80, speed: 26, pause: 1.1, range: 64, startDir: -1 },
      { id: 's4-g5', x0: 912, x1: 1068, y: 142, speed: 34, pause: 0.9, range: 74, startDir: -1 },
    ],
    archers: [],
    coins: [
      { id: 's4-c1', x: 244, y: 76 },
      { id: 's4-c2', x: 440, y: 70 },
      { id: 's4-c3', x: 538, y: 84 },
      { id: 's4-c4', x: 736, y: 72 },
      { id: 's4-c5', x: 938, y: 64 },
      { id: 's4-c6', x: 1040, y: 124 },
    ],
    tips: [
      { id: 's4-t1', x: 42, text: 'Segure ↓ ou Shift para agachar e reduzir o campo de visão dos romanos.' },
    ],
  },

  // =========================================================================
  // FASE 5: O AQUEDUTO DE HERODES (ARCHES & HIGH JUMPS)
  // =========================================================================
  {
    id: 5,
    title: 'O Aqueduto de Herodes',
    subtitle: 'Arcos monumentais de calcário sobre o vale',
    scripture: 'Isaías 40:3 — “Preparem no deserto o caminho do Senhor.”',
    timeOfDay: 'noon',
    worldW: 1200,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 604,
    checkpointY: 142,
    goalX: 1152,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1200, h: 32, kind: 'ground', tint: 'sandstone' },
      // Elevated arches Zaqueu can walk under OR run across
      { x: 118, y: 104, w: 88, h: 12, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 238, y: 80, w: 106, h: 14, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 374, y: 62, w: 120, h: 14, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 520, y: 96, w: 72, h: 12, kind: 'arch', oneWay: true, tint: 'limestone' },
      // Second aqueduct span
      { x: 660, y: 98, w: 94, h: 12, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 786, y: 72, w: 128, h: 14, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 946, y: 54, w: 116, h: 14, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 1082, y: 96, w: 54, h: 10, kind: 'balcony', oneWay: true, tint: 'wood' },
    ],
    climbables: [
      { x: 108, y: 102, w: 12, h: 40, kind: 'masonry' },
      { x: 364, y: 60, w: 12, h: 82, kind: 'masonry' },
      { x: 650, y: 96, w: 12, h: 46, kind: 'masonry' },
      { x: 936, y: 52, w: 12, h: 90, kind: 'masonry' },
    ],
    awnings: [
      { x: 204, y: 122, w: 32, color: 'teal', bounceVy: -244 },
      { x: 750, y: 118, w: 34, color: 'gold', bounceVy: -250 },
      { x: 906, y: 112, w: 32, color: 'crimson', bounceVy: -252 },
    ],
    hides: [
      { id: 's5-h1', x: 288, y: 142, kind: 'archway', label: 'Pilar do aqueduto' },
      { id: 's5-h2', x: 556, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's5-h3', x: 846, y: 142, kind: 'archway', label: 'Pilar do aqueduto' },
    ],
    guards: [
      { id: 's5-g1', x0: 152, x1: 340, y: 142, speed: 30, pause: 0.9, range: 74, startDir: 1 },
      { id: 's5-g2', x0: 392, x1: 478, y: 62, speed: 24, pause: 1.1, range: 58, startDir: -1 },
      { id: 's5-g3', x0: 690, x1: 894, y: 142, speed: 33, pause: 0.85, range: 78, startDir: 1 },
      { id: 's5-g4', x0: 804, x1: 896, y: 72, speed: 26, pause: 1.0, range: 60, startDir: 1 },
      { id: 's5-g5', x0: 970, x1: 1112, y: 142, speed: 34, pause: 0.8, range: 76, startDir: -1 },
    ],
    archers: [],
    coins: [
      { id: 's5-c1', x: 162, y: 88 },
      { id: 's5-c2', x: 292, y: 64 },
      { id: 's5-c3', x: 434, y: 46 },
      { id: 's5-c4', x: 706, y: 82 },
      { id: 's5-c5', x: 850, y: 56 },
      { id: 's5-c6', x: 1004, y: 38 },
    ],
    tips: [
      { id: 's5-t1', x: 32, text: 'Os arcos de pedra servem de ponte no alto ou passagem furtiva por baixo.' },
    ],
  },

  // =========================================================================
  // FASE 6: OS JARDINS DE BÁLSAMO (INTRODUZ ARQUEIRO DE VIGIA)
  // =========================================================================
  {
    id: 6,
    title: 'Os Jardins de Bálsamo',
    subtitle: 'Terraços de palmeiras sob o olhar dos arqueiros',
    scripture: 'Deuteronômio 34:3 — “Jericó, a cidade das palmeiras.”',
    timeOfDay: 'afternoon',
    worldW: 1220,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 616,
    checkpointY: 142,
    goalX: 1172,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1220, h: 32, kind: 'ground', tint: 'sandstone' },
      { x: 114, y: 100, w: 94, h: 42, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 256, y: 82, w: 112, h: 60, kind: 'building', oneWay: true, tint: 'sandstone' },
      { x: 422, y: 96, w: 110, h: 46, kind: 'building', oneWay: true, tint: 'terracotta' },
      // Second garden terrace
      { x: 678, y: 92, w: 112, h: 50, kind: 'building', oneWay: true, tint: 'sandstone' },
      { x: 836, y: 74, w: 118, h: 68, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 1004, y: 96, w: 92, h: 46, kind: 'building', oneWay: true, tint: 'terracotta' },
    ],
    climbables: [
      { x: 104, y: 98, w: 12, h: 44, kind: 'trellis' },
      { x: 412, y: 94, w: 12, h: 48, kind: 'trellis' },
      { x: 668, y: 90, w: 12, h: 52, kind: 'trellis' },
      { x: 826, y: 72, w: 12, h: 70, kind: 'masonry' },
    ],
    awnings: [
      { x: 214, y: 120, w: 34, color: 'teal', bounceVy: -246 },
      { x: 544, y: 120, w: 34, color: 'gold', bounceVy: -240 },
      { x: 962, y: 118, w: 34, color: 'crimson', bounceVy: -246 },
    ],
    hides: [
      { id: 's6-h1', x: 162, y: 142, kind: 'jars', label: 'Vaso de bálsamo' },
      { id: 's6-h2', x: 344, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's6-h3', x: 484, y: 142, kind: 'stall', label: 'Pérgula' },
      { id: 's6-h4', x: 742, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's6-h5', x: 912, y: 142, kind: 'jars', label: 'Ânforas' },
      { id: 's6-h6', x: 1064, y: 142, kind: 'hay', label: 'Feno' },
    ],
    guards: [
      { id: 's6-g1', x0: 146, x1: 320, y: 142, speed: 30, pause: 0.9, range: 74, startDir: 1 },
      { id: 's6-g2', x0: 696, x1: 874, y: 142, speed: 32, pause: 0.9, range: 76, startDir: -1 },
      { id: 's6-g3', x0: 954, x1: 1126, y: 142, speed: 34, pause: 0.85, range: 76, startDir: 1 },
    ],
    archers: [
      {
        id: 's6-a1',
        x: 476,
        y: 96,
        minX: 376,
        maxX: 564,
        beamY: 142,
        radius: 26,
        period: 4.8,
        phase: 0,
      },
      {
        id: 's6-a2',
        x: 894,
        y: 74,
        minX: 794,
        maxX: 996,
        beamY: 142,
        radius: 28,
        period: 4.4,
        phase: 1.5,
      },
    ],
    coins: [
      { id: 's6-c1', x: 162, y: 84 },
      { id: 's6-c2', x: 312, y: 66 },
      { id: 's6-c3', x: 476, y: 78 },
      { id: 's6-c4', x: 734, y: 76 },
      { id: 's6-c5', x: 894, y: 58 },
      { id: 's6-c6', x: 1050, y: 80 },
    ],
    tips: [
      { id: 's6-t1', x: 340, text: 'Arqueiro na torre! Evite o feixe de vigia ou esconda-se quando ele passar.' },
    ],
  },

  // =========================================================================
  // FASE 7: O BAZAR DAS ESPECIARIAS (ALADDIN AWNING CHAIN)
  // =========================================================================
  {
    id: 7,
    title: 'O Bazar das Especiarias',
    subtitle: 'Saltos encadeados entre toldos e varandas suspensas',
    scripture: 'Lucas 19:4 — “Correu adiante…”',
    timeOfDay: 'afternoon',
    worldW: 1260,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 634,
    checkpointY: 142,
    goalX: 1212,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1260, h: 32, kind: 'ground', tint: 'sandstone' },
      { x: 96, y: 98, w: 66, h: 44, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 274, y: 76, w: 72, h: 8, kind: 'balcony', oneWay: true, tint: 'wood' },
      { x: 446, y: 72, w: 108, h: 70, kind: 'building', oneWay: true, tint: 'sandstone' },
      // Second awning gauntlet
      { x: 696, y: 94, w: 76, h: 48, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 874, y: 66, w: 94, h: 8, kind: 'balcony', oneWay: true, tint: 'wood' },
      { x: 1054, y: 84, w: 96, h: 58, kind: 'building', oneWay: true, tint: 'limestone' },
    ],
    climbables: [
      { x: 86, y: 96, w: 12, h: 46, kind: 'trellis' },
      { x: 686, y: 92, w: 12, h: 50, kind: 'ladder' },
    ],
    awnings: [
      { x: 184, y: 118, w: 34, color: 'crimson', bounceVy: -252 },
      { x: 230, y: 110, w: 34, color: 'gold', bounceVy: -252 },
      { x: 368, y: 116, w: 36, color: 'teal', bounceVy: -256 },
      { x: 408, y: 108, w: 32, color: 'crimson', bounceVy: -256 },
      { x: 786, y: 116, w: 36, color: 'gold', bounceVy: -256 },
      { x: 830, y: 106, w: 34, color: 'teal', bounceVy: -258 },
      { x: 988, y: 116, w: 38, color: 'crimson', bounceVy: -252 },
    ],
    hides: [
      { id: 's7-h1', x: 204, y: 142, kind: 'stall', label: 'Tenda de especiarias' },
      { id: 's7-h2', x: 494, y: 142, kind: 'jars', label: 'Ânforas' },
      { id: 's7-h3', x: 806, y: 142, kind: 'stall', label: 'Tapetes' },
      { id: 's7-h4', x: 1094, y: 142, kind: 'hay', label: 'Feno' },
    ],
    guards: [
      { id: 's7-g1', x0: 170, x1: 356, y: 142, speed: 34, pause: 0.75, range: 76, startDir: 1 },
      { id: 's7-g2', x0: 386, x1: 576, y: 142, speed: 34, pause: 0.8, range: 76, startDir: -1 },
      { id: 's7-g3', x0: 760, x1: 960, y: 142, speed: 36, pause: 0.75, range: 78, startDir: 1 },
      { id: 's7-g4', x0: 980, x1: 1164, y: 142, speed: 36, pause: 0.8, range: 78, startDir: -1 },
    ],
    archers: [
      {
        id: 's7-a1',
        x: 500,
        y: 72,
        minX: 410,
        maxX: 590,
        beamY: 142,
        radius: 26,
        period: 4.0,
        phase: 0.4,
      },
    ],
    coins: [
      { id: 's7-c1', x: 201, y: 74 },
      { id: 's7-c2', x: 310, y: 60 },
      { id: 's7-c3', x: 386, y: 70 },
      { id: 's7-c4', x: 500, y: 54 },
      { id: 's7-c5', x: 804, y: 68 },
      { id: 's7-c6', x: 920, y: 50 },
      { id: 's7-c7', x: 1102, y: 68 },
    ],
    tips: [
      { id: 's7-t1', x: 32, text: 'Encadeie saltos nos toldos do bazar sem sequer tocar a rua patrulhada!' },
    ],
  },

  // =========================================================================
  // FASE 8: AS TORRES DA MURALHA NORTE (VERTICAL ASSASSIN'S CREED CLIMBS)
  // =========================================================================
  {
    id: 8,
    title: 'As Torres da Muralha Norte',
    subtitle: 'Escalada vertical de fortalezas e saltos de fé no feno',
    scripture: 'Salmo 121:1 — “Levanto os meus olhos para os montes.”',
    timeOfDay: 'dusk',
    worldW: 1280,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 642,
    checkpointY: 142,
    goalX: 1232,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1280, h: 32, kind: 'ground', tint: 'limestone' },
      // Tall Tower 1 (camera pans up!)
      { x: 114, y: 98, w: 64, h: 44, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 186, y: 46, w: 108, h: 96, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 318, y: 78, w: 84, h: 12, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 432, y: 54, w: 116, h: 88, kind: 'building', oneWay: true, tint: 'terracotta' },
      // Tall Tower 2
      { x: 706, y: 94, w: 68, h: 48, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 784, y: 42, w: 124, h: 100, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 932, y: 74, w: 82, h: 10, kind: 'balcony', oneWay: true, tint: 'wood' },
      { x: 1034, y: 50, w: 114, h: 92, kind: 'building', oneWay: true, tint: 'limestone' },
    ],
    climbables: [
      { x: 104, y: 96, w: 12, h: 46, kind: 'masonry' },
      { x: 176, y: 44, w: 12, h: 98, kind: 'masonry' },
      { x: 422, y: 52, w: 12, h: 90, kind: 'ladder' },
      { x: 696, y: 92, w: 12, h: 50, kind: 'masonry' },
      { x: 774, y: 40, w: 12, h: 102, kind: 'masonry' },
      { x: 1024, y: 48, w: 12, h: 94, kind: 'masonry' },
    ],
    awnings: [
      { x: 560, y: 120, w: 36, color: 'crimson', bounceVy: -248 },
      { x: 954, y: 120, w: 36, color: 'gold', bounceVy: -252 },
    ],
    hides: [
      { id: 's8-h1', x: 304, y: 142, kind: 'hay', label: 'Feno do salto' },
      { id: 's8-h2', x: 584, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's8-h3', x: 920, y: 142, kind: 'hay', label: 'Feno do salto' },
      { id: 's8-h4', x: 1172, y: 142, kind: 'archway', label: 'Vão da muralha' },
    ],
    guards: [
      { id: 's8-g1', x0: 204, x1: 280, y: 46, speed: 24, pause: 1.1, range: 56, startDir: 1 },
      { id: 's8-g2', x0: 326, x1: 526, y: 142, speed: 34, pause: 0.85, range: 78, startDir: -1 },
      { id: 's8-g3', x0: 804, x1: 892, y: 42, speed: 26, pause: 1.0, range: 60, startDir: -1 },
      { id: 's8-g4', x0: 860, x1: 1046, y: 142, speed: 36, pause: 0.8, range: 78, startDir: 1 },
      { id: 's8-g5', x0: 1054, x1: 1134, y: 50, speed: 24, pause: 1.0, range: 56, startDir: 1 },
    ],
    archers: [
      {
        id: 's8-a1',
        x: 492,
        y: 54,
        minX: 360,
        maxX: 590,
        beamY: 142,
        radius: 28,
        period: 4.2,
        phase: 0,
      },
      {
        id: 's8-a2',
        x: 1094,
        y: 50,
        minX: 966,
        maxX: 1188,
        beamY: 142,
        radius: 28,
        period: 3.9,
        phase: 1.2,
      },
    ],
    coins: [
      { id: 's8-c1', x: 240, y: 30 },
      { id: 's8-c2', x: 360, y: 62 },
      { id: 's8-c3', x: 492, y: 38 },
      { id: 's8-c4', x: 846, y: 26 },
      { id: 's8-c5', x: 974, y: 58 },
      { id: 's8-c6', x: 1094, y: 34 },
    ],
    tips: [
      { id: 's8-t1', x: 124, text: 'Escale as pedras salientes das torres altas e salte sobre o feno lá embaixo!' },
    ],
  },

  // =========================================================================
  // FASE 9: OS ARMAZÉNS DO TRIBUTO (TIGHT STEALTH DEPOT)
  // =========================================================================
  {
    id: 9,
    title: 'Os Armazéns do Tributo',
    subtitle: 'Depósitos vigiados onde Zaqueu recolhia impostos',
    scripture: 'Lucas 19:2 — “Era chefe dos publicanos, e era rico.”',
    timeOfDay: 'dusk',
    worldW: 1260,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 626,
    checkpointY: 142,
    goalX: 1212,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1260, h: 32, kind: 'ground', tint: 'sandstone' },
      { x: 132, y: 118, w: 22, h: 24, kind: 'building', tint: 'wood' },
      { x: 174, y: 88, w: 126, h: 54, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 334, y: 118, w: 24, h: 24, kind: 'building', tint: 'limestone' },
      { x: 384, y: 78, w: 142, h: 64, kind: 'building', oneWay: true, tint: 'sandstone' },
      { x: 552, y: 118, w: 22, h: 24, kind: 'building', tint: 'wood' },
      // Second depot wing
      { x: 688, y: 116, w: 24, h: 26, kind: 'building', tint: 'limestone' },
      { x: 734, y: 84, w: 132, h: 58, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 902, y: 116, w: 24, h: 26, kind: 'building', tint: 'wood' },
      { x: 952, y: 74, w: 148, h: 68, kind: 'building', oneWay: true, tint: 'limestone' },
    ],
    climbables: [
      { x: 164, y: 86, w: 12, h: 56, kind: 'ladder' },
      { x: 374, y: 76, w: 12, h: 66, kind: 'trellis' },
      { x: 724, y: 82, w: 12, h: 60, kind: 'ladder' },
      { x: 942, y: 72, w: 12, h: 70, kind: 'masonry' },
    ],
    awnings: [
      { x: 312, y: 118, w: 28, color: 'gold', bounceVy: -242 },
      { x: 878, y: 118, w: 30, color: 'teal', bounceVy: -246 },
    ],
    hides: [
      { id: 's9-h1', x: 104, y: 142, kind: 'jars', label: 'Caixotes' },
      { id: 's9-h2', x: 244, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's9-h3', x: 454, y: 142, kind: 'archway', label: 'Alpendre' },
      { id: 's9-h4', x: 660, y: 142, kind: 'jars', label: 'Ânforas' },
      { id: 's9-h5', x: 804, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's9-h6', x: 1024, y: 142, kind: 'stall', label: 'Tenda fiscal' },
    ],
    guards: [
      { id: 's9-g1', x0: 170, x1: 318, y: 142, speed: 34, pause: 0.8, range: 78, startDir: 1 },
      { id: 's9-g2', x0: 400, x1: 508, y: 78, speed: 28, pause: 0.9, range: 64, startDir: -1 },
      { id: 's9-g3', x0: 380, x1: 536, y: 142, speed: 35, pause: 0.8, range: 78, startDir: 1 },
      { id: 's9-g4', x0: 730, x1: 884, y: 142, speed: 36, pause: 0.75, range: 80, startDir: -1 },
      { id: 's9-g5', x0: 970, x1: 1082, y: 74, speed: 28, pause: 0.95, range: 64, startDir: 1 },
      { id: 's9-g6', x0: 966, x1: 1166, y: 142, speed: 36, pause: 0.8, range: 78, startDir: -1 },
    ],
    archers: [
      {
        id: 's9-a1',
        x: 800,
        y: 84,
        minX: 704,
        maxX: 896,
        beamY: 142,
        radius: 26,
        period: 3.8,
        phase: 0.8,
      },
    ],
    coins: [
      { id: 's9-c1', x: 236, y: 72 },
      { id: 's9-c2', x: 454, y: 62 },
      { id: 's9-c3', x: 562, y: 102 },
      { id: 's9-c4', x: 800, y: 68 },
      { id: 's9-c5', x: 1026, y: 58 },
      { id: 's9-c6', x: 1146, y: 124 },
    ],
    tips: [],
  },

  // =========================================================================
  // FASE 10: A AVENIDA DAS PALMEIRAS (GOLDEN HOUR ROOFTOP SPRINT)
  // =========================================================================
  {
    id: 10,
    title: 'A Avenida das Palmeiras',
    subtitle: 'Corrida ao pôr do sol rumo ao clamor da multidão',
    scripture: 'Lucas 19:3 — “Mas não podia vê-lo por causa da multidão.”',
    timeOfDay: 'sunset',
    worldW: 1320,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 660,
    checkpointY: 142,
    goalX: 1272,
    goalY: 142,
    goalKind: 'gate',
    platforms: [
      { x: 0, y: 142, w: 1320, h: 32, kind: 'ground', tint: 'sandstone' },
      { x: 104, y: 96, w: 96, h: 46, kind: 'building', oneWay: true, tint: 'sandstone' },
      { x: 242, y: 74, w: 104, h: 68, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 386, y: 88, w: 94, h: 12, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 514, y: 68, w: 114, h: 74, kind: 'building', oneWay: true, tint: 'sandstone' },
      // Second stretch
      { x: 726, y: 92, w: 92, h: 50, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 858, y: 66, w: 118, h: 76, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 1018, y: 84, w: 86, h: 12, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 1134, y: 74, w: 94, h: 68, kind: 'building', oneWay: true, tint: 'sandstone' },
    ],
    climbables: [
      { x: 94, y: 94, w: 12, h: 48, kind: 'trellis' },
      { x: 504, y: 66, w: 12, h: 76, kind: 'masonry' },
      { x: 716, y: 90, w: 12, h: 52, kind: 'trellis' },
      { x: 1124, y: 72, w: 12, h: 70, kind: 'ladder' },
    ],
    awnings: [
      { x: 204, y: 118, w: 34, color: 'crimson', bounceVy: -252 },
      { x: 350, y: 118, w: 32, color: 'gold', bounceVy: -246 },
      { x: 822, y: 116, w: 34, color: 'teal', bounceVy: -254 },
      { x: 980, y: 116, w: 34, color: 'crimson', bounceVy: -248 },
    ],
    hides: [
      { id: 's10-h1', x: 162, y: 142, kind: 'stall', label: 'Tenda' },
      { id: 's10-h2', x: 432, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's10-h3', x: 774, y: 142, kind: 'jars', label: 'Ânforas' },
      { id: 's10-h4', x: 1060, y: 142, kind: 'hay', label: 'Feno' },
    ],
    guards: [
      { id: 's10-g1', x0: 186, x1: 368, y: 142, speed: 36, pause: 0.75, range: 80, startDir: 1 },
      { id: 's10-g2', x0: 530, x1: 612, y: 68, speed: 28, pause: 0.9, range: 62, startDir: -1 },
      { id: 's10-g3', x0: 472, x1: 632, y: 142, speed: 38, pause: 0.7, range: 80, startDir: 1 },
      { id: 's10-g4', x0: 874, x1: 960, y: 66, speed: 28, pause: 0.9, range: 64, startDir: 1 },
      { id: 's10-g5', x0: 794, x1: 988, y: 142, speed: 38, pause: 0.7, range: 82, startDir: -1 },
      { id: 's10-g6', x0: 1054, x1: 1226, y: 142, speed: 38, pause: 0.7, range: 80, startDir: 1 },
    ],
    archers: [
      {
        id: 's10-a1',
        x: 572,
        y: 68,
        minX: 468,
        maxX: 640,
        beamY: 142,
        radius: 28,
        period: 3.7,
        phase: 0,
      },
      {
        id: 's10-a2',
        x: 1180,
        y: 74,
        minX: 1070,
        maxX: 1244,
        beamY: 142,
        radius: 28,
        period: 3.6,
        phase: 1.6,
      },
    ],
    coins: [
      { id: 's10-c1', x: 152, y: 80 },
      { id: 's10-c2', x: 294, y: 58 },
      { id: 's10-c3', x: 432, y: 72 },
      { id: 's10-c4', x: 572, y: 52 },
      { id: 's10-c5', x: 916, y: 50 },
      { id: 's10-c6', x: 1060, y: 68 },
      { id: 's10-c7', x: 1180, y: 58 },
    ],
    tips: [
      { id: 's10-t1', x: 32, text: 'O clamor anuncia a chegada de Jesus! Corra pelos telhados da avenida.' },
    ],
  },

  // =========================================================================
  // FASE 11: A MULTIDÃO NO PORTÃO SUL (HIGH-PRESSURE GAUNTLET + CROWD)
  // =========================================================================
  {
    id: 11,
    title: 'A Multidão no Portão Sul',
    subtitle: 'Escalada acima da multidão e da escolta romana',
    scripture: 'Lucas 19:4 — “Correu adiante, pois Jesus ia passar por ali.”',
    timeOfDay: 'sunset',
    worldW: 1360,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 676,
    checkpointY: 142,
    goalX: 1312,
    goalY: 142,
    goalKind: 'gate',
    hasCrowd: true,
    platforms: [
      { x: 0, y: 142, w: 1360, h: 32, kind: 'ground', tint: 'limestone' },
      { x: 96, y: 96, w: 86, h: 46, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 220, y: 56, w: 118, h: 86, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 374, y: 80, w: 94, h: 12, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 504, y: 54, w: 122, h: 88, kind: 'building', oneWay: true, tint: 'limestone' },
      // Second stretch
      { x: 734, y: 94, w: 84, h: 48, kind: 'building', oneWay: true, tint: 'sandstone' },
      { x: 856, y: 52, w: 124, h: 90, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 1018, y: 78, w: 86, h: 10, kind: 'balcony', oneWay: true, tint: 'wood' },
      { x: 1138, y: 60, w: 118, h: 82, kind: 'building', oneWay: true, tint: 'limestone' },
    ],
    climbables: [
      { x: 86, y: 94, w: 12, h: 48, kind: 'masonry' },
      { x: 210, y: 54, w: 12, h: 88, kind: 'masonry' },
      { x: 494, y: 52, w: 12, h: 90, kind: 'trellis' },
      { x: 724, y: 92, w: 12, h: 50, kind: 'ladder' },
      { x: 846, y: 50, w: 12, h: 92, kind: 'masonry' },
      { x: 1128, y: 58, w: 12, h: 84, kind: 'masonry' },
    ],
    awnings: [
      { x: 340, y: 118, w: 32, color: 'crimson', bounceVy: -252 },
      { x: 468, y: 112, w: 30, color: 'gold', bounceVy: -258 },
      { x: 984, y: 116, w: 34, color: 'teal', bounceVy: -254 },
      { x: 1094, y: 114, w: 32, color: 'crimson', bounceVy: -256 },
    ],
    hides: [
      { id: 's11-h1', x: 152, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's11-h2', x: 418, y: 142, kind: 'archway', label: 'Arco sul' },
      { id: 's11-h3', x: 648, y: 142, kind: 'jars', label: 'Ânforas' },
      { id: 's11-h4', x: 786, y: 142, kind: 'stall', label: 'Barraca' },
      { id: 's11-h5', x: 1054, y: 142, kind: 'hay', label: 'Feno' },
    ],
    guards: [
      { id: 's11-g1', x0: 236, x1: 324, y: 56, speed: 28, pause: 0.85, range: 64, startDir: 1 },
      { id: 's11-g2', x0: 294, x1: 484, y: 142, speed: 38, pause: 0.7, range: 82, startDir: -1 },
      { id: 's11-g3', x0: 522, x1: 612, y: 54, speed: 28, pause: 0.85, range: 64, startDir: -1 },
      { id: 's11-g4', x0: 760, x1: 954, y: 142, speed: 40, pause: 0.7, range: 82, startDir: 1 },
      { id: 's11-g5', x0: 874, x1: 964, y: 52, speed: 28, pause: 0.85, range: 64, startDir: 1 },
      { id: 's11-g6', x0: 1084, x1: 1266, y: 142, speed: 40, pause: 0.7, range: 82, startDir: -1 },
    ],
    archers: [
      {
        id: 's11-a1',
        x: 564,
        y: 54,
        minX: 432,
        maxX: 646,
        beamY: 142,
        radius: 28,
        period: 3.5,
        phase: 0.3,
      },
      {
        id: 's11-a2',
        x: 1196,
        y: 60,
        minX: 1060,
        maxX: 1280,
        beamY: 142,
        radius: 28,
        period: 3.4,
        phase: 1.4,
      },
    ],
    coins: [
      { id: 's11-c1', x: 278, y: 40 },
      { id: 's11-c2', x: 420, y: 64 },
      { id: 's11-c3', x: 564, y: 38 },
      { id: 's11-c4', x: 916, y: 36 },
      { id: 's11-c5', x: 1060, y: 62 },
      { id: 's11-c6', x: 1196, y: 44 },
      { id: 's11-c7', x: 1276, y: 124 },
    ],
    tips: [
      { id: 's11-t1', x: 32, text: 'A estrada está lotada! Use o alto das torres para alcançar o sicômoro antes de Jesus passar.' },
    ],
  },

  // =========================================================================
  // FASE 12: O SICÔMORO E O ENCONTRO COM JESUS (FINAL CLIMAX — LUCAS 19:1–10)
  // =========================================================================
  {
    id: 12,
    title: 'O Sicômoro e o Encontro com Jesus',
    subtitle: 'Escale a grande figueira-brava acima da multidão',
    scripture: 'Lucas 19:4–5 — “Subiu num sicômoro para vê-lo… Zaqueu, desça depressa!”',
    timeOfDay: 'sunset',
    worldW: 1220,
    groundY: 142,
    spawnX: 28,
    spawnY: 142,
    checkpointX: 746,
    checkpointY: 142,
    goalX: 1044,
    goalY: 44,
    goalKind: 'sycamore',
    hasCrowd: true,
    hasJesus: true,
    platforms: [
      { x: 0, y: 142, w: 1220, h: 32, kind: 'ground', tint: 'sandstone' },
      // Final Roman cordon across Jericho square
      { x: 108, y: 98, w: 84, h: 44, kind: 'building', oneWay: true, tint: 'sandstone' },
      { x: 234, y: 74, w: 112, h: 68, kind: 'building', oneWay: true, tint: 'terracotta' },
      { x: 386, y: 86, w: 94, h: 12, kind: 'arch', oneWay: true, tint: 'limestone' },
      { x: 520, y: 64, w: 116, h: 78, kind: 'building', oneWay: true, tint: 'limestone' },
      { x: 668, y: 98, w: 62, h: 10, kind: 'balcony', oneWay: true, tint: 'wood' },
      // Approach terrace overlooking the Sycamore & crowd
      { x: 804, y: 96, w: 82, h: 46, kind: 'building', oneWay: true, tint: 'sandstone' },
      // Giant Sycamore-Fig Tree branches (climb up to meet Jesus's gaze!)
      { x: 968, y: 104, w: 72, h: 8, kind: 'branch', oneWay: true, tint: 'wood' },
      { x: 988, y: 74, w: 78, h: 8, kind: 'branch', oneWay: true, tint: 'wood' },
      { x: 1002, y: 44, w: 78, h: 8, kind: 'branch', oneWay: true, tint: 'wood' },
    ],
    climbables: [
      { x: 98, y: 96, w: 12, h: 46, kind: 'trellis' },
      { x: 510, y: 62, w: 12, h: 80, kind: 'masonry' },
      { x: 794, y: 94, w: 12, h: 48, kind: 'trellis' },
      // Towering Sycamore trunk climbable from ground all the way to top branch
      { x: 992, y: 42, w: 18, h: 100, kind: 'sycamore' },
    ],
    awnings: [
      { x: 196, y: 118, w: 34, color: 'crimson', bounceVy: -252 },
      { x: 348, y: 118, w: 34, color: 'gold', bounceVy: -248 },
      { x: 484, y: 114, w: 32, color: 'teal', bounceVy: -256 },
      { x: 912, y: 118, w: 38, color: 'gold', bounceVy: -246 },
    ],
    hides: [
      { id: 's12-h1', x: 156, y: 142, kind: 'hay', label: 'Feno' },
      { id: 's12-h2', x: 432, y: 142, kind: 'archway', label: 'Arco' },
      { id: 's12-h3', x: 648, y: 142, kind: 'jars', label: 'Ânforas' },
      { id: 's12-h4', x: 846, y: 142, kind: 'stall', label: 'Tenda' },
    ],
    guards: [
      { id: 's12-g1', x0: 174, x1: 356, y: 142, speed: 36, pause: 0.75, range: 78, startDir: 1 },
      { id: 's12-g2', x0: 536, x1: 622, y: 64, speed: 26, pause: 0.9, range: 62, startDir: -1 },
      { id: 's12-g3', x0: 470, x1: 668, y: 142, speed: 38, pause: 0.75, range: 80, startDir: 1 },
      { id: 's12-g4', x0: 760, x1: 906, y: 142, speed: 34, pause: 0.85, range: 74, startDir: -1 },
    ],
    archers: [
      {
        id: 's12-a1',
        x: 578,
        y: 64,
        minX: 468,
        maxX: 670,
        beamY: 142,
        radius: 26,
        period: 3.8,
        phase: 0.5,
      },
    ],
    coins: [
      { id: 's12-c1', x: 150, y: 82 },
      { id: 's12-c2', x: 290, y: 58 },
      { id: 's12-c3', x: 432, y: 70 },
      { id: 's12-c4', x: 578, y: 48 },
      { id: 's12-c5', x: 844, y: 80 },
      { id: 's12-c6', x: 1024, y: 88 },
      { id: 's12-c7', x: 1030, y: 58 },
    ],
    tips: [
      { id: 's12-t1', x: 32, text: 'Fase Final! Atravesse o último cordão romano até a praça onde Jesus está.' },
      { id: 's12-t2', x: 836, text: 'Lá está Jesus em meio à multidão! Escale o tronco do grande sicômoro até o galho mais alto!' },
    ],
  },
];

export function createDefaultProgress(): SavedProgress {
  return {
    highestUnlocked: 12, // All 12 stages browsable from selector, while tracking cleared status cleanly
    stages: {},
  };
}

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      highestUnlocked: Math.max(1, Math.min(12, parsed.highestUnlocked ?? 12)),
      stages: parsed.stages ?? {},
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveStageClear(
  stageId: number,
  elapsed: number,
  coins: number,
  totalCoins: number,
  alerts: number
): SavedProgress {
  const prev = loadProgress();
  const existing = prev.stages[stageId];
  const nextRecord = {
    cleared: true,
    bestTime:
      existing?.bestTime == null ? elapsed : Math.min(existing.bestTime, elapsed),
    bestCoins: Math.max(existing?.bestCoins ?? 0, coins),
    totalCoins,
    fewestAlerts:
      existing?.fewestAlerts == null ? alerts : Math.min(existing.fewestAlerts, alerts),
  };

  const next: SavedProgress = {
    highestUnlocked: Math.min(12, Math.max(prev.highestUnlocked, stageId + 1)),
    stages: {
      ...prev.stages,
      [stageId]: nextRecord,
    },
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event('zaqueu:save'));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export interface StageMedals {
  stealth: boolean;
  collector: boolean;
  speed: boolean;
  parTime: number;
}

export function getStageParTime(stage: StageData): number {
  return Math.round(stage.worldW / 28 + stage.guards.length * 4 + stage.archers.length * 3);
}

export function evaluateRunMedals(
  stage: StageData,
  elapsed: number,
  coins: number,
  alerts: number
): StageMedals {
  const parTime = getStageParTime(stage);
  return {
    stealth: alerts === 0,
    collector: stage.coins.length > 0 && coins >= stage.coins.length,
    speed: elapsed <= parTime,
    parTime,
  };
}

export function getStageMedals(
  stage: StageData,
  rec?: SavedProgress['stages'][number]
): StageMedals {
  const parTime = getStageParTime(stage);
  if (!rec?.cleared) {
    return { stealth: false, collector: false, speed: false, parTime };
  }
  return {
    stealth: rec.fewestAlerts === 0,
    collector: stage.coins.length > 0 && rec.bestCoins >= stage.coins.length,
    speed: rec.bestTime != null && rec.bestTime <= parTime,
    parTime,
  };
}

export function countTotalMedals(progress: SavedProgress): { earned: number; total: number } {
  let earned = 0;
  for (const stage of STAGES) {
    const m = getStageMedals(stage, progress.stages[stage.id]);
    if (m.stealth) earned++;
    if (m.collector) earned++;
    if (m.speed) earned++;
  }
  return { earned, total: STAGES.length * 3 };
}
