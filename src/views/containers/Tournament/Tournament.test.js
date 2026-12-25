/* eslint-env jest */
jest.mock('api', () => ({
  api: 'http://api',
  cloudName: 'cloud',
  database: 'http://db',
}))
jest.mock('api/axiosConfig', () => ({
  apiClient: { get: jest.fn(), put: jest.fn() },
  getApiErrorMessage: (error, fallback) => fallback,
}))
jest.mock('cloudinary-react', () => ({ Image: () => null }))
jest.mock('utils/notifications', () => ({
  confirmDialog: jest.fn(),
  toast: { success: jest.fn(), apiError: jest.fn() },
}))
jest.mock('views/components', () => ({
  PageLoader: () => null,
  PrimaryLink: () => null,
}))
import { Outlet, Route, MemoryRouter, Routes } from 'react-router-dom'
import ReactDOM from 'react-dom'
import Tournament from '.'
import { act } from 'react-dom/test-utils'
import { apiClient } from 'api/axiosConfig'

const recapDocument = {
  tournamentId: 't1',
  tournament: 'Superliga 12',
  headline: 'Nico levanta su quinta Superliga',
  summary: 'Resumen corto',
  recap:
    '## Así se jugó\n\nNico ganó **la final**.\n\n<script>alert(1)</script>',
  language: 'es-AR',
  revision: 1,
  image: null,
  createdAt: '2026-10-12T10:00:00.000Z',
  updatedAt: '2026-10-12T10:00:00.000Z',
}

const requestedUrls = () => apiClient.get.mock.calls.map(([url]) => url)

let container
let consoleError

beforeEach(() => {
  consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
  container = document.createElement('div')
  document.body.appendChild(container)
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
  consoleError.mockRestore()
  jest.resetAllMocks()
})

const mockApi = () => {
  apiClient.get.mockImplementation((url) => {
    if (url === '/tournaments/t1/summary') {
      return Promise.resolve({
        data: { matches: { totalPlayed: 0, recent: [] }, participants: [] },
      })
    }
    return Promise.reject(new Error(`unexpected ${url}`))
  })
}
const renderTournament = (tournamentData, recapContext = {}) =>
  act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={['/tournaments/t1']}>
        <Routes>
          <Route
            element={
              <Outlet
                context={{
                  canMutate: false,
                  refreshTournament: jest.fn(),
                  tournamentData,
                  tournamentRecap: null,
                  recapError: null,
                  ...recapContext,
                }}
              />
            }
          >
            <Route path="/tournaments/:tournament" element={<Tournament />} />
          </Route>
        </Routes>
      </MemoryRouter>,
      container,
    )
  })
const finishedTournament = {
  format: 'league_playin_playoff',
  legacy: false,
  name: 'Superliga 12',
  ongoing: false,
  teams: [],
}
test('con crónica, el resumen muestra un adelanto y el enlace a la tab', async () => {
  mockApi()
  await renderTournament(finishedTournament, { tournamentRecap: recapDocument })
  expect(requestedUrls()).not.toContain('/tournaments/t1/recap')
  const section = container.querySelector('section[aria-label]')
  expect(section.querySelector('h2').textContent).toBe('Crónica del torneo')
  expect(section.textContent).toContain('Nico levanta su quinta Superliga')
  expect(section.textContent).toContain('Resumen corto')
  expect(section.textContent).not.toContain('Así se jugó')
  const link = section.querySelector('a')
  expect(link.getAttribute('href')).toBe('/tournaments/t1/cronica')
  expect(link.textContent).toContain('Leer la crónica completa')
})
test('sin crónica no hay tarjeta ni error', async () => {
  mockApi()
  await renderTournament(finishedTournament)
  expect(container.textContent).not.toContain('Crónica del torneo')
  expect(container.textContent).not.toContain('No se pudo cargar la crónica')
})
test('un error al cargar la crónica se avisa sin romper la vista', async () => {
  mockApi()
  await renderTournament(finishedTournament, {
    recapError: 'No se pudo cargar la crónica del torneo',
  })
  expect(container.textContent).toContain('No se pudo cargar la crónica')
  expect(container.textContent).toContain('Información del Torneo')
})
test('un torneo en curso no muestra la crónica', async () => {
  mockApi()
  await renderTournament(
    { ...finishedTournament, ongoing: true },
    { tournamentRecap: recapDocument },
  )
  expect(container.textContent).not.toContain('Crónica del torneo')
})
