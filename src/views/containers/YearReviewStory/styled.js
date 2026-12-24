import styled from 'styled-components'

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 0 auto;
  max-width: 520px;
  padding: 1.5rem 1rem 2rem;
  width: 100%;
`

export const Header = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  justify-content: space-between;

  h1 {
    color: var(--blue-900);
    font-size: 1.6rem;
    font-weight: 800;
    margin: 0;
  }

  a {
    color: var(--blue-900);
    font-weight: 600;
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

export const PreviewNote = styled.p`
  color: rgba(0, 0, 0, 0.6);
  font-size: 0.9rem;
  margin: 0;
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

// Contenido de las diapositivas (texto claro sobre el fondo azul del deck).

export const Kicker = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  opacity: 0.8;
  text-transform: uppercase;
`

export const SlideTop = styled.div`
  align-items: center;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 0.5rem;
`

export const SlideIcon = styled.img`
  flex-shrink: 0;
  height: 64px;
  opacity: 0.95;
  width: 64px;
`

export const CenteredPortrait = styled.div`
  display: flex;
  justify-content: center;
  margin: 0.5rem 0 0.75rem;
`

export const SlideTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0.25rem 0 1rem;
`

export const Cover = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  justify-content: center;
  min-height: 100%;
  text-align: center;

  .player-name {
    font-size: 2.6rem;
    font-weight: 900;
    line-height: 1.1;
    margin: 0;
  }

  .headline {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0;
  }

  .intro {
    line-height: 1.45;
    margin: 0;
    opacity: 0.9;
  }

  .cover-logo {
    filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.35));
    height: auto;
    max-width: 140px;
    width: 40%;
  }
`

export const BigNumber = styled.div`
  font-size: 2.4rem;
  font-weight: 900;
  line-height: 1.1;

  small {
    font-size: 1rem;
    font-weight: 600;
    margin-left: 0.4rem;
    opacity: 0.85;
  }
`

export const StatGrid = styled.div`
  display: grid;
  gap: 0.6rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 1rem 0;
`

export const Stat = styled.div`
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 0.6rem 0.75rem;

  .label {
    font-size: 0.8rem;
    opacity: 0.8;
  }

  .value {
    font-size: 1.2rem;
    font-weight: 800;
  }

  .hint {
    font-size: 0.75rem;
    opacity: 0.75;
  }
`

export const SectionLabel = styled.h3`
  font-size: 1rem;
  font-weight: 800;
  margin: 1rem 0 0.5rem;
`

export const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  list-style: none;
  margin: 0;
  padding: 0;

  li {
    align-items: baseline;
    background-color: rgba(255, 255, 255, 0.08);
    border-radius: 8px;
    display: flex;
    gap: 0.5rem;
    justify-content: space-between;
    padding: 0.45rem 0.65rem;
  }

  .name {
    font-weight: 700;
  }

  .tournament-name {
    align-items: center;
    display: inline-flex;
    gap: 0.5rem;
  }

  li[data-medal='gold'] {
    border: 2px solid var(--yellow-900);
    box-shadow: 0 0 10px rgba(216, 167, 17, 0.35);
  }

  li[data-medal='silver'] {
    border: 2px solid #d5dbe3;
    box-shadow: 0 0 10px rgba(213, 219, 227, 0.25);
  }

  .meta {
    font-size: 0.85rem;
    opacity: 0.85;
    text-align: right;
  }
`

export const Highlight = styled.div`
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-radius: 12px;
  margin: 0.6rem 0;
  padding: 0.7rem 0.85rem;

  .title {
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    opacity: 0.85;
    text-transform: uppercase;
    /* El \`.title\` global de index.css subraya: acá no va. */
    text-decoration: none;
  }

  .main {
    font-size: 1.25rem;
    font-weight: 800;
  }

  .main-with-image {
    align-items: center;
    display: flex;
    gap: 0.5rem;
  }

  .meta {
    font-size: 0.85rem;
    opacity: 0.85;
  }
`

export const TitleRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
`

export const Trophies = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

// Puesto en un círculo relleno: dorado, plateado y bronce para el podio.
const RANK_COLORS = {
  1: 'var(--yellow-900)',
  2: '#d5dbe3',
  3: '#cd8a4b',
}

export const Rank = styled.span`
  align-items: center;
  background-color: ${({ $rank }) =>
    RANK_COLORS[$rank] ?? 'rgba(255, 255, 255, 0.22)'};
  border-radius: 999px;
  box-shadow: ${({ $rank }) =>
    RANK_COLORS[$rank] ? '0 0 8px rgba(255, 255, 255, 0.25)' : 'none'};
  color: ${({ $rank }) => (RANK_COLORS[$rank] ? '#1b1b1b' : '#fff')};
  display: inline-flex;
  font-size: 0.85rem;
  font-weight: 800;
  height: 1.9rem;
  justify-content: center;
  line-height: 1;
  min-width: 1.9rem;
  padding: 0 0.4rem;
  vertical-align: middle;
`

export const CenteredHighlight = styled(Highlight)`
  text-align: center;
`

export const FeatureHighlight = styled(Highlight)`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  text-align: center;
`

export const Caption = styled.p`
  border-left: 3px solid var(--yellow-900);
  font-style: italic;
  line-height: 1.45;
  margin: 1rem 0 0;
  padding-left: 0.75rem;
`

export const Note = styled.p`
  font-size: 0.8rem;
  line-height: 1.4;
  margin: 0.75rem 0 0;
  opacity: 0.8;
`

export const PlayerLinks = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;

  a {
    background-color: rgba(255, 255, 255, 0.15);
    border-radius: 999px;
    color: #fff;
    font-weight: 700;
    padding: 0.35rem 0.8rem;
    text-decoration: none;
  }

  a:hover {
    background-color: rgba(255, 255, 255, 0.3);
  }
`
