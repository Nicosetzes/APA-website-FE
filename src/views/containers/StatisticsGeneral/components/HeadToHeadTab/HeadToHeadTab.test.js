/* eslint-env jest */
jest.mock('api/axiosConfig', () => ({
  apiClient: { get: jest.fn() },
  getApiErrorMessage: (_error, fallback) => fallback,
}))
jest.mock('views/components', () => ({ Loader: () => <div>Cargando</div> }))

import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import { MemoryRouter } from 'react-router-dom'
import { apiClient } from 'api/axiosConfig'
import HeadToHeadTab from '.'

const summary = {
  players: [
    { id: '1', name: 'Nico' },
    { id: '2', name: 'Santi' },
  ],
  pairs: [
    {
      playerA: { id: '1', name: 'Nico' },
      playerB: { id: '2', name: 'Santi' },
      matches: 4,
      playerAWins: 2,
      draws: 1,
      playerBWins: 1,
      playerAGoals: 8,
      playerBGoals: 6,
      playerAGoalDifference: 2,
      playerBGoalDifference: -2,
      bestWin: {
        playerA: {
          score: '3-0',
          winnerTeam: { id: 1, name: 'Racing' },
          loserTeam: { id: 2, name: 'Boca' },
        },
        playerB: null,
      },
    },
  ],
}

const detail = {
  players: {
    playerA: { id: '1', name: 'Nico' },
    playerB: { id: '2', name: 'Santi' },
  },
  record: {
    matches: 4,
    playerAWins: 2,
    draws: 1,
    playerBWins: 1,
    playerAGoals: 8,
    playerBGoals: 6,
    shootouts: { total: 0, playerAWon: 0, playerBWon: 0 },
  },
  streak: { result: 'win', player: 'Nico', count: 2 },
  bestWin: {
    playerA: { score: '3-0', winnerTeam: 'Racing' },
    playerB: null,
  },
  firstMatchOn: '2020-01-01',
  lastMatchOn: '2025-01-01',
  ratingComparison: {
    playerA: {
      matches: 2,
      actualPercentage: 75,
      expectedPercentage: 60,
      differencePercentagePoints: 15,
    },
    playerB: {
      matches: 2,
      actualPercentage: 25,
      expectedPercentage: 40,
      differencePercentagePoints: -15,
    },
  },
  lastMatches: [],
}

let container

const flush = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)))

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  apiClient.get.mockImplementation((url) => {
    if (url === '/statistics/head-to-head')
      return Promise.resolve({ data: summary })
    if (url === '/tournaments') return Promise.resolve({ data: [] })
    if (url === '/statistics/head-to-head/1/2')
      return Promise.resolve({ data: detail })
    return Promise.reject(new Error(`unexpected ${url}`))
  })
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
  apiClient.get.mockReset()
})

test('opens a rivalry card and renders its detailed record', async () => {
  await act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={['/statistics?tab=head-to-head']}>
        <HeadToHeadTab />
      </MemoryRouter>,
      container,
    )
  })
  await flush()

  expect(container.textContent).toContain('4partidos')
  expect(container.textContent).toContain('8 GF · DIF +2')
  expect(container.textContent).toContain('Mayor victoria de Nico')

  const pair = [...container.querySelectorAll('button')].find((button) =>
    button.textContent.includes('Nico'),
  )
  act(() => {
    pair.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await flush()

  expect(apiClient.get).toHaveBeenCalledWith(
    '/statistics/head-to-head/1/2',
    expect.objectContaining({
      params: expect.objectContaining({ limit: 10 }),
    }),
  )
  expect(container.textContent).toContain('2victorias')
  expect(container.textContent).toContain('Nico: 2 victorias')
  expect(container.textContent).toContain('01-01-2020 / 01-01-2025')
  expect(container.textContent).toContain('Mayor victoria de Nico')
  const expectedSection = container.querySelector(
    '[aria-labelledby="head-to-head-expected-title"]',
  )
  expect(expectedSection).not.toBeNull()
  expect(
    expectedSection.querySelector(
      '[aria-label="Esperado contra real de Nico"]',
    ),
  ).not.toBeNull()
  expect(expectedSection.textContent).toContain('2 de 4')
  expect(expectedSection.textContent).toContain('75,0 %')
  expect(expectedSection.textContent).toContain('60,0 %')
  expect(expectedSection.textContent).toContain('+15,0 pp')
  expect(expectedSection.textContent).toContain('-15,0 pp')
  const allHistory = [...container.querySelectorAll('button')].find(
    (button) => button.textContent === 'Todo el historial',
  )
  expect(allHistory.getAttribute('aria-pressed')).toBe('true')
  const yearSelect = container.querySelector('select[aria-label="Año"]')
  act(() => {
    yearSelect.value = '2024'
    yearSelect.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await flush()
  expect(apiClient.get).toHaveBeenLastCalledWith(
    '/statistics/head-to-head/1/2',
    expect.objectContaining({
      params: expect.objectContaining({
        dateFrom: '2024-01-01',
        dateTo: '2024-12-31',
      }),
    }),
  )
})

test('keeps the rivalry detail usable when rating data is absent', async () => {
  apiClient.get.mockImplementation((url) => {
    if (url === '/statistics/head-to-head')
      return Promise.resolve({ data: summary })
    if (url === '/tournaments') return Promise.resolve({ data: [] })
    if (url === '/statistics/head-to-head/1/2') {
      return Promise.resolve({
        data: { ...detail, ratingComparison: undefined },
      })
    }
    return Promise.reject(new Error(`unexpected ${url}`))
  })

  await act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={['/statistics?tab=head-to-head']}>
        <HeadToHeadTab />
      </MemoryRouter>,
      container,
    )
  })
  await flush()

  const pair = [...container.querySelectorAll('button')].find((button) =>
    button.textContent.includes('Nico'),
  )
  act(() => {
    pair.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await flush()

  expect(container.textContent).toContain('2victorias')
  expect(
    container.querySelector('[aria-labelledby="head-to-head-expected-title"]'),
  ).toBeNull()
})
test('filters rivalry cards by the selected player', async () => {
  const pairFor = (playerA, playerB) => ({
    ...summary.pairs[0],
    playerA,
    playerB,
  })
  const nico = { id: '1', name: 'Nico' }
  const santi = { id: '2', name: 'Santi' }
  const juan = { id: '3', name: 'Juan' }
  apiClient.get.mockImplementation((url) => {
    if (url === '/statistics/head-to-head')
      return Promise.resolve({
        data: {
          players: [nico, santi, juan],
          pairs: [
            pairFor(nico, santi),
            pairFor(nico, juan),
            pairFor(santi, juan),
          ],
        },
      })
    if (url === '/tournaments') return Promise.resolve({ data: [] })
    return Promise.reject(new Error(`unexpected ${url}`))
  })
  await act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={['/statistics?tab=head-to-head']}>
        <HeadToHeadTab />
      </MemoryRouter>,
      container,
    )
  })
  await flush()
  const cards = () =>
    [...container.querySelectorAll('button')].filter((button) =>
      button.getAttribute('aria-label')?.startsWith('Ver historial entre'),
    )
  expect(cards()).toHaveLength(3)
  const playerSelect = [...container.querySelectorAll('select')].find(
    (select) => select.parentElement.textContent.includes('Jugador'),
  )
  expect([...playerSelect.options].map((option) => option.textContent)).toEqual(
    ['Todos', 'Juan', 'Nico', 'Santi'],
  )
  act(() => {
    playerSelect.value = '3'
    playerSelect.dispatchEvent(new Event('change', { bubbles: true }))
  })
  expect(cards().map((card) => card.getAttribute('aria-label'))).toEqual([
    'Ver historial entre Nico y Juan',
    'Ver historial entre Santi y Juan',
  ])
})
