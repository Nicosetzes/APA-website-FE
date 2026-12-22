/* eslint-env jest */
jest.mock('api/yearReviewClient', () => ({ getYearReviews: jest.fn() }))
jest.mock('context/AuthContext', () => ({ useAuth: jest.fn() }))

import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import { getYearReviews } from 'api/yearReviewClient'
import { useAuth } from 'context/AuthContext'
import { MemoryRouter } from 'react-router-dom'
import { buildReviewList } from 'utils/testing/yearReviewFixtures'
import YearReviewBanner from '.'

let container

const JANUARY = new Date('2027-01-10T15:00:00Z')

const render = () =>
  act(async () => {
    ReactDOM.render(
      <MemoryRouter>
        <YearReviewBanner />
      </MemoryRouter>,
      container,
    )
  })

const link = () => container.querySelector('a')

beforeEach(() => {
  jest.useFakeTimers('modern')
  jest.setSystemTime(JANUARY)
  container = document.createElement('div')
  document.body.appendChild(container)
  useAuth.mockReturnValue({ isAuthenticated: false, user: null })
  getYearReviews.mockResolvedValue(buildReviewList())
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
  jest.useRealTimers()
  getYearReviews.mockReset()
})

test('sin sesión anuncia los premios del año anterior', async () => {
  await render()
  expect(link().textContent).toBe(
    'Llegaron los Premios APA 2026: mirá quién se llevó todo.',
  )
  expect(link().getAttribute('href')).toBe('/year-review/2026')
})

test('con sesión y resumen propio lleva a la historia del usuario', async () => {
  useAuth.mockReturnValue({ isAuthenticated: true, user: { id: 'p-nico' } })
  await render()
  expect(link().textContent).toBe(
    '¡Ya está tu Resumen APA 2026! Mirá cómo te fue.',
  )
  expect(link().getAttribute('href')).toBe('/year-review/2026/p-nico')
})

test('con sesión sin resumen propio lleva a la portada', async () => {
  useAuth.mockReturnValue({ isAuthenticated: true, user: { id: 'p-otro' } })
  await render()
  expect(link().getAttribute('href')).toBe('/year-review/2026')
})

test('fuera de enero no muestra nada ni pide la lista', async () => {
  jest.setSystemTime(new Date('2027-02-10T15:00:00Z'))
  await render()
  expect(container.innerHTML).toBe('')
  expect(getYearReviews).not.toHaveBeenCalled()
})

test('no anuncia una vista previa', async () => {
  getYearReviews.mockResolvedValue([
    { year: 2026, isPreview: true, players: [] },
    { year: 2025, isPreview: false, players: [] },
  ])
  await render()
  expect(container.innerHTML).toBe('')
})

test('ante un error no muestra nada', async () => {
  getYearReviews.mockRejectedValue(new Error('boom'))
  await render()
  expect(container.innerHTML).toBe('')
})
