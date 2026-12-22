import styled from 'styled-components'
import { Image } from 'cloudinary-react'

export const Thumb = styled(Image)`
  flex-shrink: 0;
  height: ${({ $size }) => $size}px;
  max-width: ${({ $size }) => $size * 1.4}px;
  object-fit: contain;
`
