/* eslint-env jest */
jest.mock('canvas-confetti', () => jest.fn())

import confetti from 'canvas-confetti'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import StoryDeck from '.'

const SLIDES = [
  { key: 'one', title: 'Uno', content: <p>Primera</p>, confetti: true },
  {
    key: 'two',
    title: 'Dos',
    content: (
      <p>
        Segunda <a href="#link">link</a>
      </p>
    ),
  },
  { key: 'three', title: 'Tres', content: <p>Tercera</p>, confetti: true },
]

let container

const $ = (selector) => container.querySelector(selector)

// AnimatePresence desmonta la diapositiva saliente al terminar la animación.
const waitFor = async (condition, attempts = 60) => {
  for (let i = 0; i < attempts && !condition(); i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 25))
    })
  }
}

const currentSlide = () => $('[data-slide]')?.getAttribute('data-slide')

const waitForSlide = async (key) => {
  await waitFor(
    () =>
      container.querySelectorAll('[data-slide]').length === 1 &&
      currentSlide() === key,
  )
  expect(currentSlide()).toBe(key)
}

const click = (element, init = {}) =>
  act(async () => {
    element.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, ...init }),
    )
  })

const press = (key) =>
  act(async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  })

const render = () =>
  act(async () => {
    ReactDOM.render(<StoryDeck slides={SLIDES} label="Historia" />, container)
  })

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
  jest.clearAllMocks()
})

test('arranca en la primera diapositiva con su barra de progreso', async () => {
  await render()
  expect(currentSlide()).toBe('one')
  expect(
    Array.from(container.querySelectorAll('[data-state]')).map((node) =>
      node.getAttribute('data-state'),
    ),
  ).toEqual(['current', 'todo', 'todo'])
  expect($('.counter').textContent).toBe('1 / 3')
  expect($('[aria-label="Anterior"]').disabled).toBe(true)
})

test('avanza y retrocede con los botones', async () => {
  await render()
  await click($('[aria-label="Siguiente"]'))
  await waitForSlide('two')
  expect($('.counter').textContent).toBe('2 / 3')
  await click($('[aria-label="Siguiente"]'))
  await waitForSlide('three')
  expect($('[aria-label="Siguiente"]').disabled).toBe(true)
  await click($('[aria-label="Anterior"]'))
  await waitForSlide('two')
})

test('se mueve con las flechas del teclado y no pasa del final', async () => {
  await render()
  await press('ArrowRight')
  await waitForSlide('two')
  await press('ArrowRight')
  await waitForSlide('three')
  await press('ArrowRight')
  await waitForSlide('three')
  await press('ArrowLeft')
  await waitForSlide('two')
})

test('tocar la mitad derecha avanza y la izquierda retrocede', async () => {
  await render()
  const stage = $('[data-testid="story-stage"]')
  stage.getBoundingClientRect = () => ({ left: 0, width: 400 })
  await click(stage, { clientX: 300 })
  await waitForSlide('two')
  await click(stage, { clientX: 100 })
  await waitForSlide('one')
})

test('tocar un link no cambia de diapositiva', async () => {
  await render()
  await click($('[aria-label="Siguiente"]'))
  await waitForSlide('two')
  const stage = $('[data-testid="story-stage"]')
  stage.getBoundingClientRect = () => ({ left: 0, width: 400 })
  await click($('a'), { clientX: 300 })
  await waitForSlide('two')
})

test('tira confetti al entrar a las diapositivas que lo piden', async () => {
  await render()
  expect(confetti).toHaveBeenCalledTimes(1)
  expect(confetti).toHaveBeenCalledWith(
    expect.objectContaining({ disableForReducedMotion: true }),
  )
  await press('ArrowRight')
  await waitForSlide('two')
  expect(confetti).toHaveBeenCalledTimes(1)
  await press('ArrowRight')
  await waitForSlide('three')
  expect(confetti).toHaveBeenCalledTimes(2)
})
