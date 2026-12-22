import styled from 'styled-components'

export const Photo = styled.img`
  background-color: rgba(255, 255, 255, 0.12);
  border: 3px solid var(--yellow-900);
  border-radius: 50%;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
  flex-shrink: 0;
  height: ${({ $size }) => $size}px;
  object-fit: cover;
  width: ${({ $size }) => $size}px;
`
