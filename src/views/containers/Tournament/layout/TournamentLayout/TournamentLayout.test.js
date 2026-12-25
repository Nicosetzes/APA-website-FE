/* eslint-env jest */
jest.mock('api', () => ({ cloudName: 'cloud' }))
jest.mock('api/axiosConfig', () => ({
  apiClient: { get: jest.fn() },
  getApiErrorMessage: (error, fallback) => fallback,
}))
jest.mock('cloudinary-react', () => ({ Image: () => null }))
jest.mock('utils/notifications', () => ({ toast: { apiError: jest.fn() } }))
jest.mock('views/components', () => ({ PageLoader: () => null }))
jest.mock('context/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: false, user: null, validation: null }),
}))
import { MemoryRouter, Route, Routes, useOutletContext } from 'react-router-dom'
import ReactDOM from 'react-dom'
import TournamentLayout from '.'
import { act } from 'react-dom/test-utils'
import { apiClient } from 'api/axiosConfig'

const tournament = {
  format: 'league',
  legacy: false,
  name: 'Superliga 12',
  ongoing: false,
}
const recap = { headline: 'Titular', summary: 'Corto', recap: 'Texto' }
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
const Child = () => {
  const { tournamentRecap } = useOutletContext()
  return (
    <div>{tournamentRecap ? 'child-con-cronica' : 'child-sin-cronica'}</div>
  )
}
const mockApi = (tournamentData, recapResult) =>
  apiClient.get.mockImplementation((url) => {
    if (url === '/tournaments/t1')
      return Promise.resolve({ data: tournamentData })
    if (url === '/tournaments/t1/recap') return recapResult()
    return Promise.reject(new Error(`unexpected ${url}`))
  })
const render = async () => {
  await act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={['/tournaments/t1']}>
        <Routes>
          <Route path="/tournaments/:tournament" element={<TournamentLayout />}>
            <Route index element={<Child />} />
          </Route>
        </Routes>
      </MemoryRouter>,
      container,
    )
  })
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
}
const tabLabels = () =>
  [...container.querySelectorAll('button')].map((button) => button.textContent)
const recapRequested = () =>
  apiClient.get.mock.calls.some(([url]) => url === '/tournaments/t1/recap')

test('torneo finalizado con crónica: muestra la tab y la comparte con las vistas', async () => {
  mockApi(tournament, () => Promise.resolve({ data: { data: recap } }))
  await render()
  expect(tabLabels()).toContain('Crónica')
  expect(tabLabels().indexOf('Crónica')).toBe(1)
  expect(container.textContent).toContain('child-con-cronica')
})
test('sin crónica (404) no hay tab', async () => {
  mockApi(tournament, () => Promise.reject({ response: { status: 404 } }))
  await render()
  expect(tabLabels()).not.toContain('Crónica')
  expect(container.textContent).toContain('child-sin-cronica')
  expect(consoleError).not.toHaveBeenCalled()
})
test('torneo en curso: no pide la crónica ni muestra la tab', async () => {
  mockApi({ ...tournament, ongoing: true }, () =>
    Promise.resolve({ data: { data: recap } }),
  )
  await render()
  expect(recapRequested()).toBe(false)
  expect(tabLabels()).not.toContain('Crónica')
})
