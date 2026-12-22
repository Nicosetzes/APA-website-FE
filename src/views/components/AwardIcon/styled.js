import styled from 'styled-components'

export const Icon = styled.img`
  display: inline-block;
  flex-shrink: 0;
  height: ${({ $size }) => $size}px;
  margin-left: 0.5rem;
  vertical-align: middle;
  width: ${({ $size }) => $size}px;
`
