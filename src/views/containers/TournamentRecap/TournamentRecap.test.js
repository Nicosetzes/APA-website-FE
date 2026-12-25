/* eslint-env jest */
jest.mock('framer-motion', () => ({
  motion: { div: ({ children }) => <div>{children}</div> },
}))
jest.mock('views/components', () => ({ PageLoader: () => <div>loading</div> }))
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import ReactDOM from 'react-dom'
import TournamentRecap from '.'
import { act } from 'react-dom/test-utils'

const recap = {
  headline: 'Nico levanta su quinta Superliga',
  summary: 'Resumen corto',
  recap:
    '## Así se jugó\n\nNico ganó **la final**.\n\n<script>alert(1)</script>',
}
let container
beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
})
afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
})
const render = (context) =>
  act(() => {
    ReactDOM.render(
      <MemoryRouter initialEntries={['/tournaments/t1/cronica']}>
        <Routes>
          <Route element={<Outlet context={context} />}>
            <Route
              path="/tournaments/:tournament/cronica"
              element={<TournamentRecap />}
            />
          </Route>
        </Routes>
      </MemoryRouter>,
      container,
    )
  })

test('muestra la crónica completa con markdown y sin HTML crudo', () => {
  render({ tournamentRecap: recap, recapError: null, recapLoading: false })
  const section = container.querySelector('section[aria-label]')
  expect(section.querySelector('h2').textContent).toBe('Crónica del torneo')
  expect(section.textContent).toContain('Nico levanta su quinta Superliga')
  expect(section.querySelectorAll('h2')[1].textContent).toBe('Así se jugó')
  expect(section.querySelector('strong').textContent).toBe('la final')
  expect(section.textContent).not.toContain('**')
  expect(section.querySelector('script')).toBeNull()
})
test('mientras carga muestra el loader', () => {
  render({ tournamentRecap: null, recapError: null, recapLoading: true })
  expect(container.textContent).toBe('loading')
})
test('sin crónica avisa que todavía no hay', () => {
  render({ tournamentRecap: null, recapError: null, recapLoading: false })
  expect(container.textContent).toContain('todavía no tiene crónica')
})
test('con error muestra el aviso', () => {
  render({
    tournamentRecap: null,
    recapError: 'No se pudo cargar la crónica del torneo',
    recapLoading: false,
  })
  expect(container.textContent).toContain('No se pudo cargar la crónica')
})
