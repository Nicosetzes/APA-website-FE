// Helpers del resumen anual ("Resumen APA <año>" y "Premios APA <año>").
// Las decisiones D1-D15 están en el plan del BE
// (`.agents/tasks/year-review-2026/plan.md`).

const ARGENTINA_OFFSET_MS = 3 * 60 * 60 * 1000

// Mismo orden que `AWARD_KEYS` del BE (`config/yearReview.js`).
export const AWARD_ORDER = [
  'playerOfTheYear',
  'biggestRatingGain',
  'mostImprovedPlayer',
  'matchOfTheYear',
  'upsetOfTheYear',
  'biggestWin',
  'topAttack',
  'topDefense',
  'rivalryOfTheYear',
  'mostActive',
  'mostDraws',
  'worstEffectiveness',
]

// Fase alcanzada en un torneo (`RANK_PHASE` del BE).
export const PHASE_LABELS = {
  regular: 'Fase regular',
  playin: 'Play-in',
  round_of_32: '16avos de final',
  round_of_16: 'Octavos de final',
  quarterfinal: 'Cuartos de final',
  semifinal: 'Semifinal',
  final: 'Final',
  champion: 'Campeón',
}

/** Ilustraciones del resumen (`public/images/year-review/<nombre>.svg`). */
export const getYearReviewIconPath = (name) => `/images/year-review/${name}.svg`

/** Ilustración de un premio (`public/images/year-review/awards/<clave>.svg`). */
export const getYearReviewAwardIconPath = (key) =>
  `/images/year-review/awards/${key}.svg`

const CHARACTER_IMAGE_EXTENSIONS = ['png', 'jpg', 'webp']

/** Rutas posibles de la imagen de un personaje, en orden de preferencia. */
export const getYearReviewCharacterImagePaths = (key) =>
  key
    ? CHARACTER_IMAGE_EXTENSIONS.map(
        (extension) => `/images/year-review/characters/${key}.${extension}`,
      )
    : []

export const YEAR_REVIEW_TEXTS = {
  storyTitle: (year) => `Resumen APA ${year}`,
  awardsTitle: (year) => `Premios APA ${year}`,
  preview: 'Vista previa',
  previewNote: 'El año todavía no terminó: los números pueden cambiar.',
  empty: 'Todavía no hay resúmenes anuales',
  loading: 'Cargando el resumen anual…',
  loadError: 'No se pudo cargar el resumen anual. Probá de nuevo más tarde.',
  listError: 'No se pudieron cargar los resúmenes anuales.',
  yearNotFound: (year) => `Todavía no hay resumen anual de ${year}.`,
  playerNotFound: (year) => `Este jugador no tiene resumen de ${year}.`,
  topMatchesTitle: 'Los mejores partidos del año',
  topSurprisesTitle: 'Las mayores sorpresas del año',
  ownSummary: 'Ver mi resumen',
  bannerOwn: (year) => `¡Ya está tu Resumen APA ${year}! Mirá cómo te fue.`,
  bannerAll: (year) =>
    `Llegaron los Premios APA ${year}: mirá quién se llevó todo.`,
}

const isFiniteNumber = (value) =>
  typeof value === 'number' && Number.isFinite(value)

/** `/year-review/:year` o, con jugador, `/year-review/:year/:playerId`. */
export const getYearReviewPath = (year, playerId) =>
  playerId
    ? `/year-review/${year}/${encodeURIComponent(playerId)}`
    : `/year-review/${year}`

/** Año y mes (1-12) en Argentina (UTC−3 fijo, sin horario de verano). */
export const getArgentinaYearMonth = (now = new Date()) => {
  const shifted = new Date(new Date(now).getTime() - ARGENTINA_OFFSET_MS)
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
  }
}

const newestOf = (reviews) =>
  (reviews ?? []).reduce(
    (newest, review) =>
      !newest || review.year > newest.year ? review : newest,
    null,
  )

/**
 * D12: el resumen que anuncia el banner del home, o `null`. En enero (hora
 * argentina), si el resumen final (no vista previa) más nuevo es el del año
 * anterior; el 31/12, si es el del año en curso (cerrado antes).
 */
export const shouldShowYearReviewBanner = (reviews, now = new Date()) => {
  const { year, month } = getArgentinaYearMonth(now)
  // El resumen se puede cerrar antes (desde el 31/12): ese día ya se anuncia
  // el del año en curso. En enero, el del año anterior.
  const shifted = new Date(new Date(now).getTime() - ARGENTINA_OFFSET_MS)
  const isLastDay = month === 12 && shifted.getUTCDate() === 31
  if (month !== 1 && !isLastDay) return null
  const target = isLastDay ? year : year - 1
  const newestFinal = newestOf(
    (reviews ?? []).filter((review) => !review.isPreview),
  )
  return newestFinal && newestFinal.year === target ? newestFinal : null
}

const hasPlayer = (review, playerId) =>
  Boolean(playerId) &&
  (review?.players ?? []).some((player) => player.id === playerId)

/**
 * D12: a dónde lleva `/year-review`. Toma el año más nuevo (vistas previas
 * incluidas); si el usuario tiene resumen ese año, va a su historia y si no,
 * a la portada del año. `null` si no hay resúmenes.
 */
export const pickYearReviewEntry = ({ reviews, userId } = {}) => {
  const newest = newestOf(reviews)
  if (!newest) return null
  const playerId = hasPlayer(newest, userId) ? userId : null
  return {
    year: newest.year,
    playerId,
    path: getYearReviewPath(newest.year, playerId),
  }
}

/** Link del banner: la historia propia si el usuario tiene resumen. */
export const getYearReviewBannerLink = (review, userId) =>
  hasPlayer(review, userId)
    ? { own: true, path: getYearReviewPath(review.year, userId) }
    : { own: false, path: getYearReviewPath(review.year) }

/** Número con coma decimal ("4,68"); `'—'` si falta. */
export const formatNumber = (value, decimals = 0) =>
  isFiniteNumber(value)
    ? value.toLocaleString('es-AR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: false,
      })
    : '—'

/** "+53,1", "-10,9" o "0,0"; `'—'` si falta. */
export const formatSigned = (value, decimals = 1) => {
  if (!isFiniteNumber(value)) return '—'
  const factor = 10 ** decimals
  const rounded = Math.round(value * factor) / factor
  if (rounded === 0) return formatNumber(0, decimals)
  return `${rounded > 0 ? '+' : ''}${formatNumber(rounded, decimals)}`
}

/** "63,8%"; `'—'` si falta. */
export const formatPercentage = (value, decimals = 1) =>
  isFiniteNumber(value) ? `${formatNumber(value, decimals)}%` : '—'

const plural = (count, singular, pluralForm) =>
  `${formatNumber(count)} ${count === 1 ? singular : pluralForm}`

/** Victorias, empates y derrotas: "33G 2E 0P". */
export const formatRecord = ({ wins, draws, losses } = {}) =>
  `${formatNumber(wins)}G ${formatNumber(draws)}E ${formatNumber(losses)}P`

/** "8-7" o "1-1 (4-3 pen.)" desde el punto de vista del jugador. */
export const formatMatchScore = (match) => {
  if (!match?.score) return ''
  const base = `${match.score.for}-${match.score.against}`
  return match.penalties
    ? `${base} (${match.penalties.for}-${match.penalties.against} pen.)`
    : base
}

/** "26,7% de chances de ganar"; `null` si no hay probabilidad. */
export const describeMatchChances = (match) => {
  const chance = match?.probability?.for
  if (!isFiniteNumber(chance)) return null
  // En una final no se "avanza": se campeona.
  const advance = match.round === 'final' ? 'campeonar' : 'avanzar'
  const action = match.probability.kind === 'advance' ? advance : 'ganar'
  return `${formatPercentage(chance * 100)} de chances de ${action}`
}

const awardWinners = (award) =>
  award.winner
    ? award.winner.name
    : (award.players ?? []).map((player) => player.name).join(' vs ')

const describeAwardValue = (award) => {
  const { detail = {}, value } = award
  switch (award.key) {
    case 'playerOfTheYear':
      return {
        value: plural(value, 'título', 'títulos'),
        detail: `Rating final ${formatNumber(
          detail.ratingEnd,
        )} · ${formatPercentage(detail.pointsPercentage)} de los puntos`,
      }
    case 'biggestRatingGain':
      return {
        value: `${formatSigned(value)} de rating`,
        detail: `De ${formatNumber(detail.start)} a ${formatNumber(
          detail.end,
        )}`,
      }
    case 'mostImprovedPlayer':
      return {
        value: `${formatSigned(value)} de rating contra ${detail.previousYear}`,
        detail: `De ${formatSigned(detail.previousChange)} a ${formatSigned(
          detail.change,
        )} de rating neto`,
      }
    case 'mostDraws':
      return {
        value: plural(value, 'empate', 'empates'),
        detail: `${formatPercentage(
          detail.drawPercentage,
        )} de sus ${formatNumber(detail.matches)} partidos`,
      }
    case 'upsetOfTheYear':
      return {
        value: `${formatPercentage(value * 100)} de expectativa`,
        detail: [
          detail.score && `${detail.score.winner}-${detail.score.loser}`,
          detail.tournament,
        ]
          .filter(Boolean)
          .join(' · '),
        matchup: detail.score
          ? {
              sides: [
                { player: detail.winner?.name, team: detail.teams?.winner },
                { player: detail.loser?.name, team: detail.teams?.loser },
              ],
              score: `${detail.score.winner}-${detail.score.loser}`,
              penalties: null,
            }
          : null,
      }
    case 'matchOfTheYear': {
      // `detail.match` está contado desde el primer jugador del premio.
      const { match } = detail
      const [first, second] = award.players ?? []
      const chances = describeMatchChances(match)
      return {
        value: [PHASE_LABELS[match?.round], match?.tournament?.name]
          .filter(Boolean)
          .join(' · '),
        detail:
          chances && first?.name ? `${first.name} tenía ${chances}` : null,
        matchup: match?.score
          ? {
              sides: [
                { player: first?.name, team: match.teams?.for },
                { player: second?.name, team: match.teams?.against },
              ],
              score: `${match.score.for}-${match.score.against}`,
              penalties: match.penalties
                ? `(${match.penalties.for}-${match.penalties.against} pen.)`
                : null,
            }
          : null,
      }
    }
    case 'rivalryOfTheYear': {
      const [a, b] = detail.records ?? []
      return {
        value: plural(detail.matches, 'partido', 'partidos'),
        detail:
          a && b
            ? `Victorias: ${a.player.name} ${a.wins}-${b.wins} ${
                b.player.name
              } · ${plural(detail.draws, 'empate', 'empates')}`
            : null,
      }
    }
    case 'biggestWin': {
      // `detail.match` está contado desde el ganador (`players[0]`).
      const { match } = detail
      const [first, second] = award.players ?? []
      return {
        value: plural(value, 'gol de diferencia', 'goles de diferencia'),
        detail:
          [PHASE_LABELS[match?.round], match?.tournament?.name]
            .filter(Boolean)
            .join(' · ') || null,
        matchup: match?.score
          ? {
              sides: [
                { player: first?.name, team: match.teams?.for },
                { player: second?.name, team: match.teams?.against },
              ],
              score: `${match.score.for}-${match.score.against}`,
              penalties: null,
            }
          : null,
      }
    }
    case 'topAttack':
      return {
        value: `${formatNumber(value, 2)} goles por partido`,
        detail: `${plural(detail.goalsFor, 'gol', 'goles')} en ${plural(
          detail.matches,
          'partido',
          'partidos',
        )}`,
      }
    case 'topDefense':
      return {
        value: `${formatNumber(value, 2)} goles en contra por partido`,
        detail: `${plural(
          detail.goalsAgainst,
          'gol en contra',
          'goles en contra',
        )} en ${plural(detail.matches, 'partido', 'partidos')}`,
      }
    case 'worstEffectiveness':
      return {
        value: `${formatPercentage(value)} de efectividad`,
        detail: `${formatRecord(detail)} en ${plural(
          detail.matches,
          'partido',
          'partidos',
        )}`,
      }
    case 'mostActive':
      return {
        value: plural(value, 'partido', 'partidos'),
        detail: `En ${plural(detail.activeDays, 'día', 'días')} de juego`,
      }
    default:
      return { value: formatNumber(value), detail: null }
  }
}

/** Cruce de un partido de las listas de la comunidad (contado desde el ganador). */
export const buildListMatchup = (entry) => {
  const match = entry?.detail?.match
  if (!match?.score) return null
  const [first, second] = entry.players ?? []
  return {
    sides: [
      { player: first?.name, team: match.teams?.for },
      { player: second?.name, team: match.teams?.against },
    ],
    score: `${match.score.for}-${match.score.against}`,
    penalties: match.penalties
      ? `(${match.penalties.for}-${match.penalties.against} pen.)`
      : null,
  }
}

const LIST_PHASES = { ...PHASE_LABELS, playin: 'Play-in' }

/** "Supercopa APA 2026 · Final · 02/12/2026". */
export const describeListMatch = (entry, formatDate) => {
  const match = entry?.detail?.match
  if (!match) return ''
  const phase = match.round
    ? LIST_PHASES[match.round] ?? null
    : LIST_PHASES[match.type] ?? null
  return [
    match.tournament?.name,
    phase,
    formatDate ? formatDate(match.t) : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Ganador(es), valor y detalle de un premio, listos para mostrar. */
export const describeAward = (award) => ({
  winners: awardWinners(award),
  ...describeAwardValue(award),
})
