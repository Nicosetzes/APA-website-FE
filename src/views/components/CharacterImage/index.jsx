import { useState } from 'react'
import { getYearReviewCharacterImagePaths } from 'utils/yearReview'
import { Photo } from './styled'

/**
 * Imagen del personaje del jugador (`public/images/year-review/characters`).
 * Prueba cada formato en orden y no muestra nada si no hay imagen.
 */
const CharacterImage = ({ characterKey, label, size = 96 }) => {
  const [index, setIndex] = useState(0)
  const sources = getYearReviewCharacterImagePaths(characterKey)
  if (index >= sources.length) return null
  return (
    <Photo
      $size={size}
      alt={label ?? ''}
      className="character-image"
      onError={() => setIndex((current) => current + 1)}
      src={sources[index]}
    />
  )
}

export default CharacterImage
