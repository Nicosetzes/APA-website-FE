import styled from 'styled-components'

export const StyledYearReviewBanner = styled.div`
  background: linear-gradient(90deg, #002d4a, var(--blue-900) 60%, #0b6aa6);
  display: flex;
  justify-content: center;
  padding: 0.85rem 1rem;

  a {
    align-items: center;
    color: #fff;
    display: flex;
    font-size: 1.05rem;
    font-weight: 700;
    gap: 0.5rem;
    text-align: center;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }

  svg {
    color: var(--yellow-900);
    flex-shrink: 0;
  }
`
