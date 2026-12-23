/* eslint-env jest */
import {
  DEFAULT_EDITS_PAGE_SIZE,
  EDITS_VIEWS,
  applyTagChange,
  buildEditsSearch,
  editThumbnailUrl,
  hasTagFilter,
  parseEditsQuery,
  toggleTagFilter,
  updateEditsQuery,
} from './editsQuery'

const TAG_A = 'aaaaaaaaaaaaaaaaaaaaaaaa'
const TAG_B = 'bbbbbbbbbbbbbbbbbbbbbbbb'

test('parseEditsQuery usa los valores por defecto', () => {
  expect(parseEditsQuery(new URLSearchParams())).toEqual({
    page: 1,
    limit: DEFAULT_EDITS_PAGE_SIZE,
    tags: [],
    untagged: false,
    view: EDITS_VIEWS.gallery,
  })
  expect(DEFAULT_EDITS_PAGE_SIZE).toBe(50)
})

test('parseEditsQuery normaliza y descarta valores inválidos', () => {
  const search = new URLSearchParams(
    `page=3&limit=100&tags=${TAG_A.toUpperCase()}&tags=${TAG_A}&tags=nope&tags=${TAG_B}&untagged=true&view=compact`,
  )
  expect(parseEditsQuery(search)).toEqual({
    page: 3,
    limit: 100,
    tags: [TAG_A, TAG_B],
    untagged: true,
    view: EDITS_VIEWS.compact,
  })

  const invalid = new URLSearchParams('page=-2&limit=25&view=otra')
  expect(parseEditsQuery(invalid)).toMatchObject({
    page: 1,
    limit: DEFAULT_EDITS_PAGE_SIZE,
    view: EDITS_VIEWS.gallery,
  })
})

test('buildEditsSearch omite los valores por defecto', () => {
  const defaults = parseEditsQuery(new URLSearchParams())
  expect(buildEditsSearch(defaults).toString()).toBe('')

  const search = buildEditsSearch({
    page: 2,
    limit: 9,
    tags: [TAG_A, TAG_B],
    untagged: true,
    view: EDITS_VIEWS.compact,
  })
  expect(search.toString()).toBe(
    `page=2&limit=9&tags=${TAG_A}&tags=${TAG_B}&untagged=true&view=compact`,
  )
})

test('cambiar filtro o tamaño de página vuelve a la página 1', () => {
  const query = { ...parseEditsQuery(new URLSearchParams()), page: 4 }

  expect(updateEditsQuery(query, { view: EDITS_VIEWS.compact }).page).toBe(4)
  expect(updateEditsQuery(query, { limit: 100 }).page).toBe(1)
  expect(updateEditsQuery(query, { untagged: true }).page).toBe(1)
  expect(updateEditsQuery(query, { page: 2 }).page).toBe(2)

  const withTag = toggleTagFilter(query, TAG_A)
  expect(withTag).toMatchObject({ page: 1, tags: [TAG_A] })
  expect(toggleTagFilter(withTag, TAG_A).tags).toEqual([])
})

test('hasTagFilter detecta tags o "sin tags"', () => {
  const query = parseEditsQuery(new URLSearchParams())
  expect(hasTagFilter(query)).toBe(false)
  expect(hasTagFilter({ ...query, tags: [TAG_A] })).toBe(true)
  expect(hasTagFilter({ ...query, untagged: true })).toBe(true)
})

test('editThumbnailUrl pide una miniatura a Cloudinary', () => {
  expect(
    editThumbnailUrl(
      'https://res.cloudinary.com/demo/image/upload/v1/edits/a.png',
    ),
  ).toBe(
    'https://res.cloudinary.com/demo/image/upload/c_fill,w_300,h_300,q_auto,f_auto/v1/edits/a.png',
  )
  expect(editThumbnailUrl('https://example.test/a.png')).toBe(
    'https://example.test/a.png',
  )
  expect(editThumbnailUrl(undefined)).toBeUndefined()
})

test('applyTagChange agrega sin duplicar y quita tags', () => {
  const goles = { _id: TAG_A, name: 'Goles' }
  const repetidos = { _id: TAG_B, name: 'Repetidos' }
  const edit = { _id: 'e1', tags: [goles] }

  expect(applyTagChange(edit, { add: [goles, repetidos] }).tags).toEqual([
    goles,
    repetidos,
  ])
  expect(applyTagChange(edit, { remove: [goles] }).tags).toEqual([])
  expect(applyTagChange({ _id: 'e2' }, { add: [goles] }).tags).toEqual([goles])
  expect(edit.tags).toEqual([goles])
})
