import AwardIcon from 'views/components/AwardIcon'
import Loader from 'views/components/Loader'
import { Matchup } from 'views/components/TeamCrest'
import { fireConfetti } from 'views/components/StoryDeck'
import { getYearReview } from 'api/yearReviewClient'
import { useAuth } from 'context/AuthContext'
import {
  AWARD_ORDER,
  YEAR_REVIEW_TEXTS,
  buildListMatchup,
  describeAward,
  describeListMatch,
  describeMatchChances,
  formatNumber,
  formatPercentage,
  getYearReviewPath,
} from 'utils/yearReview'
import {
  AwardCard,
  AwardsGrid,
  Community,
  Container,
  Header,
  MatchItem,
  MatchList,
  PlayerCard,
  PlayersGrid,
  PreviewBadge,
  SectionIntro,
  SectionTitle,
  StatusMessage,
} from './styled'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { formatDate } from 'utils/dates'

const PAGE_MOTION = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.3, ease: 'easeOut' },
}

const REDUCED_PAGE_MOTION = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.15 },
}

const YEAR_PATTERN = /^\d{4}$/

const isAbortError = (error) =>
  error?.name === 'CanceledError' || error?.name === 'AbortError'

const LOADING = { status: 'loading', data: null }

const Award = ({ award }) => {
  const { winners, value, detail, matchup } = describeAward(award)
  return (
    <AwardCard data-award={award.key}>
      <div className="label">
        {award.label}
        <AwardIcon awardKey={award.key} />
      </div>
      <div className="winners">{winners}</div>
      <Matchup matchup={matchup} />
      <div className="value">{value}</div>
      {detail && <div className="detail">{detail}</div>}
      {award.caption && <p className="caption">{award.caption}</p>}
    </AwardCard>
  )
}

const CommunityList = ({ title, intro, entries, className, showChances }) =>
  entries?.length ? (
    <section className={className}>
      <SectionTitle>{title}</SectionTitle>
      {intro && <SectionIntro>{intro}</SectionIntro>}
      <MatchList>
        {entries.map((entry) => {
          const chances = showChances
            ? describeMatchChances(entry.detail?.match)
            : null
          return (
            <MatchItem
              key={entry.detail?.match?.matchId ?? entry.rank}
              $rank={entry.rank}
              data-rank={entry.rank}
            >
              <span className="rank">{entry.rank}</span>
              <div className="body">
                <Matchup matchup={buildListMatchup(entry)} />
                {chances && (
                  <div className="chances">
                    {entry.players?.[0]?.name} tenía {chances}
                  </div>
                )}
                <div className="meta">
                  {describeListMatch(entry, formatDate)}
                </div>
              </div>
            </MatchItem>
          )
        })}
      </MatchList>
    </section>
  ) : null

const CommunityStats = ({ community }) => (
  <Community>
    <div>
      <div className="label">Partidos</div>
      <div className="value">{formatNumber(community.matches)}</div>
    </div>
    <div>
      <div className="label">Goles</div>
      <div className="value">{formatNumber(community.goals)}</div>
    </div>
    <div>
      <div className="label">Torneos</div>
      <div className="value">{formatNumber(community.tournaments)}</div>
    </div>
    <div>
      <div className="label">Jugadores activos</div>
      <div className="value">{formatNumber(community.activePlayers)}</div>
    </div>
    {community.mostActiveMonth && (
      <div>
        <div className="label">Mes más activo</div>
        <div className="value">{community.mostActiveMonth.label}</div>
      </div>
    )}
  </Community>
)

// D12: `/year-review/:year`, "Premios APA <año>" y la grilla de resúmenes. No
// redirige: con sesión también se puede ver.
const YearReviewOverview = () => {
  const { year } = useParams()
  const { isAuthenticated, user } = useAuth()
  const reducedMotion = useReducedMotion()
  const [state, setState] = useState(LOADING)

  useEffect(() => {
    if (!YEAR_PATTERN.test(year)) {
      setState({ status: 'notFound', data: null })
      return undefined
    }
    const controller = new AbortController()
    setState(LOADING)
    getYearReview(year, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'ready', data })
      })
      .catch((error) => {
        if (isAbortError(error) || controller.signal.aborted) return
        if (error?.response?.status === 404) {
          setState({ status: 'notFound', data: null })
          return
        }
        console.error(error)
        setState({ status: 'error', data: null })
      })
    return () => controller.abort()
  }, [year])

  const hasAwards =
    state.data && AWARD_ORDER.some((key) => state.data.awards?.[key])
  useEffect(() => {
    if (hasAwards) fireConfetti()
  }, [hasAwards])

  const ownId = isAuthenticated ? user?.id : null

  let content
  if (state.status === 'loading') {
    content = (
      <StatusMessage role="status">
        <Loader />
        {YEAR_REVIEW_TEXTS.loading}
      </StatusMessage>
    )
  } else if (state.status === 'notFound') {
    content = (
      <StatusMessage role="status">
        {YEAR_REVIEW_TEXTS.yearNotFound(year)}
        <Link to="/year-review">Ver los resúmenes anuales</Link>
      </StatusMessage>
    )
  } else if (state.status === 'error') {
    content = (
      <StatusMessage role="alert">{YEAR_REVIEW_TEXTS.loadError}</StatusMessage>
    )
  } else {
    const { data } = state
    const awards = AWARD_ORDER.map((key) => data.awards?.[key]).filter(Boolean)
    content = (
      <>
        <Header>
          <div className="title-row">
            <h1>{YEAR_REVIEW_TEXTS.awardsTitle(data.year)}</h1>
            {data.isPreview && (
              <PreviewBadge>{YEAR_REVIEW_TEXTS.preview}</PreviewBadge>
            )}
          </div>
          {data.isPreview && (
            <p className="intro">{YEAR_REVIEW_TEXTS.previewNote}</p>
          )}
          {data.awardsNarrative?.headline && (
            <p className="headline">{data.awardsNarrative.headline}</p>
          )}
          {data.awardsNarrative?.intro && (
            <p className="intro">{data.awardsNarrative.intro}</p>
          )}
        </Header>
        {data.community && <CommunityStats community={data.community} />}
        {awards.length > 0 && (
          <>
            <SectionTitle>Premios</SectionTitle>
            <AwardsGrid>
              {awards.map((award) => (
                <Award key={award.key} award={award} />
              ))}
            </AwardsGrid>
          </>
        )}
        <CommunityList
          className="top-matches"
          title={YEAR_REVIEW_TEXTS.topMatchesTitle}
          intro={data.awardsNarrative?.topMatchesIntro}
          entries={data.topMatches}
        />
        <CommunityList
          className="top-surprises"
          title={YEAR_REVIEW_TEXTS.topSurprisesTitle}
          intro={data.awardsNarrative?.topSurprisesIntro}
          entries={data.topSurprises}
          showChances
        />
        <SectionTitle>
          {YEAR_REVIEW_TEXTS.storyTitle(data.year)} de cada jugador
        </SectionTitle>
        <PlayersGrid>
          {data.players.map((entry) => {
            const own = entry.player.id === ownId
            return (
              <PlayerCard
                key={entry.player.id}
                $own={own}
                data-own={own ? 'true' : undefined}
              >
                <Link to={getYearReviewPath(data.year, entry.player.id)}>
                  <span className="name">{entry.player.name}</span>
                  {entry.headline && (
                    <span className="headline">{entry.headline}</span>
                  )}
                  <span className="meta">
                    {formatNumber(entry.matches)} partidos ·{' '}
                    {formatPercentage(entry.pointsPercentage)} de los puntos
                  </span>
                  {own && (
                    <span className="own">{YEAR_REVIEW_TEXTS.ownSummary}</span>
                  )}
                </Link>
              </PlayerCard>
            )
          })}
        </PlayersGrid>
      </>
    )
  }

  return (
    <motion.div {...(reducedMotion ? REDUCED_PAGE_MOTION : PAGE_MOTION)}>
      <Container>{content}</Container>
    </motion.div>
  )
}

export default YearReviewOverview
