/* eslint-env jest */
jest.mock('api/yearReviewClient', () => ({ getYearReviews: jest.fn() }))
jest.mock('context/AuthContext', () => ({ useAuth: jest.fn() }))
jest.mock('views/components/Loader', () => () => null)

import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import { getYearReviews } from 'api/yearReviewClient'
import { useAuth } from 'context/AuthContext'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { buildReviewList } from 'utils/testing/yearReviewFixtures'
import YearReviewEntry from '.'

let container

const Location = () => {
  const { pathname } = useLocation()
  return <div data-testid="location">{pathname}</div>
}

const render = () =>
  act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={['/year-review']}>
        <Routes>
          <Route path="/year-review" element={<YearReviewEntry />} />
          <Route path="/year-review/:year" element={<Location />} />
          <Route path="/year-review/:year/:playerId" element={<Location />} />
        </Routes>
      </MemoryRouter>,
      container,
    )
  })

const location = () =>
  container.querySelector('[data-testid="location"]')?.textContent

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  jest.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
  jest.restoreAllMocks()
  getYearReviews.mockReset()
})

test('con sesión y resumen propio va a la historia del usuario', async () => {
  useAuth.mockReturnValue({ isAuthenticated: true, user: { id: 'p-nico' } })
  getYearReviews.mockResolvedValue(buildReviewList())
  await render()
  expect(location()).toBe('/year-review/2026/p-nico')
})

test('sin sesión va a la portada del año más nuevo', async () => {
  useAuth.mockReturnValue({ isAuthenticated: false, user: null })
  getYearReviews.mockResolvedValue(buildReviewList())
  await render()
  expect(location()).toBe('/year-review/2026')
})

test('con sesión pero sin resumen ese año va a la portada', async () => {
  useAuth.mockReturnValue({ isAuthenticated: true, user: { id: 'p-lucho' } })
  getYearReviews.mockResolvedValue(buildReviewList())
  await render()
  expect(location()).toBe('/year-review/2026')
})

test('incluye las vistas previas al elegir el año', async () => {
  useAuth.mockReturnValue({ isAuthenticated: true, user: { id: 'p-nico' } })
  getYearReviews.mockResolvedValue([
    { year: 2027, isPreview: true, players: [{ id: 'p-nico', name: 'Nico' }] },
    ...buildReviewList(),
  ])
  await render()
  expect(location()).toBe('/year-review/2027/p-nico')
})

test('espera a que se valide la sesión antes de redirigir', async () => {
  useAuth.mockReturnValue({ isAuthenticated: false, isLoading: true })
  getYearReviews.mockResolvedValue(buildReviewList())
  await render()
  expect(location()).toBeUndefined()
  expect(container.querySelector('[role="status"]')).not.toBeNull()
})

test('sin resúmenes muestra el estado vacío', async () => {
  useAuth.mockReturnValue({ isAuthenticated: false, user: null })
  getYearReviews.mockResolvedValue([])
  await render()
  expect(container.textContent).toBe('Todavía no hay resúmenes anuales')
})

test('un error muestra un mensaje en castellano', async () => {
  useAuth.mockReturnValue({ isAuthenticated: false, user: null })
  getYearReviews.mockRejectedValue(new Error('boom'))
  await render()
  expect(container.querySelector('[role="alert"]').textContent).toBe(
    'No se pudieron cargar los resúmenes anuales.',
  )
})
