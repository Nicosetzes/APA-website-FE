import styled from 'styled-components'

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 0 auto;
  max-width: 960px;
  padding: 1.5rem 1rem 2rem;
  width: 100%;
`

export const Header = styled.div`
  color: var(--blue-900);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;

  .title-row {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
  }

  h1 {
    font-size: 2rem;
    font-weight: 800;
    margin: 0;
  }

  .headline {
    font-size: 1.15rem;
    font-weight: 700;
    margin: 0;
  }

  .intro {
    color: rgba(0, 0, 0, 0.75);
    line-height: 1.45;
    margin: 0;
  }
`

export const PreviewBadge = styled.span`
  background-color: var(--orange-900);
  border-radius: 999px;
  color: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 0.2rem 0.6rem;
  text-transform: uppercase;
`

export const Community = styled.div`
  display: grid;
  gap: 0.6rem;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));

  div {
    background-color: rgba(0, 74, 121, 0.08);
    border-radius: 10px;
    color: var(--blue-900);
    padding: 0.6rem 0.8rem;
  }

  .label {
    font-size: 0.8rem;
    opacity: 0.8;
  }

  .value {
    font-size: 1.3rem;
    font-weight: 800;
  }
`

export const SectionTitle = styled.h2`
  color: var(--blue-900);
  font-size: 1.4rem;
  font-weight: 800;
  margin: 0.75rem 0 0;
`

export const AwardsGrid = styled.div`
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`

export const AwardCard = styled.article`
  background: linear-gradient(160deg, #002d4a 0%, var(--blue-900) 70%);
  border-radius: 14px;
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem;

  .label {
    color: var(--yellow-900);
    font-size: 0.85rem;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .winners {
    font-size: 1.4rem;
    font-weight: 900;
  }

  .value {
    font-weight: 700;
  }

  .detail {
    font-size: 0.85rem;
    opacity: 0.85;
  }

  .caption {
    font-style: italic;
    line-height: 1.4;
    margin: 0.35rem 0 0;
  }
`

export const PlayersGrid = styled.div`
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
`

export const PlayerCard = styled.div`
  a {
    background-color: #fff;
    border: 2px solid
      ${({ $own }) => ($own ? 'var(--yellow-900)' : 'rgba(0, 74, 121, 0.2)')};
    border-radius: 12px;
    box-shadow: ${({ $own }) =>
      $own ? '0 4px 14px rgba(216, 167, 17, 0.35)' : 'none'};
    color: var(--blue-900);
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    height: 100%;
    padding: 0.85rem;
    text-decoration: none;
  }

  a:hover {
    border-color: var(--blue-900);
  }

  .name {
    font-size: 1.2rem;
    font-weight: 800;
  }

  .archetype {
    font-weight: 700;
  }

  .headline {
    color: rgba(0, 0, 0, 0.75);
    font-size: 0.9rem;
  }

  .meta {
    font-size: 0.85rem;
    opacity: 0.8;
  }

  .own {
    color: var(--orange-900);
    font-weight: 800;
  }
`

export const StatusMessage = styled.div`
  align-items: center;
  color: var(--blue-900);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 3rem 1rem;
  text-align: center;

  a {
    color: var(--blue-900);
    font-weight: 600;
  }
`

// Listas de la comunidad: mejores partidos y mayores sorpresas del año.
export const SectionIntro = styled.p`
  color: rgba(0, 0, 0, 0.75);
  line-height: 1.45;
  margin: 0;
`

export const MatchList = styled.ol`
  display: grid;
  gap: 0.7rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  list-style: none;
  margin: 0;
  padding: 0;

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`

const RANK_COLORS = {
  1: 'var(--yellow-900)',
  2: '#d5dbe3',
  3: '#cd8a4b',
}

export const MatchItem = styled.li`
  align-items: center;
  background: linear-gradient(160deg, #002d4a 0%, var(--blue-900) 70%);
  border: 2px solid ${({ $rank }) => RANK_COLORS[$rank] ?? 'transparent'};
  border-radius: 14px;
  color: #fff;
  display: grid;
  gap: 0.75rem;
  grid-template-columns: auto minmax(0, 1fr);
  padding: 0.75rem 0.9rem;

  .rank {
    align-items: center;
    background-color: ${({ $rank }) =>
      RANK_COLORS[$rank] ?? 'rgba(255, 255, 255, 0.22)'};
    border-radius: 999px;
    color: ${({ $rank }) => (RANK_COLORS[$rank] ? '#1b1b1b' : '#fff')};
    display: inline-flex;
    font-size: 0.95rem;
    font-weight: 800;
    height: 2.2rem;
    justify-content: center;
    width: 2.2rem;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-width: 0;
  }

  .meta {
    font-size: 0.8rem;
    opacity: 0.85;
    text-align: center;
  }

  .chances {
    color: var(--yellow-900);
    font-size: 0.85rem;
    font-weight: 700;
    text-align: center;
  }
`
