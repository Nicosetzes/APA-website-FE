/* eslint-env jest */
jest.mock('api/editsClient', () => ({
  createEditTag: jest.fn(),
  deleteEdit: jest.fn(),
  deleteEditTag: jest.fn(),
  deleteEdits: jest.fn(),
  getEditTags: jest.fn(),
  getEdits: jest.fn(),
  updateEditsTags: jest.fn(),
}))
jest.mock('utils/notifications', () => ({
  confirmDialog: jest.fn(),
  toast: { success: jest.fn(), apiError: jest.fn(), error: jest.fn() },
}))
jest.mock('views/components', () => ({
  Loader: () => <div data-testid="loader" />,
}))

import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import { MemoryRouter, useLocation } from 'react-router-dom'
import {
  deleteEdits,
  getEditTags,
  getEdits,
  updateEditsTags,
} from 'api/editsClient'
import { confirmDialog } from 'utils/notifications'
import Edits from '.'

const GOLES = { _id: 'aaaaaaaaaaaaaaaaaaaaaaaa', name: 'Goles', editCount: 1 }
const REPETIDOS = {
  _id: 'bbbbbbbbbbbbbbbbbbbbbbbb',
  name: 'Repetidos',
  editCount: 0,
}

const makeEdit = (id, tags = []) => ({
  _id: id,
  url: `https://res.cloudinary.com/demo/image/upload/v1/${id}.png`,
  createdAt: '2025-01-01T12:00:00.000Z',
  user: { name: `Usuario ${id}` },
  tags,
})

const PAGES = {
  1: [makeEdit('e1', [GOLES]), makeEdit('e2')],
  2: [makeEdit('e3')],
}

let container
let location

const LocationProbe = () => {
  location = useLocation()
  return null
}

const flush = async () => {
  await act(async () => {})
  await act(async () => {})
}

const render = async (initialEntry = '/edits') => {
  await act(async () => {
    ReactDOM.render(
      <MemoryRouter initialEntries={[initialEntry]}>
        <Edits />
        <LocationProbe />
      </MemoryRouter>,
      container,
    )
  })
  await flush()
}

const click = async (element) => {
  await act(async () => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await flush()
}

const buttonByText = (text) =>
  [...document.querySelectorAll('button')].find(
    (button) => button.textContent.trim() === text,
  )

const checkboxFor = (editId) =>
  container.querySelector(
    `input[aria-label="Seleccionar edit de Usuario ${editId}"]`,
  )

beforeEach(() => {
  window.scrollTo = jest.fn()
  container = document.createElement('div')
  document.body.appendChild(container)
  getEdits.mockImplementation(async ({ page }) => ({
    edits: PAGES[page] || [],
    pagination: {
      currentPage: page,
      totalPages: 2,
      totalEdits: 3,
      editsPerPage: 50,
    },
  }))
  getEditTags.mockResolvedValue({
    tags: [GOLES, REPETIDOS],
    untaggedCount: 2,
  })
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container)
  container.remove()
  jest.clearAllMocks()
})

test('carga 50 edits por página y muestra el filtro de tags', async () => {
  await render()

  expect(getEdits).toHaveBeenCalledWith(
    expect.objectContaining({ page: 1, limit: 50, tags: [], untagged: false }),
  )
  expect(container.textContent).toContain('Goles (1)')
  expect(container.textContent).toContain('Repetidos (0)')
  expect(container.textContent).toContain('Sin tags (2)')
})

test('filtrar por un tag vuelve a pedir los edits con ese tag', async () => {
  await render('/edits?page=2')

  await click(buttonByText('Goles (1)'))

  expect(new URLSearchParams(location.search).getAll('tags')).toEqual([
    GOLES._id,
  ])
  expect(getEdits).toHaveBeenLastCalledWith(
    expect.objectContaining({ page: 1, tags: [GOLES._id] }),
  )
})

test('la selección se conserva entre páginas y se borra en bloque', async () => {
  confirmDialog.mockResolvedValue(true)
  deleteEdits.mockResolvedValue({
    deletedIds: ['e1', 'e3'],
    notFoundIds: [],
  })
  await render()

  await click(checkboxFor('e1'))

  const nextPage = container.querySelector('button[aria-label="Go to page 2"]')
  await click(nextPage)
  expect(location.search).toBe('?page=2')

  await click(checkboxFor('e3'))
  expect(container.textContent).toContain('2 seleccionados')
  expect(container.textContent).toContain('(1 en esta página)')

  await click(buttonByText('Eliminar'))

  expect(confirmDialog).toHaveBeenCalled()
  expect(deleteEdits).toHaveBeenCalledWith(['e1', 'e3'])
  expect(container.textContent).not.toContain('seleccionados')
})

test('agrega un tag a todos los edits seleccionados', async () => {
  updateEditsTags.mockResolvedValue({ modifiedCount: 2 })
  await render()

  const selectPage = [...container.querySelectorAll('label')]
    .find((label) => label.textContent === 'Seleccionar página')
    .querySelector('input')
  await click(selectPage)
  expect(container.textContent).toContain('2 seleccionados')

  await click(buttonByText('Agregar tag'))
  const option = [...document.querySelectorAll('li[role="menuitem"]')].find(
    (item) => item.textContent === 'Repetidos',
  )
  await click(option)

  expect(updateEditsTags).toHaveBeenCalledWith({
    ids: ['e1', 'e2'],
    add: [REPETIDOS._id],
    remove: [],
  })
})
