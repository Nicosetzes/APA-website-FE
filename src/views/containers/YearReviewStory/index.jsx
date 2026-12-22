import Loader from 'views/components/Loader'
import StoryDeck from 'views/components/StoryDeck'
import { buildStorySlides } from './slides'
import { getPlayerYearReview } from 'api/yearReviewClient'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Container,
  Header,
  PreviewBadge,
  PreviewNote,
  StatusMessage,
} from './styled'
import { Link, useParams } from 'react-router-dom'
import { YEAR_REVIEW_TEXTS, getYearReviewPath } from 'utils/yearReview'
import { useEffect, useMemo, useState } from 'react'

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

const LOADING = { status: 'loading', data: null, code: null }

// D12: `/year-review/:year/:playerId`, la historia de un jugador. Pública.
const YearReviewStory = () => {
  const { year, playerId } = useParams()
  const reducedMotion = useReducedMotion()
  const [state, setState] = useState(LOADING)

  useEffect(() => {
    if (!YEAR_PATTERN.test(year)) {
      setState({ status: 'notFound', data: null, code: null })
      return undefined
    }
    const controller = new AbortController()
    setState(LOADING)
    getPlayerYearReview(year, playerId, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: 'ready', data, code: null })
        }
      })
      .catch((error) => {
        if (isAbortError(error) || controller.signal.aborted) return
        if (error?.response?.status === 404) {
          setState({
            status: 'notFound',
            data: null,
            code: error.response.data?.error?.code ?? null,
          })
          return
        }
        console.error(error)
        setState({ status: 'error', data: null, code: null })
      })
    return () => controller.abort()
  }, [year, playerId])

  const slides = useMemo(
    () => (state.data ? buildStorySlides(state.data) : []),
    [state.data],
  )

  let content
  if (state.status === 'loading') {
    content = (
      <StatusMessage role="status">
        <Loader />
        {YEAR_REVIEW_TEXTS.loading}
      </StatusMessage>
    )
  } else if (state.status === 'notFound') {
    const playerMissing = state.code === 'YEAR_REVIEW_PLAYER_NOT_FOUND'
    content = (
      <StatusMessage role="status">
        {playerMissing
          ? YEAR_REVIEW_TEXTS.playerNotFound(year)
          : YEAR_REVIEW_TEXTS.yearNotFound(year)}
        <Link to={playerMissing ? getYearReviewPath(year) : '/year-review'}>
          {playerMissing
            ? `Ver los ${YEAR_REVIEW_TEXTS.awardsTitle(year)}`
            : 'Ver los resúmenes anuales'}
        </Link>
      </StatusMessage>
    )
  } else if (state.status === 'error') {
    content = (
      <StatusMessage role="alert">{YEAR_REVIEW_TEXTS.loadError}</StatusMessage>
    )
  } else {
    const { data } = state
    content = (
      <>
        <Header>
          <h1>{YEAR_REVIEW_TEXTS.storyTitle(data.year)}</h1>
          {data.isPreview && (
            <PreviewBadge>{YEAR_REVIEW_TEXTS.preview}</PreviewBadge>
          )}
          <Link to={getYearReviewPath(data.year)}>
            {YEAR_REVIEW_TEXTS.awardsTitle(data.year)}
          </Link>
        </Header>
        {data.isPreview && (
          <PreviewNote>{YEAR_REVIEW_TEXTS.previewNote}</PreviewNote>
        )}
        <StoryDeck
          key={`${data.year}-${data.player.player.id}`}
          slides={slides}
          label={`${YEAR_REVIEW_TEXTS.storyTitle(data.year)} de ${
            data.player.player.name
          }`}
        />
      </>
    )
  }

  return (
    <motion.div {...(reducedMotion ? REDUCED_PAGE_MOTION : PAGE_MOTION)}>
      <Container>{content}</Container>
    </motion.div>
  )
}

export default YearReviewStory
