import { Link } from 'react-router-dom'
import { formatDate, parseDateParam } from 'utils/dates'
import { Matchup, TeamCrest, TeamLabel } from 'views/components/TeamCrest'
import AwardIcon from 'views/components/AwardIcon'
import CharacterImage from 'views/components/CharacterImage'
import TournamentImage from 'views/components/TournamentImage'
import {
  BigNumber,
  Caption,
  CenteredHighlight,
  CenteredPortrait,
  Cover,
  FeatureHighlight,
  Highlight,
  Kicker,
  List,
  Note,
  PlayerLinks,
  Rank,
  SectionLabel,
  SlideIcon,
  SlideTitle,
  SlideTop,
  Stat,
  StatGrid,
  TitleRow,
  Trophies,
} from './styled'
import {
  PHASE_LABELS,
  YEAR_REVIEW_TEXTS,
  describeAward,
  describeMatchChances,
  formatMatchScore,
  formatNumber,
  formatPercentage,
  formatRecord,
  formatSigned,
  getYearReviewIconPath,
  getYearReviewPath,
} from 'utils/yearReview'

/** Título de la diapositiva con su ilustración a la derecha. */
const SlideHeader = ({ icon, children }) => (
  <SlideTop>
    <Kicker>{children}</Kicker>
    {icon && (
      <SlideIcon
        alt=""
        aria-hidden="true"
        className="slide-icon"
        src={getYearReviewIconPath(icon)}
      />
    )}
  </SlideTop>
)

const SlideCaption = ({ text }) => (text ? <Caption>{text}</Caption> : null)

const StatBox = ({ label, value, hint }) => (
  <Stat>
    <div className="label">{label}</div>
    <div className="value">{value}</div>
    {hint && <div className="hint">{hint}</div>}
  </Stat>
)

const formatDay = (value) => formatDate(parseDateParam(value)) || value

const formatPosition = (position) =>
  typeof position === 'number' ? `#${position}` : '—'

// Cruce con escudos desde el punto de vista del jugador.
const buildMatchup = (match, playerName) => ({
  sides: [
    { player: playerName, team: match.teams?.for },
    { player: match.opponent?.name, team: match.teams?.against },
  ],
  score: `${match.score.for}-${match.score.against}`,
  penalties: match.penalties
    ? `(${match.penalties.for}-${match.penalties.against} pen.)`
    : null,
})

const hasMatchupTeams = (match) =>
  Boolean(match?.score && match.teams?.for?.name && match.teams?.against?.name)

const matchLine = (match, withScore) =>
  [
    match.opponent?.name && `vs ${match.opponent.name}`,
    withScore && formatMatchScore(match),
    match.tournament?.name,
    formatDate(match.t),
  ]
    .filter(Boolean)
    .join(' · ')

const MomentCard = ({ title, match, playerName }) =>
  match ? (
    <CenteredHighlight className="moment">
      <div className="title">{title}</div>
      {hasMatchupTeams(match) && (
        <Matchup large matchup={buildMatchup(match, playerName)} />
      )}
      <div className="main">{matchLine(match, !hasMatchupTeams(match))}</div>
      {describeMatchChances(match) && (
        <div className="meta">{describeMatchChances(match)}</div>
      )}
    </CenteredHighlight>
  ) : null

const CoverSlide = ({ data }) => (
  <Cover>
    <Kicker>{YEAR_REVIEW_TEXTS.storyTitle(data.year)}</Kicker>
    <h2 className="player-name">{data.player.player.name}</h2>
    {data.narrative.headline && (
      <p className="headline">{data.narrative.headline}</p>
    )}
    <img
      alt="APA"
      className="cover-logo"
      src="/images/sitioapalogo-transparent.png"
    />
    {data.narrative.intro && <p className="intro">{data.narrative.intro}</p>}
  </Cover>
)

const NumbersSlide = ({ data }) => {
  const { totals, previousYear, comparison, rating } = data.player
  return (
    <>
      <SlideHeader icon="numbers">Tus números</SlideHeader>
      <BigNumber>
        {formatNumber(totals.matches)}
        <small>partidos</small>
      </BigNumber>
      <StatGrid>
        <StatBox label="Récord" value={formatRecord(totals)} />
        <StatBox
          label="Puntos"
          value={formatPercentage(totals.pointsPercentage)}
          hint={`${formatPercentage(totals.winPercentage)} de victorias`}
        />
        <StatBox
          label="Goles a favor"
          value={formatNumber(totals.goalsFor)}
          hint={`${formatNumber(totals.goalsForPerMatch, 2)} por partido`}
        />
        <StatBox
          label="Goles en contra"
          value={formatNumber(totals.goalsAgainst)}
          hint={`${formatNumber(totals.goalsAgainstPerMatch, 2)} por partido`}
        />
        <StatBox
          label="Diferencia de gol"
          value={formatSigned(totals.goalDifference, 0)}
        />
        <StatBox
          label="Vallas invictas"
          value={formatNumber(totals.cleanSheets)}
        />
        <StatBox
          label="Días con partidos"
          value={formatNumber(totals.activeDays)}
        />
      </StatGrid>
      {previousYear && comparison ? (
        <>
          <SectionLabel>Contra {previousYear.year}</SectionLabel>
          <List>
            <li>
              <span className="name">Partidos</span>
              <span className="meta">
                {formatNumber(previousYear.totals.matches)} →{' '}
                {formatNumber(totals.matches)} (
                {formatSigned(comparison.matches, 0)})
              </span>
            </li>
            <li>
              <span className="name">Puntos</span>
              <span className="meta">
                {formatPercentage(previousYear.totals.pointsPercentage)} →{' '}
                {formatPercentage(totals.pointsPercentage)} (
                {formatSigned(comparison.pointsPercentage)} pp)
              </span>
            </li>
            <li>
              <span className="name">Goles por partido</span>
              <span className="meta">
                {formatNumber(previousYear.totals.goalsForPerMatch, 2)} →{' '}
                {formatNumber(totals.goalsForPerMatch, 2)} (
                {formatSigned(comparison.goalsForPerMatch, 2)})
              </span>
            </li>
            <li>
              <span className="name">Goles en contra por partido</span>
              <span className="meta">
                {formatNumber(previousYear.totals.goalsAgainstPerMatch, 2)} →{' '}
                {formatNumber(totals.goalsAgainstPerMatch, 2)} (
                {formatSigned(comparison.goalsAgainstPerMatch, 2)})
              </span>
            </li>
            <li>
              <span className="name">Variación de rating</span>
              <span className="meta">
                {formatSigned(previousYear.ratingChange)} →{' '}
                {formatSigned(rating.change)}
              </span>
            </li>
          </List>
        </>
      ) : (
        <Note>En {data.year - 1} no jugaste partidos.</Note>
      )}
      <SlideCaption text={data.narrative.captions.numbers} />
    </>
  )
}

const RatingSlide = ({ data }) => {
  const { rating } = data.player
  return (
    <>
      <SlideHeader icon="rating">Rating APA</SlideHeader>
      <BigNumber>
        {formatNumber(rating.start)} → {formatNumber(rating.end)}
        <small>{formatSigned(rating.change)}</small>
      </BigNumber>
      <StatGrid>
        <StatBox
          label="Máximo"
          value={formatNumber(rating.peak?.rating)}
          hint={formatDate(rating.peak?.t)}
        />
        <StatBox
          label="Mínimo"
          value={formatNumber(rating.low?.rating)}
          hint={formatDate(rating.low?.t)}
        />
        <StatBox
          label="Posición"
          value={`${formatPosition(rating.startPosition)} → ${formatPosition(
            rating.endPosition,
          )}`}
          hint={
            rating.leaderAtEnd
              ? 'Cerraste el año como #1'
              : rating.leaderAtStart
              ? 'Arrancaste el año como #1'
              : null
          }
        />
        <StatBox
          label="Días como #1"
          value={formatNumber(rating.daysAsLeader)}
          hint={`de ${formatNumber(data.period?.daysElapsed)} días`}
        />
        <StatBox label="Reinados" value={formatNumber(rating.reigns)} />
      </StatGrid>
      {rating.provisional && (
        <Note>Tu rating todavía es provisional: te faltan partidos.</Note>
      )}
      <SlideCaption text={data.narrative.captions.rating} />
    </>
  )
}

const tournamentResult = (tournament) => {
  if (tournament.champion) return 'Campeón'
  if (tournament.finalist) return 'Finalista'
  return PHASE_LABELS[tournament.phaseReached] ?? null
}

const tournamentMedal = (tournament) => {
  if (tournament.champion) return 'gold'
  if (tournament.finalist) return 'silver'
  return undefined
}

const TournamentsSlide = ({ data }) => {
  const { tournaments } = data.player
  const wonTitles = tournaments.list.filter(
    (tournament) => tournament.champion && tournament.decidedInYear,
  )
  return (
    <>
      <Kicker>Torneos</Kicker>
      <TitleRow>
        <BigNumber>
          {formatNumber(tournaments.titles)}
          <small>{tournaments.titles === 1 ? 'título' : 'títulos'}</small>
        </BigNumber>
        {wonTitles.length > 0 && (
          <Trophies className="title-trophies">
            {wonTitles.map((tournament) => (
              <TournamentImage
                key={tournament.id}
                name={tournament.name}
                publicId={tournament.cloudinaryId}
                size={96}
              />
            ))}
          </Trophies>
        )}
      </TitleRow>
      <Note>
        {formatNumber(tournaments.finals)}{' '}
        {tournaments.finals === 1 ? 'final jugada' : 'finales jugadas'} en
        torneos definidos en {data.year}.
      </Note>
      <SectionLabel>Tu año torneo por torneo</SectionLabel>
      <List>
        {tournaments.list.map((tournament) => (
          <li key={tournament.id} data-medal={tournamentMedal(tournament)}>
            <span className="name tournament-name">
              <TournamentImage
                name={tournament.name}
                publicId={tournament.cloudinaryId}
                size={44}
              />
              {tournament.name}
            </span>
            <span className="meta">
              {[
                tournamentResult(tournament),
                tournament.ongoing && 'En curso',
                formatRecord(tournament.record),
                `${formatSigned(tournament.ratingChange)} rating`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </li>
        ))}
      </List>
      {tournaments.best && (
        <FeatureHighlight className="tournament-feature tournament-best">
          <div className="title">Donde más rendiste</div>
          <TournamentImage
            name={tournaments.best.name}
            publicId={tournaments.best.cloudinaryId}
            size={120}
          />
          <div className="main">{tournaments.best.name}</div>
          <div className="meta">
            {formatSigned(tournaments.best.differencePercentagePoints)} pp sobre
            lo esperado
          </div>
        </FeatureHighlight>
      )}
      {tournaments.worst && tournaments.worst.id !== tournaments.best?.id && (
        <FeatureHighlight className="tournament-feature tournament-worst">
          <div className="title">Donde menos rendiste</div>
          <TournamentImage
            name={tournaments.worst.name}
            publicId={tournaments.worst.cloudinaryId}
            size={120}
          />
          <div className="main">{tournaments.worst.name}</div>
          <div className="meta">
            {formatSigned(tournaments.worst.differencePercentagePoints)} pp
            contra lo esperado
          </div>
        </FeatureHighlight>
      )}
      <SlideCaption text={data.narrative.captions.tournaments} />
    </>
  )
}

const RelationBlock = ({ className, title, relation }) => (
  <Highlight className={className}>
    <div className="title">{title}</div>
    <div className="main">{relation.rival.name}</div>
    <div className="meta">
      {formatRecord(relation)} · saldo {formatSigned(relation.balance, 0)} en{' '}
      {formatNumber(relation.matches)} partidos
    </div>
  </Highlight>
)

const HeadToHeadSlide = ({ data }) => {
  const { headToHead } = data.player
  const { tookMostFrom, lostMostTo } = headToHead.ratingTransfer ?? {}
  return (
    <>
      <SlideHeader icon="head-to-head">Mano a mano</SlideHeader>
      {headToHead.hijo && (
        <RelationBlock
          className="h2h-hijo"
          title="Tu hijo"
          relation={headToHead.hijo}
        />
      )}
      {headToHead.papa && (
        <RelationBlock
          className="h2h-papa"
          title="Tu papá"
          relation={headToHead.papa}
        />
      )}
      {headToHead.mostPlayed && (
        <Note>
          Rival más jugado: <strong>{headToHead.mostPlayed.rival.name}</strong>{' '}
          ({formatNumber(headToHead.mostPlayed.matches)} partidos).
        </Note>
      )}
      <SectionLabel>Saldo contra cada rival</SectionLabel>
      <List>
        {headToHead.rivals.map((rival) => (
          <li key={rival.rival.id}>
            <span className="name">{rival.rival.name}</span>
            <span className="meta">
              {formatRecord(rival)} · saldo {formatSigned(rival.balance, 0)} ·{' '}
              {formatSigned(rival.ratingTransfer)} rating
            </span>
          </li>
        ))}
      </List>
      {tookMostFrom && (
        <Note>
          A quien más rating le sacaste:{' '}
          <strong>{tookMostFrom.rival.name}</strong> (
          {formatSigned(tookMostFrom.points)}).
        </Note>
      )}
      {lostMostTo && (
        <Note>
          A quien más rating le dejaste:{' '}
          <strong>{lostMostTo.rival.name}</strong> (
          {formatSigned(lostMostTo.points)}).
        </Note>
      )}
      <SlideCaption text={data.narrative.captions.headToHead} />
    </>
  )
}

const MomentsSlide = ({ data }) => {
  const { upsets, moments } = data.player
  const playerName = data.player.player.name
  const hasMoments = [
    upsets?.biggestUpsetWon,
    upsets?.worstUpsetLost,
    moments?.biggestWin,
    moments?.biggestLoss,
  ].some(Boolean)
  return (
    <>
      <SlideHeader icon="moments">Momentos</SlideHeader>
      <MomentCard
        title="Tu mejor batacazo"
        match={upsets?.biggestUpsetWon}
        playerName={playerName}
      />
      <MomentCard
        title="La que más dolió (eras favorito)"
        match={upsets?.worstUpsetLost}
        playerName={playerName}
      />
      <MomentCard
        title="Tu mayor goleada"
        match={moments?.biggestWin}
        playerName={playerName}
      />
      <MomentCard
        title="Tu peor derrota"
        match={moments?.biggestLoss}
        playerName={playerName}
      />
      {!hasMoments && <Note>No hubo momentos destacados.</Note>}
      <SlideCaption text={data.narrative.captions.moments} />
    </>
  )
}

const EXPECTATION_ROWS = [
  ['favorite', 'Como favorito'],
  ['even', 'Partidos parejos'],
  ['underdog', 'Como no favorito'],
]

const STREAK_ROWS = [
  ['wins', 'Victorias seguidas'],
  ['unbeaten', 'Partidos invicto'],
  ['losses', 'Derrotas seguidas'],
  ['winless', 'Partidos sin ganar'],
]

const FormSlide = ({ data }) => {
  const { performanceVsExpected, streaks, rankings } = data.player
  const year = performanceVsExpected?.all
  const yearRank = rankings?.performanceVsExpected
  return (
    <>
      <SlideHeader icon="form">Forma</SlideHeader>
      {year?.matches > 0 && (
        <FeatureHighlight className="year-performance">
          <div className="title">En todo el año, contra lo esperado</div>
          <BigNumber>
            {formatSigned(year.differencePercentagePoints)}
            <small>pp</small>
          </BigNumber>
          <div className="meta">
            {formatPercentage(year.actualPercentage)} real vs{' '}
            {formatPercentage(year.expectedPercentage)} esperado en{' '}
            {formatNumber(year.matches)} partidos
          </div>
          {yearRank && (
            <div className="meta">
              <Rank $rank={yearRank.rank} data-rank={yearRank.rank}>
                #{yearRank.rank}
              </Rank>{' '}
              de {yearRank.of} en el grupo
            </div>
          )}
        </FeatureHighlight>
      )}
      <SectionLabel>Contra lo esperado</SectionLabel>
      <List>
        {EXPECTATION_ROWS.map(([key, label]) => {
          const row = performanceVsExpected?.[key]
          if (!row?.matches) return null
          return (
            <li key={key}>
              <span className="name">{label}</span>
              <span className="meta">
                {formatNumber(row.matches)} partidos ·{' '}
                {formatPercentage(row.actualPercentage)} vs{' '}
                {formatPercentage(row.expectedPercentage)} esperado (
                {formatSigned(row.differencePercentagePoints)} pp)
              </span>
            </li>
          )
        })}
      </List>
      <SectionLabel>Rachas</SectionLabel>
      <List>
        {STREAK_ROWS.map(([key, label]) => {
          const streak = streaks?.[key]
          if (!streak) return null
          return (
            <li key={key}>
              <span className="name">
                {label}: {formatNumber(streak.length)}
              </span>
              <span className="meta">
                {formatDate(streak.from)} – {formatDate(streak.to)}
              </span>
            </li>
          )
        })}
      </List>
      <SlideCaption text={data.narrative.captions.form} />
    </>
  )
}

const OVERALL_ROWS = [
  ['higher', 'Usando equipos más fuertes'],
  ['equal', 'Usando equipos con misma fuerza'],
  ['lower', 'Usando equipos más débiles'],
]

const OverallSlide = ({ data }) => {
  const { teams } = data.player
  const rows = OVERALL_ROWS.map(([key, label]) => [
    key,
    label,
    teams?.byOverall?.[key],
  ]).filter(([, , row]) => row?.matches)
  const biggestGap = teams?.underdogWins?.biggestGap
  return (
    <>
      <SlideHeader icon="overall">Overall</SlideHeader>
      <SectionLabel>
        Tu récord según el overall (fuerza) de tu equipo
      </SectionLabel>
      {rows.length > 0 ? (
        <List>
          {rows.map(([key, label, row]) => (
            <li key={key} className={`overall-${key}`}>
              <span className="name">{label}</span>
              <span className="meta">
                {formatNumber(row.matches)} partidos · {formatRecord(row)} ·{' '}
                {formatPercentage(row.actualPercentage)} vs{' '}
                {formatPercentage(row.expectedPercentage)} esperado (
                {formatSigned(row.differencePercentagePoints)} pp)
              </span>
            </li>
          ))}
        </List>
      ) : (
        <Note>No hay partidos con el overall de ambos equipos.</Note>
      )}
      {biggestGap && (
        <CenteredHighlight className="overall-biggest-gap">
          <div className="title">Tu victoria con más desventaja de overall</div>
          <Matchup
            large
            matchup={buildMatchup(biggestGap.match, data.player.player.name)}
          />
          <div className="meta">
            {formatNumber(biggestGap.gap)} puntos menos de overall
          </div>
        </CenteredHighlight>
      )}
    </>
  )
}

const TeamsSlide = ({ data }) => {
  const { teams } = data.player
  return (
    <>
      <SlideHeader icon="teams">Equipos</SlideHeader>
      {teams?.mostUsed && (
        <FeatureHighlight className="team-feature team-most-used">
          <div className="title">Tu equipo más usado</div>
          <TeamCrest team={teams.mostUsed.team} size={96} />
          <div className="main">{teams.mostUsed.team.name}</div>
          <div className="meta">
            {formatNumber(teams.mostUsed.matches)} partidos ·{' '}
            {formatRecord(teams.mostUsed)}
          </div>
        </FeatureHighlight>
      )}
      {teams?.best && (
        <FeatureHighlight className="team-feature team-best">
          <div className="title">Tu mejor equipo</div>
          <TeamCrest team={teams.best.team} size={96} />
          <div className="main">{teams.best.team.name}</div>
          <div className="meta">
            {formatPercentage(teams.best.pointsPercentage)} de los puntos en{' '}
            {formatNumber(teams.best.matches)} partidos
          </div>
        </FeatureHighlight>
      )}
      {teams?.list?.length > 0 && (
        <>
          <SectionLabel>Los que más usaste</SectionLabel>
          <List>
            {teams.list.map((row) => (
              <li key={row.team.id}>
                <span className="name">
                  <TeamLabel team={row.team} size={32} />
                </span>
                <span className="meta">
                  {formatNumber(row.matches)} partidos ·{' '}
                  {formatPercentage(row.pointsPercentage)}
                </span>
              </li>
            ))}
          </List>
        </>
      )}
      <SlideCaption text={data.narrative.captions.teams} />
    </>
  )
}

const RANKING_ROWS = [
  ['matches', 'Partidos', (value) => formatNumber(value)],
  [
    'pointsPercentage',
    'Porcentaje de puntos',
    (value) => formatPercentage(value),
  ],
  ['goalsForPerMatch', 'Goles por partido', (value) => formatNumber(value, 2)],
  [
    'goalsAgainstPerMatch',
    'Goles en contra por partido',
    (value) => formatNumber(value, 2),
  ],
  ['ratingChange', 'Variación de rating', (value) => formatSigned(value)],
]

const CuriositiesSlide = ({ data }) => {
  const { curiosities, rankings } = data.player
  const { regular, knockout } = curiosities?.stages ?? {}
  return (
    <>
      <SlideHeader icon="curiosities">Curiosidades</SlideHeader>
      <StatGrid>
        {curiosities?.mostActiveMonth && (
          <StatBox
            label="Tu mes más activo"
            value={curiosities.mostActiveMonth.label}
            hint={`${formatNumber(
              curiosities.mostActiveMonth.matches,
            )} partidos`}
          />
        )}
        {curiosities?.busiestDay && (
          <StatBox
            label="Tu día más cargado"
            value={formatDay(curiosities.busiestDay.date)}
            hint={`${formatNumber(curiosities.busiestDay.matches)} partidos`}
          />
        )}
        {regular?.matches > 0 && (
          <StatBox
            label="Efectividad en fase regular"
            value={formatPercentage(regular.pointsPercentage)}
            hint={`${formatNumber(regular.matches)} partidos`}
          />
        )}
        {knockout?.matches > 0 && (
          <StatBox
            label="Efectividad en eliminación"
            value={formatPercentage(knockout.pointsPercentage)}
            hint={`${formatNumber(knockout.matches)} partidos`}
          />
        )}
      </StatGrid>
      <SectionLabel>Tu lugar en la comunidad APA</SectionLabel>
      <List>
        {RANKING_ROWS.map(([key, label, format]) => {
          const row = rankings?.[key]
          if (!row) return null
          return (
            <li key={key}>
              <span className="name">{label}</span>
              <span className="meta">
                {format(row.value)} ·{' '}
                <Rank $rank={row.rank} data-rank={row.rank}>
                  #{row.rank}
                </Rank>{' '}
                de {row.of}
              </span>
            </li>
          )
        })}
      </List>
      <SlideCaption text={data.narrative.captions.curiosities} />
    </>
  )
}

const ClosingSlide = ({ data }) => {
  const others = data.players.filter(
    (player) => player.id !== data.player.player.id,
  )
  return (
    <>
      <SlideHeader icon="trophy">Tu personaje</SlideHeader>
      <CenteredPortrait>
        <CharacterImage
          key={data.player.archetype.key}
          characterKey={data.player.archetype.key}
          label={data.player.archetype.label}
          size={128}
        />
      </CenteredPortrait>
      <SlideTitle>{data.player.archetype.label}</SlideTitle>
      <Note>{data.player.archetype.reason}</Note>
      <SlideCaption text={data.narrative.captions.archetype} />
      {data.awards.length > 0 && (
        <>
          <SectionLabel>
            {data.awards.length === 1 ? 'Tu premio' : 'Tus premios'}
          </SectionLabel>
          {data.awards.map((award) => {
            const { value, detail, matchup } = describeAward(award)
            return (
              <Highlight key={award.key} className="award">
                <div className="title">
                  {award.label}
                  <AwardIcon awardKey={award.key} size={34} />
                </div>
                <Matchup matchup={matchup} />
                <div className="main">{value}</div>
                {detail && <div className="meta">{detail}</div>}
                {award.caption && <div className="meta">{award.caption}</div>}
              </Highlight>
            )
          })}
        </>
      )}
      {data.narrative.closing && <Caption>{data.narrative.closing}</Caption>}
      {others.length > 0 && (
        <>
          <SectionLabel>Mirá el resumen de</SectionLabel>
          <PlayerLinks>
            {others.map((player) => (
              <Link
                key={player.id}
                to={getYearReviewPath(data.year, player.id)}
              >
                {player.name}
              </Link>
            ))}
          </PlayerLinks>
        </>
      )}
    </>
  )
}

const SLIDES = [
  { key: 'cover', title: 'Portada', Component: CoverSlide, confetti: true },
  { key: 'numbers', title: 'Tus números', Component: NumbersSlide },
  { key: 'rating', title: 'Rating APA', Component: RatingSlide },
  { key: 'tournaments', title: 'Torneos', Component: TournamentsSlide },
  { key: 'headToHead', title: 'Mano a mano', Component: HeadToHeadSlide },
  { key: 'moments', title: 'Momentos', Component: MomentsSlide },
  { key: 'form', title: 'Forma', Component: FormSlide },
  { key: 'overall', title: 'Overall', Component: OverallSlide },
  { key: 'teams', title: 'Equipos', Component: TeamsSlide },
  { key: 'curiosities', title: 'Curiosidades', Component: CuriositiesSlide },
  { key: 'closing', title: 'Cierre', Component: ClosingSlide },
]

/** Diapositivas de la historia de un jugador, en orden (plan, ítem 12). */
export const buildStorySlides = (data) =>
  SLIDES.map(({ key, title, Component, confetti }) => ({
    key,
    title,
    confetti: key === 'closing' ? data.awards.length > 0 : Boolean(confetti),
    content: <Component data={data} />,
  }))
