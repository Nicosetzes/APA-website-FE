import { apiClient } from 'api/axiosConfig'

// Lecturas públicas del resumen anual (`GET /api/year-reviews…`). Cada función
// devuelve el `data` del body.

/** Resúmenes guardados, del más nuevo al más viejo (vistas previas incluidas). */
export const getYearReviews = async ({ signal } = {}) => {
  const { data: body } = await apiClient.get('/year-reviews', { signal })
  return body.data
}

/** "Premios APA <año>": premios, comunidad y una fila por jugador. */
export const getYearReview = async (year, { signal } = {}) => {
  const { data: body } = await apiClient.get(
    `/year-reviews/${encodeURIComponent(year)}`,
    { signal },
  )
  return body.data
}

/** "Resumen APA <año>" de un jugador. */
export const getPlayerYearReview = async (year, playerId, { signal } = {}) => {
  const { data: body } = await apiClient.get(
    `/year-reviews/${encodeURIComponent(year)}/players/${encodeURIComponent(
      playerId,
    )}`,
    { signal },
  )
  return body.data
}
