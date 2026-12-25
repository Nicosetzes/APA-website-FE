/* eslint-env jest */
jest.mock('api', () => ({ database: 'http://db' }))
jest.mock('../index', () => ({
  MatchBox: () => <div data-testid="match" />,
}))
import { MemoryRouter } from 'react-router-dom'
import ReactDOM from 'react-dom'
import StatsLayout from '.'
import { act } from 'react-dom/test-utils'

const nico = { id: 'p1', name: 'Nico' }
const santi = { id: 'p2', name: 'Santi' }
const racing = { id: 1, name: 'Racing' }
const boca = { id: 2, name: 'Boca' }
const river = { id: 3, name: 'River' }
const match = (id, playerP1, teamP1, playerP2, teamP2) => ({
  _id: id,
  playerP1,
  playerP2,
  teamP1,
  teamP2,
  scoreP1: 1,
  scoreP2: 0,
  outcome: { playerThatWon: playerP1 },
  playedAt: '2025-01-01T00:00:00.000Z',
})
const teamStats = (team) => ({
  team,
  effectiveness: 50,
  wins: 1,
  draws: 0,
  losses: 1,
  winRate: 50,
})
const playerStats = {
  // Nico usa Racing de local y de visitante; el rival también usa Racing.
  matches: [
    match('m1', nico, racing, santi, boca),
    match('m2', santi, racing, nico, racing),
    match('m3', nico, boca, santi, racing),
  ],
  stats: {
    played: 3,
    wins: 2,
    draws: 0,
    losses: 1,
    goalsFor: 2,
    goalsAgainst: 1,
    scoringDifference: 1,
    effectiveness: 66,
    winRate: 66,
    goalsPerMatch: 0.7,
    goalsAgainstPerMatch: 0.3,
    cleanSheets: 2,
    recentForm: ['W', 'L', 'W'],
    currentStreak: { type: 'W', count: 1 },
  },
  teams: [racing, boca, river],
  bestTeam: teamStats(racing),
  worstTeam: teamStats(boca),
}

let container
beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  act(() => {
    ReactDOM.render(
      <MemoryRouter initialEntries={['/tournaments/t1/stats?player=p1']}>
        <StatsLayout playerStats={playerStats} />
      </MemoryRouter>,
      container,
    )
  })
})
afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
})

const chip = (name) =>
  [...container.querySelectorAll('button')].find(
    (button) => button.textContent === name,
  )
const click = (element) =>
  act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
const matchCount = () =>
  container.querySelectorAll('[data-testid="match"]').length

test('elegir un equipo deja solo los partidos que el jugador jugó con él', () => {
  expect(matchCount()).toBe(3)
  click(chip('Racing'))
  expect(chip('Racing').getAttribute('aria-pressed')).toBe('true')
  expect(container.textContent).toContain('Partidos con Racing')
  expect(matchCount()).toBe(2)
  click(chip('Boca'))
  expect(chip('Racing').getAttribute('aria-pressed')).toBe('false')
  expect(matchCount()).toBe(1)
})

test('volver a tocar el equipo quita el filtro', () => {
  click(chip('Racing'))
  click(chip('Racing'))
  expect(chip('Racing').getAttribute('aria-pressed')).toBe('false')
  expect(matchCount()).toBe(3)
})

test('un equipo sin partidos muestra el aviso y el resto no cambia', () => {
  click(chip('River'))
  expect(container.textContent).toContain(
    'Sin partidos jugados con este equipo',
  )
  expect(container.textContent).toContain('Partidos jugados')
  expect(container.textContent).toContain('Mejor y peor equipo')
})
