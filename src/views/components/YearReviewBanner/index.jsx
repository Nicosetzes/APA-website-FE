import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import { Link } from 'react-router-dom'
import { StyledYearReviewBanner } from './styled'
import { getYearReviews } from 'api/yearReviewClient'
import { useAuth } from 'context/AuthContext'
import {
  YEAR_REVIEW_TEXTS,
  getArgentinaYearMonth,
  getYearReviewBannerLink,
  shouldShowYearReviewBanner,
} from 'utils/yearReview'
import { useEffect, useState } from 'react'

// D12: anuncio del resumen del año anterior en el home, solo en enero (hora
// argentina) y nunca para una vista previa. Ante un error no muestra nada.
const YearReviewBanner = () => {
  const { isAuthenticated, user } = useAuth()
  const [reviews, setReviews] = useState(null)

  useEffect(() => {
    // Fuera de enero no hace falta pedir nada.
    if (getArgentinaYearMonth(new Date()).month !== 1) return undefined
    const controller = new AbortController()
    getYearReviews({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setReviews(data ?? [])
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const review = reviews
    ? shouldShowYearReviewBanner(reviews, new Date())
    : null
  if (!review) return null

  const link = getYearReviewBannerLink(
    review,
    isAuthenticated ? user?.id : null,
  )
  return (
    <StyledYearReviewBanner>
      <Link to={link.path}>
        <AutoAwesomeIcon fontSize="small" />
        {link.own
          ? YEAR_REVIEW_TEXTS.bannerOwn(review.year)
          : YEAR_REVIEW_TEXTS.bannerAll(review.year)}
      </Link>
    </StyledYearReviewBanner>
  )
}

export default YearReviewBanner
