/* eslint-env jest */
jest.mock('canvas-confetti', () => jest.fn())
jest.mock('api/yearReviewClient', () => ({ getPlayerYearReview: jest.fn() }))
jest.mock('views/components/Loader', () => () => null)

import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import confetti from 'canvas-confetti'
import { getPlayerYearReview } from 'api/yearReviewClient'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import {
  LEO,
  LUCHO,
  buildPlayerReview,
  buildPlayerYear,
} from 'utils/testing/yearReviewFixtures'
import { buildStorySlides } from './slides'
import YearReviewStory from '.'

let container

const $ = (selector) => container.querySelector(selector)
const $$ = (selector) => Array.from(container.querySelectorAll(selector))

const waitFor = async (condition, attempts = 60) => {
  for (let i = 0; i < attempts && !condition(); i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 25))
    })
  }
}

const currentSlide = () => $('[data-slide]')?.getAttribute('data-slide')

const waitForSlide = async (key) => {
  await waitFor(() => $$('[data-slide]').length === 1 && currentSlide() === key)
  expect(currentSlide()).toBe(key)
}

const click = (element) =>
  act(async () => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })

const press = (key) =>
  act(async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  })

const renderStory = (path = '/year-review/2026/p-nico') =>
  act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path="/year-review/:year/:playerId"
            element={<YearReviewStory />}
          />
        </Routes>
      </MemoryRouter>,
      container,
    )
  })

const renderSlide = (data, key) =>
  act(async () => {
    const slide = buildStorySlides(data).find((item) => item.key === key)
    ReactDOM.render(<MemoryRouter>{slide.content}</MemoryRouter>, container)
  })

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  jest.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
  jest.restoreAllMocks()
  getPlayerYearReview.mockReset()
  confetti.mockClear()
})

test('pide el resumen del jugador y muestra la portada', async () => {
  getPlayerYearReview.mockResolvedValue(buildPlayerReview())
  await renderStory()

  expect(getPlayerYearReview).toHaveBeenCalledWith('2026', 'p-nico', {
    signal: expect.anything(),
  })
  expect($('h1').textContent).toBe('Resumen APA 2026')
  expect(currentSlide()).toBe('cover')
  const cover = $('[data-slide="cover"]').textContent
  expect(cover).toContain('Nico')
  expect(cover).toContain('Nico, el dueño del trono')
  // El personaje es la sorpresa del final: la portada lleva el logo de APA.
  expect(cover).not.toContain('Magnus Carlsen')
  expect($('[data-slide="cover"] img.character-image')).toBeNull()
  expect($('[data-slide="cover"] img.cover-logo').getAttribute('src')).toBe(
    '/images/sitioapalogo-transparent.png',
  )
  expect(container.textContent).not.toContain('Vista previa')
  expect(confetti).toHaveBeenCalledWith(
    expect.objectContaining({ disableForReducedMotion: true }),
  )
})

test('una vista previa muestra el aviso', async () => {
  getPlayerYearReview.mockResolvedValue(buildPlayerReview({ isPreview: true }))
  await renderStory()
  expect(container.textContent).toContain('Vista previa')
})

test('navega con los botones y las flechas, con el texto de cada diapositiva', async () => {
  getPlayerYearReview.mockResolvedValue(buildPlayerReview())
  await renderStory()

  expect($$('[data-state]')).toHaveLength(11)
  await click($('[aria-label="Siguiente"]'))
  await waitForSlide('numbers')
  expect($('[data-slide="numbers"]').textContent).toContain(
    'Caption de números',
  )
  expect($('[data-slide="numbers"]').textContent).toContain('Contra 2025')
  await press('ArrowRight')
  await waitForSlide('rating')
  expect($('[data-slide="rating"]').textContent).toContain('Caption de rating')
  await press('ArrowLeft')
  await waitForSlide('numbers')
})

test('sin resumen del jugador muestra el mensaje y el link a los premios', async () => {
  getPlayerYearReview.mockRejectedValue({
    response: {
      status: 404,
      data: { error: { code: 'YEAR_REVIEW_PLAYER_NOT_FOUND' } },
    },
  })
  await renderStory()
  expect(container.textContent).toContain(
    'Este jugador no tiene resumen de 2026.',
  )
  expect($('a').getAttribute('href')).toBe('/year-review/2026')
})

test('un año sin resumen o inválido muestra el mensaje', async () => {
  getPlayerYearReview.mockRejectedValue({
    response: {
      status: 404,
      data: { error: { code: 'YEAR_REVIEW_NOT_FOUND' } },
    },
  })
  await renderStory('/year-review/2030/p-nico')
  expect(container.textContent).toContain(
    'Todavía no hay resumen anual de 2030.',
  )

  ReactDOM.unmountComponentAtNode(container)
  getPlayerYearReview.mockClear()
  await renderStory('/year-review/abc/p-nico')
  expect(getPlayerYearReview).not.toHaveBeenCalled()
  expect(container.textContent).toContain(
    'Todavía no hay resumen anual de abc.',
  )
})

test('un error del servidor muestra un mensaje en castellano', async () => {
  getPlayerYearReview.mockRejectedValue(new Error('boom'))
  await renderStory()
  expect($('[role="alert"]').textContent).toBe(
    'No se pudo cargar el resumen anual. Probá de nuevo más tarde.',
  )
})

describe('diapositivas', () => {
  test('salen en el orden del plan', () => {
    expect(buildStorySlides(buildPlayerReview()).map(({ key }) => key)).toEqual(
      [
        'cover',
        'numbers',
        'rating',
        'tournaments',
        'headToHead',
        'moments',
        'form',
        'overall',
        'teams',
        'curiosities',
        'closing',
      ],
    )
  })

  test('el mano a mano muestra hijo y papá, sin explicar la regla', async () => {
    await renderSlide(buildPlayerReview(), 'headToHead')
    expect($('.h2h-hijo').textContent).toContain('Tu hijo')
    expect($('.h2h-hijo').textContent).toContain(LUCHO.name)
    expect($('.h2h-papa').textContent).toContain('Tu papá')
    expect($('.h2h-papa').textContent).toContain(LEO.name)
    expect($('.h2h-rule')).toBeNull()
    expect(container.textContent).not.toContain('Tu hijo es el rival')
    expect(container.textContent).toContain('Caption del mano a mano')
    expect(container.textContent.toLowerCase()).not.toMatch(
      /cliente|n[eé]mesis/,
    )
  })

  test('sin hijo ni papá no muestra esos bloques', async () => {
    const player = buildPlayerYear()
    const data = buildPlayerReview({
      config: { minMatches: 50, headToHeadMinMatches: 12 },
      player: {
        ...player,
        headToHead: { ...player.headToHead, hijo: null, papa: null },
      },
    })
    await renderSlide(data, 'headToHead')
    expect($('.h2h-hijo')).toBeNull()
    expect($('.h2h-papa')).toBeNull()
    expect($('.h2h-rule')).toBeNull()
  })
  test('forma, overall, curiosidades y escudos', async () => {
    const data = buildPlayerReview()
    await renderSlide(data, 'form')
    expect(container.textContent).toContain('Como no favorito')
    expect(container.textContent).not.toContain('Como punto')
    const year = $('.year-performance')
    expect(year.textContent).toContain('En todo el año, contra lo esperado')
    expect(year.textContent).toContain('-0,5')
    expect(year.textContent).toContain('65,9% real vs 66,3% esperado en 186')
    expect(year.querySelector('[data-rank="3"]').textContent).toBe('#3')
    expect(year.textContent).toContain('de 5 en el grupo')
    await renderSlide(data, 'overall')
    expect(container.textContent).toContain(
      'Tu récord según el overall (fuerza) de tu equipo',
    )
    expect($('.overall-higher').textContent).toContain(
      'Usando equipos más fuertes',
    )
    expect($('.overall-lower').textContent).toContain(
      'Usando equipos más débiles',
    )
    expect($('.overall-higher').textContent).toContain('70G 10E 20P')
    expect($('.overall-higher').textContent).toContain('75,0% vs 71,2%')
    expect($('.overall-equal')).toBeNull()
    expect($('.overall-lower').textContent).toContain('25G 5E 30P')
    expect($('.overall-biggest-gap').textContent).toContain('Hungary')
    expect($('.overall-biggest-gap').textContent).toContain('France')
    expect($('.overall-biggest-gap').textContent).toContain('12 puntos menos')
    expect($('.overall-biggest-gap .matchup .score').textContent).toBe('8-7')
    expect(
      $$('.overall-biggest-gap img.team-crest').map((img) => img.src),
    ).toEqual(expect.arrayContaining([expect.stringContaining('/logos/769')]))
    await renderSlide(data, 'teams')
    expect(container.textContent).not.toContain('menor overall que el rival')
    expect($('img.team-crest').src).toContain('/logos/777')
    await renderSlide(data, 'moments')
    expect($$('img.team-crest').length).toBeGreaterThan(0)
    await renderSlide(data, 'curiosities')
    expect(container.textContent).toContain('Efectividad en eliminación')
    expect(container.textContent).not.toContain('Mata-mata')
    expect(container.textContent).not.toContain('percentil')
    expect(container.textContent).toContain('Efectividad en fase regular')
    expect(container.textContent).toContain('Efectividad en eliminación')
    expect(container.textContent).toContain('Tu lugar en la comunidad APA')
    expect(container.textContent).toContain('186 · #2 de 5')
    expect($('[data-rank="1"]').textContent).toBe('#1')
    expect($('[data-rank="2"]').textContent).toBe('#2')
    expect($('[data-rank="3"]').textContent).toBe('#3')
  })
  test('las diapositivas de solo texto llevan su ilustración, y el archivo existe', async () => {
    const data = buildPlayerReview()
    const withIcon = [
      'numbers',
      'rating',
      'headToHead',
      'moments',
      'form',
      'overall',
      'teams',
      'curiosities',
      'closing',
    ]
    for (const key of withIcon) {
      await renderSlide(data, key)
      const src = $('img.slide-icon').getAttribute('src')
      expect(src).toMatch(/^\/images\/year-review\/[a-z-]+\.svg$/)
      const file = require('path').join(process.cwd(), 'public', src)
      expect(require('fs').existsSync(file)).toBe(true)
    }
  })
  test('torneos: imágenes de títulos y bordes de campeón y finalista', async () => {
    const data = buildPlayerReview()
    await renderSlide(data, 'tournaments')
    expect($$('.title-trophies img.tournament-image')).toHaveLength(1)
    const medals = $$('li[data-medal]').map((li) => li.dataset.medal)
    expect(medals).toEqual(['gold'])
    expect($$('li .tournament-image').length).toBeGreaterThan(0)
    expect($$('.tournament-feature .tournament-image').length).toBe(2)
  })

  test('sin año anterior lo dice en los números', async () => {
    await renderSlide(
      buildPlayerReview({
        player: buildPlayerYear({ previousYear: null, comparison: null }),
      }),
      'numbers',
    )
    expect(container.textContent).toContain('En 2025 no jugaste partidos.')
  })

  test('el cierre muestra el arquetipo, los premios y los links', async () => {
    const data = buildPlayerReview()
    expect(buildStorySlides(data).find(({ key }) => key === 'closing')).toEqual(
      expect.objectContaining({ confetti: true }),
    )
    await renderSlide(data, 'closing')
    expect(container.textContent).toContain('Magnus Carlsen')
    // La imagen del personaje prueba png, jpg y webp, y desaparece si no hay.
    const portrait = $('img.character-image')
    expect(portrait.getAttribute('src')).toBe(
      '/images/year-review/characters/king.png',
    )
    await act(async () => {
      portrait.dispatchEvent(new Event('error'))
    })
    expect($('img.character-image').getAttribute('src')).toBe(
      '/images/year-review/characters/king.jpg',
    )
    await act(async () => {
      $('img.character-image').dispatchEvent(new Event('error'))
    })
    await act(async () => {
      $('img.character-image').dispatchEvent(new Event('error'))
    })
    expect($('img.character-image')).toBeNull()
    expect(container.textContent).toContain('Caption del arquetipo')
    expect($('.award').textContent).toContain('Gallartie del Año')
    expect($('.award').textContent).toContain('Nico empató 23 veces.')
    expect($$('a').map((a) => a.getAttribute('href'))).toEqual([
      '/year-review/2026/p-leo',
      '/year-review/2026/p-lucho',
    ])
    expect(container.textContent).not.toContain('Ver los Premios APA')
  })

  test('sin premios el cierre no tira confetti', () => {
    const slides = buildStorySlides(buildPlayerReview({ awards: [] }))
    expect(slides.find(({ key }) => key === 'closing').confetti).toBe(false)
  })

  test('todas las diapositivas muestran su texto', async () => {
    const data = buildPlayerReview()
    const expected = {
      tournaments: 'Caption de torneos',
      moments: 'Caption de momentos',
      form: 'Caption de forma',
      teams: 'Caption de equipos',
      curiosities: 'Caption de curiosidades',
    }
    for (const [key, caption] of Object.entries(expected)) {
      await renderSlide(data, key)
      expect(container.textContent).toContain(caption)
    }
  })
})
