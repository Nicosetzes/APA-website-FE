import styled from 'styled-components'

export const PeriodShortcutsWrapper = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
`

export const ShortcutRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

export const ShortcutButton = styled.button`
  background: ${({ $active }) => ($active ? 'var(--blue-900)' : '#fff')};
  border: 1px solid var(--blue-900);
  border-radius: 999px;
  color: ${({ $active }) => ($active ? '#fff' : 'var(--blue-900)')};
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.4rem 0.9rem;
  &:hover {
    background: ${({ $active }) =>
      $active ? 'var(--blue-900)' : 'rgba(0, 74, 121, 0.08)'};
  }
  &:focus-visible {
    outline: 2px solid var(--orange-900);
    outline-offset: 2px;
  }
`

export const YearSelect = styled.select`
  background: ${({ $active }) => ($active ? 'var(--blue-900)' : '#fff')};
  border: 1px solid var(--blue-900);
  border-radius: 999px;
  color: ${({ $active }) => ($active ? '#fff' : 'var(--blue-900)')};
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.4rem 0.9rem;
  &:focus-visible {
    outline: 2px solid var(--orange-900);
    outline-offset: 2px;
  }
  option {
    background: #fff;
    color: var(--blue-900);
  }
`
