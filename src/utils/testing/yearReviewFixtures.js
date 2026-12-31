// Datos de prueba de `GET /api/year-reviews…` (no es un test: CRA solo corre
// los archivos *.test.js). Las formas son las del BE (plan, "Data contract").

export const NICO = { id: 'p-nico', name: 'Nico' }
export const LEO = { id: 'p-leo', name: 'Leo' }
export const LUCHO = { id: 'p-lucho', name: 'Lucho' }

const matchRef = (overrides = {}) => ({
  matchId: 'm1',
  t: '2026-10-09T21:31:46.263Z',
  tournament: { id: 't1', name: 'Supercopa APA 2026' },
  type: 'regular',
  round: null,
  opponent: LUCHO,
  score: { for: 13, against: 1 },
  penalties: null,
  teams: {
    for: { id: 1, name: 'Netherlands' },
    against: { id: 2, name: 'Poland' },
  },
  expectedScore: 0.96,
  probability: { kind: 'win', for: 0.943, against: 0.023 },
  ...overrides,
})

const relation = (rival, overrides = {}) => ({
  rival,
  matches: 35,
  wins: 33,
  draws: 2,
  losses: 0,
  goalsFor: 234,
  goalsAgainst: 68,
  balance: 33,
  pointsPercentage: 96.2,
  ratingTransfer: 48.5,
  ...overrides,
})

const HIJO = relation(LUCHO)
const PAPA = relation(LEO, {
  matches: 63,
  wins: 25,
  draws: 6,
  losses: 32,
  balance: -7,
  pointsPercentage: 42.9,
  ratingTransfer: -69.6,
})

const totals = (overrides = {}) => ({
  matches: 186,
  wins: 111,
  draws: 23,
  losses: 52,
  goalsFor: 870,
  goalsAgainst: 625,
  goalDifference: 245,
  pointsPercentage: 63.8,
  winPercentage: 59.7,
  cleanSheets: 8,
  goalsForPerMatch: 4.68,
  goalsAgainstPerMatch: 3.36,
  activeDays: 44,
  ...overrides,
})

const tournament = (overrides = {}) => ({
  id: 't-copa',
  name: 'Copa del Mundo 2026',
  format: 'world_cup_2026',
  ongoing: false,
  decidedInYear: true,
  matches: 51,
  record: { wins: 29, draws: 3, losses: 19 },
  ratingChange: -18.6,
  actualPercentage: 59.8,
  expectedPercentage: 62.8,
  differencePercentagePoints: -3,
  comparable: true,
  phaseReached: 'champion',
  champion: true,
  finalist: false,
  cloudinaryId: 'tournaments/copa-del-mundo',
  ...overrides,
})

const ranking = (value, rank) => ({
  value,
  rank,
  of: 5,
})

export const DRAWS_AWARD = {
  key: 'mostDraws',
  label: 'Gallartie del Año',
  winner: NICO,
  value: 23,
  detail: { matches: 186, drawPercentage: 12.4 },
  caption: 'Nico empató 23 veces.',
}

export const buildPlayerYear = (overrides = {}) => ({
  player: NICO,
  totals: totals(),
  previousYear: {
    year: 2025,
    totals: totals({
      matches: 68,
      pointsPercentage: 66.2,
      goalsForPerMatch: 4.49,
      goalsAgainstPerMatch: 2.66,
    }),
    ratingChange: 38.5,
  },
  comparison: {
    matches: 118,
    pointsPercentage: -2.4,
    goalsForPerMatch: 0.19,
    goalsAgainstPerMatch: 0.7,
    ratingChange: -49.4,
  },
  rating: {
    start: 1651.9,
    end: 1641,
    change: -10.9,
    peak: { rating: 1697.6, t: '2026-12-02T21:11:58.204Z' },
    low: { rating: 1620.6, t: '2026-08-27T22:40:15.843Z' },
    startPosition: 1,
    endPosition: 2,
    positionChange: -1,
    provisional: false,
    leaderMatches: 374,
    daysAsLeader: 350,
    reigns: 6,
    leaderAtStart: true,
    leaderAtEnd: false,
  },
  performanceVsExpected: {
    all: {
      matches: 186,
      actualPercentage: 65.9,
      expectedPercentage: 66.3,
      differencePercentagePoints: -0.5,
    },
    favorite: {
      matches: 137,
      actualPercentage: 79.2,
      expectedPercentage: 75.6,
      differencePercentagePoints: 3.6,
    },
    even: {
      matches: 21,
      actualPercentage: 47.6,
      expectedPercentage: 50.1,
      differencePercentagePoints: -2.5,
    },
    underdog: {
      matches: 28,
      actualPercentage: 14.3,
      expectedPercentage: 33.2,
      differencePercentagePoints: -18.9,
    },
  },
  upsets: {
    biggestUpsetWon: {
      matchId: 'm-upset',
      t: '2026-10-15T22:26:15.466Z',
      opponent: { id: 'p-santi', name: 'Santi' },
      expectedScore: 0.37,
      ratingSwing: 7.6,
      score: { for: 8, against: 7 },
      teams: {
        for: { id: 769, name: 'Hungary' },
        against: { id: 2, name: 'France' },
      },
      ratingChange: 7.6,
      probability: { kind: 'win', for: 0.267, against: 0.528 },
    },
    worstUpsetLost: null,
  },
  tournaments: {
    list: [
      tournament(),
      tournament({
        id: 't-liga',
        name: 'Liga Inglesa 2026',
        format: 'league',
        phaseReached: null,
        champion: false,
        differencePercentagePoints: 7.6,
      }),
    ],
    titles: 1,
    finals: 3,
    best: tournament({
      id: 't-liga',
      name: 'Liga Inglesa 2026',
      differencePercentagePoints: 7.6,
    }),
    worst: tournament(),
  },
  headToHead: {
    rivals: [PAPA, HIJO],
    hijo: HIJO,
    papa: PAPA,
    mostPlayed: PAPA,
    ratingTransfer: {
      tookMostFrom: { rival: LUCHO, points: 48.5, matches: 35 },
      lostMostTo: { rival: LEO, points: -69.6, matches: 63 },
    },
  },
  streaks: {
    wins: {
      length: 9,
      from: '2026-08-27T23:28:32.263Z',
      to: '2026-09-08T22:30:10.916Z',
    },
    unbeaten: null,
    losses: null,
    winless: null,
  },
  teams: {
    mostUsed: {
      team: { id: 777, name: 'Türkiye' },
      matches: 10,
      wins: 9,
      draws: 0,
      losses: 1,
      pointsPercentage: 90,
    },
    best: null,
    list: [],
    byOverall: {
      higher: {
        matches: 100,
        wins: 70,
        draws: 10,
        losses: 20,
        pointsPercentage: 73.3,
        actualPercentage: 75,
        expectedPercentage: 71.2,
        differencePercentagePoints: 3.8,
      },
      equal: null,
      lower: {
        matches: 60,
        wins: 25,
        draws: 5,
        losses: 30,
        pointsPercentage: 46.7,
        actualPercentage: 46.7,
        expectedPercentage: 40.1,
        differencePercentagePoints: 6.6,
      },
    },
    underdogWins: {
      count: 52,
      biggestGap: {
        gap: 12,
        match: {
          matchId: 'm-upset',
          t: '2026-10-15T22:26:15.466Z',
          opponent: { id: 'p-santi', name: 'Santi' },
          score: { for: 8, against: 7 },
          penalties: null,
          teams: {
            for: { id: 769, name: 'Hungary' },
            against: { id: 2, name: 'France' },
          },
        },
      },
    },
  },
  moments: {
    biggestWin: matchRef(),
    biggestLoss: null,
  },
  curiosities: {
    mostActiveMonth: { month: 12, label: 'Diciembre', matches: 62 },
    busiestDay: { date: '2026-12-18', matches: 12 },
    stages: {
      regular: { matches: 130, pointsPercentage: 65.9 },
      knockout: { matches: 56, pointsPercentage: 58.9 },
    },
  },
  rankings: {
    matches: ranking(186, 2),
    pointsPercentage: ranking(63.8, 1),
    goalsForPerMatch: ranking(4.68, 1),
    goalsAgainstPerMatch: ranking(3.36, 1),
    ratingChange: ranking(-10.9, 3),
    performanceVsExpected: ranking(-0.5, 3),
  },
  archetype: {
    key: 'king',
    label: 'Magnus Carlsen',
    reason: 'Fuiste #1 del Rating APA 350 de los 356 días del año (98,3 %).',
    evidence: { daysAsLeader: 350, daysElapsed: 356 },
  },
  awardsWon: ['mostDraws'],
  ...overrides,
})

export const buildPlayerReview = (overrides = {}) => ({
  year: 2026,
  isPreview: false,
  period: {
    start: '2026-01-01T09:00:00.000Z',
    end: '2027-01-01T09:00:00.000Z',
    asOf: null,
    dayBoundary: '06:00 America/Argentina/Buenos_Aires',
    daysElapsed: 356,
  },
  config: { minMatches: 50, headToHeadMinMatches: 10 },
  player: buildPlayerYear(),
  narrative: {
    headline: 'Nico, el dueño del trono',
    intro: 'Un año arriba de todo.',
    captions: {
      numbers: 'Caption de números',
      rating: 'Caption de rating',
      tournaments: 'Caption de torneos',
      headToHead: 'Caption del mano a mano',
      moments: 'Caption de momentos',
      form: 'Caption de forma',
      teams: 'Caption de equipos',
      curiosities: 'Caption de curiosidades',
      archetype: 'Caption del arquetipo',
    },
    closing: 'Nos vemos en 2027.',
  },
  awards: [DRAWS_AWARD],
  players: [LEO, LUCHO, NICO],
  createdAt: '2027-01-01T13:00:00.000Z',
  revision: 1,
  ...overrides,
})

export const buildYearReview = (overrides = {}) => ({
  year: 2026,
  isPreview: false,
  period: {
    start: '2026-01-01T09:00:00.000Z',
    end: '2027-01-01T09:00:00.000Z',
    asOf: null,
    dayBoundary: '06:00 America/Argentina/Buenos_Aires',
    daysElapsed: 365,
  },
  config: { minMatches: 50, headToHeadMinMatches: 10 },
  community: {
    matches: 399,
    goals: 3500,
    tournaments: 8,
    activePlayers: 5,
    mostActiveMonth: { month: 12, label: 'Diciembre', matches: 90 },
  },
  awards: {
    playerOfTheYear: {
      key: 'playerOfTheYear',
      label: 'Jugador del Año',
      winner: LEO,
      value: 2,
      detail: { titles: 2, ratingEnd: 1688.4, pointsPercentage: 61.2 },
      caption: 'Leo se llevó todo.',
    },
    biggestRatingGain: null,
    mostImprovedPlayer: {
      key: 'mostImprovedPlayer',
      label: 'Jugador Más Mejorado del Año (MIP)',
      winner: LEO,
      value: 55,
      detail: { previousYear: 2025, previousChange: 5, change: 60 },
      caption: 'Leo dio el salto.',
    },
    upsetOfTheYear: {
      key: 'upsetOfTheYear',
      label: 'Batacazo del Año',
      players: [LUCHO, LEO],
      value: 0.035,
      detail: {
        score: { winner: 4, loser: 1 },
        tournament: 'Copa del Mundo 2026',
      },
      caption: 'Lucho dio el golpe.',
    },
    matchOfTheYear: null,
    rivalryOfTheYear: null,
    biggestWin: null,
    topAttack: null,
    topDefense: null,
    mostActive: null,
    mostDraws: DRAWS_AWARD,
    worstEffectiveness: null,
  },
  awardsNarrative: {
    headline: 'Un año de locos',
    intro: 'Así fueron los Premios APA.',
    topMatchesIntro: 'Los partidos que más se sufrieron.',
    topSurprisesIntro: 'Los resultados que nadie vio venir.',
  },
  topMatches: [
    {
      rank: 1,
      score: 119,
      players: [LEO, NICO],
      detail: {
        match: {
          matchId: 'm-final',
          t: '2026-12-02T23:10:31.854Z',
          tournament: { id: 't-super', name: 'Supercopa APA 2026' },
          type: 'playoff',
          round: 'final',
          score: { for: 5, against: 4 },
          penalties: null,
          teams: {
            for: { id: 27, name: 'Portugal' },
            against: { id: 1118, name: 'Netherlands' },
          },
          probability: { kind: 'advance', for: 0.449, against: 0.551 },
        },
      },
    },
    {
      rank: 2,
      score: 92,
      players: [NICO, LEO],
      detail: {
        match: {
          matchId: 'm-semi',
          t: '2026-12-02T21:00:00.000Z',
          tournament: { id: 't-super', name: 'Supercopa APA 2026' },
          type: 'playoff',
          round: 'semifinal',
          score: { for: 5, against: 5 },
          penalties: { for: 5, against: 4 },
          teams: {
            for: { id: 1118, name: 'Netherlands' },
            against: { id: 6, name: 'USA' },
          },
          probability: { kind: 'advance', for: 0.777, against: 0.223 },
        },
      },
    },
  ],
  topSurprises: [
    {
      rank: 1,
      winnerExpectedScore: 0.035,
      players: [LUCHO, LEO],
      detail: {
        match: {
          matchId: 'm-upset-year',
          t: '2026-09-15T22:26:17.999Z',
          tournament: { id: 't-copa', name: 'Copa del Mundo 2026' },
          type: 'regular',
          round: null,
          score: { for: 4, against: 1 },
          penalties: null,
          teams: {
            for: { id: 1108, name: 'Scotland' },
            against: { id: 6, name: 'Brazil' },
          },
          probability: { kind: 'win', for: 0.02, against: 0.95 },
        },
      },
    },
  ],
  players: [
    {
      player: LEO,
      archetype: { key: 'collector', label: 'El Virrey Bianchi' },
      headline: 'Leo, coleccionista',
      matches: 194,
      pointsPercentage: 61.2,
      awardsWon: ['playerOfTheYear'],
    },
    {
      player: NICO,
      archetype: { key: 'king', label: 'Magnus Carlsen' },
      headline: 'Nico, el dueño del trono',
      matches: 186,
      pointsPercentage: 63.8,
      awardsWon: ['mostDraws'],
    },
  ],
  createdAt: '2027-01-01T13:00:00.000Z',
  revision: 1,
  ...overrides,
})

export const buildReviewList = () => [
  {
    year: 2026,
    isPreview: false,
    createdAt: '2027-01-01T13:00:00.000Z',
    revision: 2,
    players: [LEO, NICO],
  },
  {
    year: 2025,
    isPreview: false,
    createdAt: '2026-01-01T13:00:00.000Z',
    revision: 1,
    players: [LEO, NICO, LUCHO],
  },
]
