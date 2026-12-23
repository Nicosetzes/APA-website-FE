// Estado de la galería de edits en la URL: página, tamaño de página, filtro de
// tags y vista. Los valores por defecto no se escriben en la URL.

export const EDITS_PAGE_SIZES = [9, 50, 100]
export const DEFAULT_EDITS_PAGE_SIZE = 50

export const EDITS_VIEWS = {
  gallery: 'gallery',
  compact: 'compact',
}

const MONGO_ID = /^[a-f\d]{24}$/i

const parsePositiveInt = (value) => {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : null
}

/** URLSearchParams -> { page, limit, tags, untagged, view } normalizados. */
export const parseEditsQuery = (searchParams) => {
  const limit = parsePositiveInt(searchParams.get('limit'))
  const tags = [
    ...new Set(
      searchParams
        .getAll('tags')
        .map((tag) => tag.toLowerCase())
        .filter((tag) => MONGO_ID.test(tag)),
    ),
  ]

  return {
    page: parsePositiveInt(searchParams.get('page')) || 1,
    limit: EDITS_PAGE_SIZES.includes(limit) ? limit : DEFAULT_EDITS_PAGE_SIZE,
    tags,
    untagged: searchParams.get('untagged') === 'true',
    view:
      searchParams.get('view') === EDITS_VIEWS.compact
        ? EDITS_VIEWS.compact
        : EDITS_VIEWS.gallery,
  }
}

/** Estado normalizado -> URLSearchParams, omitiendo los valores por defecto. */
export const buildEditsSearch = ({ page, limit, tags, untagged, view }) => {
  const search = new URLSearchParams()

  if (page > 1) search.set('page', String(page))
  if (limit !== DEFAULT_EDITS_PAGE_SIZE) search.set('limit', String(limit))
  tags.forEach((tag) => search.append('tags', tag))
  if (untagged) search.set('untagged', 'true')
  if (view === EDITS_VIEWS.compact) search.set('view', EDITS_VIEWS.compact)

  return search
}

/**
 * Aplica cambios al estado. Cambiar el filtro o el tamaño de página vuelve a
 * la página 1, porque la página anterior puede no existir con el nuevo total.
 */
export const updateEditsQuery = (query, changes) => {
  const resetsPage =
    'tags' in changes || 'untagged' in changes || 'limit' in changes
  return {
    ...query,
    ...(resetsPage ? { page: 1 } : {}),
    ...changes,
  }
}

/** Activa o desactiva un tag en el filtro. */
export const toggleTagFilter = (query, tagId) =>
  updateEditsQuery(query, {
    tags: query.tags.includes(tagId)
      ? query.tags.filter((tag) => tag !== tagId)
      : [...query.tags, tagId],
  })

export const hasTagFilter = (query) => query.tags.length > 0 || query.untagged

/**
 * Miniatura liviana para la vista compacta: pide a Cloudinary un recorte
 * cuadrado y en formato/calidad automáticos. Si la URL no es de Cloudinary,
 * la devuelve tal cual.
 */
export const editThumbnailUrl = (url, size = 300) => {
  const marker = '/image/upload/'
  if (typeof url !== 'string' || !url.includes(marker)) return url
  return url.replace(
    marker,
    `${marker}c_fill,w_${size},h_${size},q_auto,f_auto/`,
  )
}

/** Aplica un alta/baja de tags a un edit ya cargado (para la selección). */
export const applyTagChange = (edit, { add = [], remove = [] }) => {
  const removed = new Set(remove.map((tag) => tag._id))
  const kept = (edit.tags || []).filter((tag) => !removed.has(tag._id))
  const keptIds = new Set(kept.map((tag) => tag._id))
  const added = add.filter((tag) => !keptIds.has(tag._id))
  return { ...edit, tags: [...kept, ...added] }
}
