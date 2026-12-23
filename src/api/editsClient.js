import { apiClient } from 'api/axiosConfig'

// Galería de edits y sus tags (`/api/edits…` y `/api/edit-tags…`). Todas las
// rutas piden sesión; cualquier usuario logueado puede borrar y taggear.

// Tope del BE por operación masiva. Las selecciones más grandes se mandan en
// varias tandas.
export const MAX_BULK_EDITS = 500

const chunk = (items, size) => {
  const chunks = []
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size))
  }
  return chunks
}

/** Página de edits, opcionalmente filtrada por tags y/o "sin tags". */
export const getEdits = async ({
  page,
  limit,
  tags = [],
  untagged = false,
  signal,
} = {}) => {
  const params = { page, limit }
  if (tags.length > 0) params.tags = tags
  if (untagged) params.untagged = true

  const { data: body } = await apiClient.get('/edits', { params, signal })
  return { edits: body.data, pagination: body.pagination }
}

export const deleteEdit = async (id) => {
  const { data: body } = await apiClient.delete(
    `/edits/${encodeURIComponent(id)}`,
  )
  return body
}

/** Borra varios edits; devuelve los ids borrados y los que ya no existían. */
export const deleteEdits = async (ids) => {
  const result = { deletedIds: [], notFoundIds: [] }

  for (const batch of chunk(ids, MAX_BULK_EDITS)) {
    const { data: body } = await apiClient.post('/edits/bulk-delete', {
      ids: batch,
    })
    result.deletedIds.push(...body.deletedIds)
    result.notFoundIds.push(...body.notFoundIds)
  }

  return result
}

/** Agrega y/o quita tags a uno o varios edits. */
export const updateEditsTags = async ({ ids, add = [], remove = [] }) => {
  let modifiedCount = 0

  for (const batch of chunk(ids, MAX_BULK_EDITS)) {
    const { data: body } = await apiClient.patch('/edits/tags', {
      ids: batch,
      add,
      remove,
    })
    modifiedCount += body.modifiedCount
  }

  return { modifiedCount }
}

/** Tags compartidos, con la cantidad de edits de cada uno. */
export const getEditTags = async ({ signal } = {}) => {
  const { data: body } = await apiClient.get('/edit-tags', { signal })
  return { tags: body.data, untaggedCount: body.untaggedCount }
}

export const createEditTag = async (name) => {
  const { data: body } = await apiClient.post('/edit-tags', { name })
  return body.data
}

export const deleteEditTag = async (id) => {
  const { data: body } = await apiClient.delete(
    `/edit-tags/${encodeURIComponent(id)}`,
  )
  return body
}
