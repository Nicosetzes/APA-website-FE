/* eslint-env jest */
jest.mock('api/axiosConfig', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}))

import { apiClient } from 'api/axiosConfig'
import {
  MAX_BULK_EDITS,
  createEditTag,
  deleteEdit,
  deleteEditTag,
  deleteEdits,
  getEditTags,
  getEdits,
  updateEditsTags,
} from './editsClient'

const TAG = 'aaaaaaaaaaaaaaaaaaaaaaaa'

afterEach(() => {
  jest.resetAllMocks()
})

const ids = (count) =>
  Array.from({ length: count }, (_, index) => String(index).padStart(24, '0'))

test('getEdits manda página, límite y filtros solo cuando hay', async () => {
  const pagination = { currentPage: 1, totalPages: 1 }
  apiClient.get.mockResolvedValue({
    data: { success: true, data: [{ _id: 'e1' }], pagination },
  })

  await expect(getEdits({ page: 1, limit: 50 })).resolves.toEqual({
    edits: [{ _id: 'e1' }],
    pagination,
  })
  expect(apiClient.get).toHaveBeenLastCalledWith('/edits', {
    params: { page: 1, limit: 50 },
    signal: undefined,
  })

  const controller = new AbortController()
  await getEdits({
    page: 2,
    limit: 100,
    tags: [TAG],
    untagged: true,
    signal: controller.signal,
  })
  expect(apiClient.get).toHaveBeenLastCalledWith('/edits', {
    params: { page: 2, limit: 100, tags: [TAG], untagged: true },
    signal: controller.signal,
  })
})

test('deleteEdits manda tandas de hasta 500 ids y junta los resultados', async () => {
  const all = ids(MAX_BULK_EDITS + 2)
  apiClient.post.mockImplementation(async (url, body) => ({
    data: {
      success: true,
      deletedIds: body.ids.slice(1),
      notFoundIds: body.ids.slice(0, 1),
    },
  }))

  const result = await deleteEdits(all)

  expect(apiClient.post).toHaveBeenCalledTimes(2)
  expect(apiClient.post.mock.calls[0][0]).toBe('/edits/bulk-delete')
  expect(apiClient.post.mock.calls[0][1].ids).toHaveLength(MAX_BULK_EDITS)
  expect(apiClient.post.mock.calls[1][1].ids).toHaveLength(2)
  expect(result.deletedIds).toHaveLength(MAX_BULK_EDITS)
  expect(result.notFoundIds).toEqual([all[0], all[MAX_BULK_EDITS]])
})

test('updateEditsTags manda altas y bajas', async () => {
  apiClient.patch.mockResolvedValue({
    data: { success: true, matchedCount: 2, modifiedCount: 2 },
  })

  await expect(
    updateEditsTags({ ids: ['e1', 'e2'], add: [TAG] }),
  ).resolves.toEqual({ modifiedCount: 2 })
  expect(apiClient.patch).toHaveBeenCalledWith('/edits/tags', {
    ids: ['e1', 'e2'],
    add: [TAG],
    remove: [],
  })
})

test('rutas de tags y borrado individual', async () => {
  apiClient.get.mockResolvedValue({
    data: { success: true, data: [{ _id: TAG }], untaggedCount: 3 },
  })
  apiClient.post.mockResolvedValue({
    data: { success: true, data: { _id: TAG, name: 'Goles' } },
  })
  apiClient.delete.mockResolvedValue({ data: { success: true } })

  await expect(getEditTags()).resolves.toEqual({
    tags: [{ _id: TAG }],
    untaggedCount: 3,
  })
  expect(apiClient.get).toHaveBeenCalledWith('/edit-tags', {
    signal: undefined,
  })

  await expect(createEditTag('Goles')).resolves.toEqual({
    _id: TAG,
    name: 'Goles',
  })
  expect(apiClient.post).toHaveBeenCalledWith('/edit-tags', { name: 'Goles' })

  await deleteEditTag(TAG)
  expect(apiClient.delete).toHaveBeenLastCalledWith(`/edit-tags/${TAG}`)

  await deleteEdit('e1')
  expect(apiClient.delete).toHaveBeenLastCalledWith('/edits/e1')
})
