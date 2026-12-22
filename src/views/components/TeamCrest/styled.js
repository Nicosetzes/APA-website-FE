import styled from 'styled-components'

export const Crest = styled.img`
  flex-shrink: 0;
  height: ${({ $size }) => $size}px;
  object-fit: contain;
  width: ${({ $size }) => $size}px;
`

export const Label = styled.span`
  align-items: center;
  display: inline-flex;
  gap: 0.35rem;
  min-width: 0;
`

export const Versus = styled.span`
  align-items: center;
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;

  .versus-separator {
    font-size: 0.8em;
    opacity: 0.75;
  }
`

export const MatchupGrid = styled.div`
  align-items: start;
  display: grid;
  gap: 0.5rem;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  margin: 0.3rem 0;

  .side {
    align-items: center;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-width: 0;
    text-align: center;
  }

  .team {
    font-size: ${({ $large }) => ($large ? '1.05rem' : '0.85rem')};
    font-weight: 700;
    line-height: 1.2;
  }

  .player {
    font-size: ${({ $large }) => ($large ? '0.95rem' : '0.8rem')};
    opacity: 0.8;
  }

  .score {
    font-size: ${({ $large }) => ($large ? '2.6rem' : '1.6rem')};
    font-weight: 900;
    line-height: 1.1;
    text-align: center;
  }

  .penalties {
    font-size: ${({ $large }) => ($large ? '0.9rem' : '0.75rem')};
    font-weight: 600;
    opacity: 0.85;
  }
`
