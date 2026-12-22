import Loader from 'views/components/Loader'
import { getYearReviews } from 'api/yearReviewClient'
import styled from 'styled-components'
import { useAuth } from 'context/AuthContext'
import { Navigate } from 'react-router-dom'
import { YEAR_REVIEW_TEXTS, pickYearReviewEntry } from 'utils/yearReview'
import { useEffect, useState } from 'react'

const StatusMessage = styled.div`
  align-items: center;
  color: var(--blue-900);
  display: flex;
  flex-direction: column;
  font-weight: 600;
  gap: 1rem;
  padding: 3rem 1rem;
  text-align: center;
`

const isAbortError = (error) =>
  error?.name === 'CanceledError' || error?.name === 'AbortError'

// D12: `/year-review` toma el año más nuevo (vistas previas incluidas). Con
// sesión y resumen propio va a la historia del usuario; si no, a la portada.
const YearReviewEntry = () => {
  const { isAuthenticated, isLoading, user } = useAuth()
  const [state, setState] = useState({ status: 'loading', reviews: null })

  useEffect(() => {
    const controller = new AbortController()
    getYearReviews({ signal: controller.signal })
      .then((reviews) => {
        if (!controller.signal.aborted) {
          setState({ status: 'ready', reviews: reviews ?? [] })
        }
      })
      .catch((error) => {
        if (isAbortError(error) || controller.signal.aborted) return
        console.error(error)
        setState({ status: 'error', reviews: null })
      })
    return () => controller.abort()
  }, [])

  // Mientras se valida una sesión guardada todavía no se sabe quién es.
  if (state.status === 'loading' || isLoading) {
    return (
      <StatusMessage role="status">
        <Loader />
        {YEAR_REVIEW_TEXTS.loading}
      </StatusMessage>
    )
  }

  if (state.status === 'error') {
    return (
      <StatusMessage role="alert">{YEAR_REVIEW_TEXTS.listError}</StatusMessage>
    )
  }

  const entry = pickYearReviewEntry({
    reviews: state.reviews,
    userId: isAuthenticated ? user?.id : null,
  })
  if (!entry) {
    return (
      <StatusMessage role="status">{YEAR_REVIEW_TEXTS.empty}</StatusMessage>
    )
  }
  return <Navigate replace to={entry.path} />
}

export default YearReviewEntry
