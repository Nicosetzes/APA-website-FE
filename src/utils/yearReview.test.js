/* eslint-env jest */
import {
  AWARD_ORDER,
  YEAR_REVIEW_TEXTS,
  describeAward,
  describeMatchChances,
  formatMatchScore,
  formatPercentage,
  formatRecord,
  formatSigned,
  getArgentinaYearMonth,
  getYearReviewAwardIconPath,
  getYearReviewBannerLink,
  getYearReviewPath,
  pickYearReviewEntry,
  shouldShowYearReviewBanner,
} from './yearReview'

const NICO = { id: 'p-nico', name: 'Nico' }
const LEO = { id: 'p-leo', name: 'Leo' }

const review = (year, { isPreview = false, players = [NICO, LEO] } = {}) => ({
  year,
  isPreview,
  createdAt: `${year + 1}-01-01T13:00:00.000Z`,
  revision: 1,
  players,
})

describe('getYearReviewPath', () => {
  test('arma la ruta del año y la del jugador', () => {
    expect(getYearReviewPath(2026)).toBe('/year-review/2026')
    expect(getYearReviewPath(2026, 'p-nico')).toBe('/year-review/2026/p-nico')
  })
})

describe('getArgentinaYearMonth', () => {
  test('usa UTC−3 fijo', () => {
    // 1/1/2027 02:59Z son las 23:59 del 31/12/2026 en Argentina.
    expect(getArgentinaYearMonth(new Date('2027-01-01T02:59:00Z'))).toEqual({
      year: 2026,
      month: 12,
    })
    expect(getArgentinaYearMonth(new Date('2027-01-01T03:00:00Z'))).toEqual({
      year: 2027,
      month: 1,
    })
  })
})

describe('shouldShowYearReviewBanner', () => {
  const january = new Date('2027-01-15T15:00:00Z')

  test('en enero muestra el resumen final del año anterior', () => {
    expect(
      shouldShowYearReviewBanner([review(2026), review(2025)], january),
    ).toMatchObject({ year: 2026 })
  })

  test('ignora las vistas previas', () => {
    expect(
      shouldShowYearReviewBanner(
        [review(2026, { isPreview: true }), review(2025)],
        january,
      ),
    ).toBeNull()
  })

  test('fuera de enero no muestra nada', () => {
    expect(
      shouldShowYearReviewBanner(
        [review(2026)],
        new Date('2027-02-01T03:00:00Z'),
      ),
    ).toBeNull()
    // 30/12 en Argentina: todavía no.
    expect(
      shouldShowYearReviewBanner(
        [review(2026)],
        new Date('2026-12-30T15:00:00Z'),
      ),
    ).toBeNull()
  })
  test('el 31/12 anuncia el resumen final del año en curso (cerrado antes)', () => {
    // 31/12 a la noche en Argentina, aunque en UTC ya sea enero.
    expect(
      shouldShowYearReviewBanner(
        [review(2025)],
        new Date('2026-01-01T02:00:00Z'),
      ),
    ).toMatchObject({ year: 2025 })
    expect(
      shouldShowYearReviewBanner(
        [review(2026)],
        new Date('2026-12-31T15:00:00Z'),
      ),
    ).toMatchObject({ year: 2026 })
    // Una vista previa del año en curso no se anuncia.
    expect(
      shouldShowYearReviewBanner(
        [review(2026, { isPreview: true }), review(2025)],
        new Date('2026-12-31T15:00:00Z'),
      ),
    ).toBeNull()
  })

  test('sin el resumen del año anterior no muestra nada', () => {
    expect(shouldShowYearReviewBanner([review(2025)], january)).toBeNull()
    expect(shouldShowYearReviewBanner([], january)).toBeNull()
    expect(shouldShowYearReviewBanner(null, january)).toBeNull()
  })
})

describe('pickYearReviewEntry', () => {
  test('con resumen propio va a la historia del año más nuevo', () => {
    expect(
      pickYearReviewEntry({
        reviews: [review(2025), review(2026, { isPreview: true })],
        userId: 'p-nico',
      }),
    ).toEqual({
      year: 2026,
      playerId: 'p-nico',
      path: '/year-review/2026/p-nico',
    })
  })

  test('sin sesión o sin resumen propio va a la portada', () => {
    expect(pickYearReviewEntry({ reviews: [review(2026)] })).toMatchObject({
      path: '/year-review/2026',
      playerId: null,
    })
    expect(
      pickYearReviewEntry({ reviews: [review(2026)], userId: 'p-otro' }),
    ).toMatchObject({ path: '/year-review/2026' })
  })

  test('sin resúmenes devuelve null', () => {
    expect(pickYearReviewEntry({ reviews: [] })).toBeNull()
    expect(pickYearReviewEntry()).toBeNull()
  })
})

test('getYearReviewBannerLink elige la historia propia o la portada', () => {
  expect(getYearReviewBannerLink(review(2026), 'p-leo')).toEqual({
    own: true,
    path: '/year-review/2026/p-leo',
  })
  expect(getYearReviewBannerLink(review(2026), null)).toEqual({
    own: false,
    path: '/year-review/2026',
  })
})

describe('formatos', () => {
  test('formatSigned', () => {
    expect(formatSigned(53.12)).toBe('+53,1')
    expect(formatSigned(-10.9)).toBe('-10,9')
    expect(formatSigned(0.04)).toBe('0,0')
    expect(formatSigned(3, 0)).toBe('+3')
    expect(formatSigned(null)).toBe('—')
  })

  test('formatPercentage', () => {
    expect(formatPercentage(63.8)).toBe('63,8%')
    expect(formatPercentage(100, 0)).toBe('100%')
    expect(formatPercentage(undefined)).toBe('—')
  })

  test('formatRecord y formatMatchScore', () => {
    expect(formatRecord({ wins: 33, draws: 2, losses: 0 })).toBe('33G 2E 0P')
    expect(formatMatchScore({ score: { for: 8, against: 7 } })).toBe('8-7')
    expect(
      formatMatchScore({
        score: { for: 1, against: 1 },
        penalties: { for: 4, against: 3 },
      }),
    ).toBe('1-1 (4-3 pen.)')
  })

  test('describeMatchChances', () => {
    expect(
      describeMatchChances({ probability: { kind: 'win', for: 0.267 } }),
    ).toBe('26,7% de chances de ganar')
    expect(
      describeMatchChances({ probability: { kind: 'advance', for: 0.5 } }),
    ).toBe('50,0% de chances de avanzar')
    expect(describeMatchChances({})).toBeNull()
    // En una final no se avanza: se campeona.
    expect(
      describeMatchChances({
        round: 'final',
        probability: { kind: 'advance', for: 0.449 },
      }),
    ).toBe('44,9% de chances de campeonar')
    expect(
      describeMatchChances({
        round: 'final',
        probability: { kind: 'win', for: 0.5 },
      }),
    ).toBe('50,0% de chances de ganar')
  })
})

describe('describeAward', () => {
  test('nombra al ganador y formatea el valor', () => {
    expect(
      describeAward({
        key: 'playerOfTheYear',
        winner: LEO,
        value: 2,
        detail: { titles: 2, ratingEnd: 1688.4, pointsPercentage: 61.2 },
      }),
    ).toEqual({
      winners: 'Leo',
      value: '2 títulos',
      detail: 'Rating final 1688 · 61,2% de los puntos',
    })
    expect(
      describeAward({
        key: 'upsetOfTheYear',
        players: [NICO, LEO],
        value: 0.035,
        detail: {
          score: { winner: 4, loser: 1 },
          tournament: 'Copa',
          winner: NICO,
          loser: LEO,
          teams: {
            winner: { id: 1, name: 'Chile' },
            loser: { id: 2, name: 'Brasil' },
          },
        },
      }),
    ).toEqual({
      winners: 'Nico vs Leo',
      value: '3,5% de expectativa',
      detail: '4-1 · Copa',
      matchup: {
        sides: [
          { player: 'Nico', team: { id: 1, name: 'Chile' } },
          { player: 'Leo', team: { id: 2, name: 'Brasil' } },
        ],
        score: '4-1',
        penalties: null,
      },
    })
    const match = describeAward({
      key: 'matchOfTheYear',
      players: [LEO, NICO],
      value: 119,
      detail: {
        match: {
          round: 'final',
          tournament: { name: 'Supercopa APA 2026' },
          score: { for: 5, against: 4 },
          penalties: null,
          teams: {
            for: { id: 27, name: 'Portugal' },
            against: { id: 1118, name: 'Netherlands' },
          },
          probability: { kind: 'advance', for: 0.449, against: 0.551 },
        },
      },
    })
    expect(match.value).toBe('Final · Supercopa APA 2026')
    expect(match.value).not.toMatch(/drama/)
    expect(match.detail).toBe('Leo tenía 44,9% de chances de campeonar')
    expect(match.matchup.score).toBe('5-4')
    expect(match.matchup.sides[1]).toEqual({
      player: 'Nico',
      team: { id: 1118, name: 'Netherlands' },
    })
    expect(
      describeAward({
        key: 'rivalryOfTheYear',
        players: [LEO, NICO],
        value: 40.89,
        detail: {
          matches: 63,
          draws: 6,
          records: [
            { player: LEO, wins: 32 },
            { player: NICO, wins: 25 },
          ],
        },
      }),
    ).toMatchObject({
      value: '63 partidos',
      detail: 'Victorias: Leo 32-25 Nico · 6 empates',
    })
    expect(
      describeAward({
        key: 'topAttack',
        winner: NICO,
        value: 4.68,
        detail: { goalsFor: 870, matches: 186 },
      }),
    ).toEqual({
      winners: 'Nico',
      value: '4,68 goles por partido',
      detail: '870 goles en 186 partidos',
    })
    expect(
      describeAward({
        key: 'topDefense',
        winner: NICO,
        value: 3.36,
        detail: { goalsAgainst: 625, matches: 186 },
      }),
    ).toEqual({
      winners: 'Nico',
      value: '3,36 goles en contra por partido',
      detail: '625 goles en contra en 186 partidos',
    })
    expect(
      describeAward({
        key: 'worstEffectiveness',
        winner: LEO,
        value: 41.2,
        detail: { wins: 20, draws: 10, losses: 30, matches: 60 },
      }),
    ).toEqual({
      winners: 'Leo',
      value: '41,2% de efectividad',
      detail: '20G 10E 30P en 60 partidos',
    })
    const goleada = describeAward({
      key: 'biggestWin',
      players: [NICO, LEO],
      value: 12,
      detail: {
        margin: 12,
        match: {
          round: null,
          tournament: { name: 'Supercopa APA 2026' },
          score: { for: 13, against: 1 },
          penalties: null,
          teams: {
            for: { id: 1118, name: 'Netherlands' },
            against: { id: 24, name: 'Poland' },
          },
        },
      },
    })
    expect(goleada.value).toBe('12 goles de diferencia')
    expect(goleada.detail).toBe('Supercopa APA 2026')
    expect(goleada.matchup.score).toBe('13-1')
    expect(goleada.matchup.sides.map((side) => side.player)).toEqual([
      'Nico',
      'Leo',
    ])
    expect(
      describeAward({
        key: 'mostImprovedPlayer',
        winner: LEO,
        value: 55,
        detail: { previousYear: 2025, previousChange: 5, change: 60 },
      }),
    ).toEqual({
      winners: 'Leo',
      value: '+55,0 de rating contra 2025',
      detail: 'De +5,0 a +60,0 de rating neto',
    })
    expect(
      describeAward({
        key: 'mostDraws',
        winner: NICO,
        value: 23,
        detail: { matches: 186, drawPercentage: 12.4 },
      }),
    ).toEqual({
      winners: 'Nico',
      value: '23 empates',
      detail: '12,4% de sus 186 partidos',
    })
  })
})

describe('ilustraciones de los premios', () => {
  test('cada premio del orden tiene su SVG', () => {
    const fs = require('fs')
    const path = require('path')
    for (const key of AWARD_ORDER) {
      expect(getYearReviewAwardIconPath(key)).toBe(
        `/images/year-review/awards/${key}.svg`,
      )
      const file = path.join(
        process.cwd(),
        'public',
        getYearReviewAwardIconPath(key),
      )
      expect(fs.existsSync(file)).toBe(true)
    }
  })
})

describe('YEAR_REVIEW_TEXTS', () => {
  test('los textos fijos nunca usan las palabras prohibidas', () => {
    const allTexts = Object.values(YEAR_REVIEW_TEXTS)
      .map((text) => (typeof text === 'function' ? text(2026) : text))
      .join(' ')
      .toLowerCase()
    expect(allTexts).not.toMatch(/cliente|n[eé]mesis/)
  })
})
