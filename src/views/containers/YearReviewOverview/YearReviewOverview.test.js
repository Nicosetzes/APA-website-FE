/* eslint-env jest */
jest.mock('canvas-confetti', () => jest.fn())
jest.mock('api/yearReviewClient', () => ({ getYearReview: jest.fn() }))
jest.mock('context/AuthContext', () => ({ useAuth: jest.fn() }))
jest.mock('views/components/Loader', () => () => null)

import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import confetti from 'canvas-confetti'
import { getYearReview } from 'api/yearReviewClient'
import { useAuth } from 'context/AuthContext'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { buildYearReview } from 'utils/testing/yearReviewFixtures'
import YearReviewOverview from '.'

let container

const $ = (selector) => container.querySelector(selector)
const $$ = (selector) => Array.from(container.querySelectorAll(selector))

const loggedOut = { isAuthenticated: false, user: null }

const render = (path = '/year-review/2026') =>
  act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/year-review/:year" element={<YearReviewOverview />} />
        </Routes>
      </MemoryRouter>,
      container,
    )
  })

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  useAuth.mockReturnValue(loggedOut)
  jest.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
  jest.restoreAllMocks()
  getYearReview.mockReset()
  confetti.mockClear()
})

test('muestra los premios con su texto, en orden, y tira confetti', async () => {
  getYearReview.mockResolvedValue(buildYearReview())
  await render()

  expect(getYearReview).toHaveBeenCalledWith('2026', {
    signal: expect.anything(),
  })
  expect($('h1').textContent).toBe('Premios APA 2026')
  expect(container.textContent).toContain('Un año de locos')
  expect($$('[data-award]').map((node) => node.dataset.award)).toEqual([
    'playerOfTheYear',
    'mostImprovedPlayer',
    'upsetOfTheYear',
    'mostDraws',
  ])
  expect($('[data-award="mostImprovedPlayer"]').textContent).toContain(
    '+55,0 de rating contra 2025',
  )
  // Cada premio lleva su ilustración al final del título.
  for (const node of $$('[data-award]')) {
    const icon = node.querySelector('.label img.award-icon')
    expect(icon.getAttribute('src')).toBe(
      `/images/year-review/awards/${node.dataset.award}.svg`,
    )
  }
  const player = $('[data-award="playerOfTheYear"]').textContent
  expect(player).toContain('Jugador del Año')
  expect(player).toContain('Leo')
  expect(player).toContain('2 títulos')
  expect(player).toContain('Leo se llevó todo.')
  expect($('[data-award="upsetOfTheYear"]').textContent).toContain(
    'Lucho vs Leo',
  )
  expect(confetti).toHaveBeenCalledWith(
    expect.objectContaining({ disableForReducedMotion: true }),
  )
  expect(container.textContent).not.toContain('Vista previa')
  // Las tarjetas de los jugadores no adelantan el personaje.
  expect(container.textContent).not.toContain('Magnus Carlsen')
  expect(container.textContent).not.toContain('El Virrey Bianchi')
})

test('la grilla linkea a cada historia y sin sesión no resalta ninguna', async () => {
  getYearReview.mockResolvedValue(buildYearReview())
  await render()

  const links = $$('a').map((a) => a.getAttribute('href'))
  expect(links).toEqual(['/year-review/2026/p-leo', '/year-review/2026/p-nico'])
  expect($('[data-own]')).toBeNull()
  expect(container.textContent).not.toContain('Ver mi resumen')
})

test('con sesión resalta la tarjeta propia', async () => {
  useAuth.mockReturnValue({ isAuthenticated: true, user: { id: 'p-nico' } })
  getYearReview.mockResolvedValue(buildYearReview())
  await render()

  const own = $$('[data-own="true"]')
  expect(own).toHaveLength(1)
  expect(own[0].textContent).toContain('Nico')
  expect(own[0].textContent).toContain('Ver mi resumen')
})

test('una vista previa muestra el aviso', async () => {
  getYearReview.mockResolvedValue(buildYearReview({ isPreview: true }))
  await render()
  expect(container.textContent).toContain('Vista previa')
})

test('sin resumen del año muestra el mensaje', async () => {
  getYearReview.mockRejectedValue({ response: { status: 404 } })
  await render('/year-review/2030')
  expect(container.textContent).toContain(
    'Todavía no hay resumen anual de 2030.',
  )
})

test('un error del servidor muestra un mensaje en castellano', async () => {
  getYearReview.mockRejectedValue(new Error('boom'))
  await render()
  expect($('[role="alert"]').textContent).toBe(
    'No se pudo cargar el resumen anual. Probá de nuevo más tarde.',
  )
})

test('muestra los mejores partidos y las mayores sorpresas, con su intro', async () => {
  getYearReview.mockResolvedValue(buildYearReview())
  await render()

  const matches = $('.top-matches')
  expect(matches.textContent).toContain('Los mejores partidos del año')
  expect(matches.textContent).toContain('Los partidos que más se sufrieron.')
  const rows = Array.from(matches.querySelectorAll('li'))
  expect(rows.map((row) => row.dataset.rank)).toEqual(['1', '2'])
  expect(rows[0].textContent).toContain('Portugal')
  expect(rows[0].textContent).toContain('5-4')
  expect(rows[0].textContent).toContain('Supercopa APA 2026 · Final')
  expect(rows[0].querySelectorAll('img.team-crest')).toHaveLength(2)
  // El empate por penales muestra la tanda.
  expect(rows[1].textContent).toContain('(5-4 pen.)')
  // En los mejores partidos no se muestran chances.
  expect(matches.textContent).not.toContain('chances')

  const surprises = $('.top-surprises')
  expect(surprises.textContent).toContain('Las mayores sorpresas del año')
  expect(surprises.textContent).toContain('Los resultados que nadie vio venir.')
  expect(surprises.textContent).toContain(
    'Lucho tenía 2,0% de chances de ganar',
  )
  expect(surprises.textContent).toContain('Copa del Mundo 2026 · Fase regular')
})

test('sin listas no muestra esas secciones', async () => {
  getYearReview.mockResolvedValue(
    buildYearReview({ topMatches: [], topSurprises: [] }),
  )
  await render()
  expect($('.top-matches')).toBeNull()
  expect($('.top-surprises')).toBeNull()
})
