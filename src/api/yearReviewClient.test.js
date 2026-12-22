/* eslint-env jest */
jest.mock('api/axiosConfig', () => ({ apiClient: { get: jest.fn() } }))

import { apiClient } from 'api/axiosConfig'
import {
  getPlayerYearReview,
  getYearReview,
  getYearReviews,
} from './yearReviewClient'

const body = (data) => ({ data: { success: true, data } })

afterEach(() => {
  apiClient.get.mockReset()
})

test('getYearReviews pide la lista y devuelve data', async () => {
  const controller = new AbortController()
  const list = [{ year: 2026, isPreview: false, players: [] }]
  apiClient.get.mockResolvedValue(body(list))

  await expect(getYearReviews({ signal: controller.signal })).resolves.toBe(
    list,
  )
  expect(apiClient.get).toHaveBeenCalledWith('/year-reviews', {
    signal: controller.signal,
  })
})

test('getYearReview pide el año', async () => {
  const review = { year: 2026 }
  apiClient.get.mockResolvedValue(body(review))

  await expect(getYearReview(2026)).resolves.toBe(review)
  expect(apiClient.get).toHaveBeenCalledWith('/year-reviews/2026', {
    signal: undefined,
  })
})

test('getPlayerYearReview pide el año y el jugador', async () => {
  const controller = new AbortController()
  const review = { year: 2026, player: { player: { id: 'p1' } } }
  apiClient.get.mockResolvedValue(body(review))

  await expect(
    getPlayerYearReview('2026', 'p1', { signal: controller.signal }),
  ).resolves.toBe(review)
  expect(apiClient.get).toHaveBeenCalledWith('/year-reviews/2026/players/p1', {
    signal: controller.signal,
  })
})

test('propaga el error del pedido', async () => {
  const error = { response: { status: 404 } }
  apiClient.get.mockRejectedValue(error)

  await expect(getYearReview(2030)).rejects.toBe(error)
})
