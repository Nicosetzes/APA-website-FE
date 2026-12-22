import { cloudName } from 'api'
import { Thumb } from './styled'

/** Imagen (trofeo) de un torneo; no muestra nada si no tiene `cloudinaryId`. */
const TournamentImage = ({ publicId, name, size = 28 }) =>
  publicId ? (
    <Thumb
      $size={size}
      alt={name ? `Trofeo de ${name}` : ''}
      className="tournament-image"
      cloudName={cloudName}
      crop="fit"
      height={size * 2}
      publicId={publicId}
      title={name}
    />
  ) : null

export default TournamentImage
