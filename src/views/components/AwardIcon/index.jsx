import { useState } from 'react'
import { getYearReviewAwardIconPath } from 'utils/yearReview'
import { Icon } from './styled'

/** Ilustración temática al final del título de un premio. */
const AwardIcon = ({ awardKey, size = 40 }) => {
  const [failed, setFailed] = useState(false)
  if (!awardKey || failed) return null
  return (
    <Icon
      $size={size}
      alt=""
      aria-hidden="true"
      className="award-icon"
      onError={() => setFailed(true)}
      src={getYearReviewAwardIconPath(awardKey)}
    />
  )
}

export default AwardIcon
