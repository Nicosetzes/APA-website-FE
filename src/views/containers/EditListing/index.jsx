import Checkbox from '@mui/material/Checkbox'
import DeleteIcon from '@mui/icons-material/Delete'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import LocalOfferIcon from '@mui/icons-material/LocalOffer'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Tooltip from '@mui/material/Tooltip'
import { Loader } from 'views/components'
import { Pagination } from '@mui/material'
import {
  createEditTag,
  deleteEdit,
  deleteEditTag,
  deleteEdits,
  getEditTags,
  getEdits,
  updateEditsTags,
} from 'api/editsClient'
import { formatDateTime } from 'utils/dates'
import { motion } from 'framer-motion'
import {
  BarButton,
  Caption,
  CardActions,
  CloseButton,
  CompactCard,
  CompactGrid,
  CompactImage,
  CompactInfo,
  CompactMeta,
  CompactText,
  Container,
  EditCard,
  EditDate,
  EditsGrid,
  EditImage,
  EditInfo,
  EditInfoHeader,
  FilterBar,
  FilterChip,
  Header,
  Message,
  Modal,
  ModalContent,
  ModalOverlay,
  ModalImage,
  SecondaryButton,
  SegmentButton,
  SegmentedControl,
  SelectableMedia,
  SelectBox,
  SelectionActions,
  SelectionBar,
  SelectionCount,
  SpinnerContainer,
  Subtitle,
  TagBadge,
  TagList,
  Title,
  Toolbar,
  ToolbarGroup,
  ToolbarLabel,
  UploadButtonLink,
  UserName,
  PaginationContainer,
  PaginationInfo,
} from './styled'
import {
  EDITS_PAGE_SIZES,
  EDITS_VIEWS,
  applyTagChange,
  buildEditsSearch,
  editThumbnailUrl,
  hasTagFilter,
  parseEditsQuery,
  toggleTagFilter,
  updateEditsQuery,
} from 'utils/editsQuery'
import { confirmDialog, toast } from 'utils/notifications'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import EditTagsDialog from './EditTagsDialog'
import TagPickerMenu from './TagPickerMenu'

const COMPACT_VISIBLE_TAGS = 2

const editsLabel = (count) => `${count} ${count === 1 ? 'edit' : 'edits'}`

const uploaderName = (edit) => edit.user?.nickname || edit.user?.name || '—'

const isCanceled = (error) =>
  error?.name === 'CanceledError' || error?.name === 'AbortError'

const Edits = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = useMemo(() => parseEditsQuery(searchParams), [searchParams])
  const { page, limit, untagged, view } = query
  const tagsKey = query.tags.join(',')

  // Último query para los callbacks async, que pueden resolver después de que
  // el usuario cambió de página o de filtro.
  const queryRef = useRef(query)
  queryRef.current = query

  const [edits, setEdits] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editsReloadKey, setEditsReloadKey] = useState(0)

  const [tags, setTags] = useState([])
  const [tagsLoaded, setTagsLoaded] = useState(false)
  const [untaggedCount, setUntaggedCount] = useState(0)
  const [tagsReloadKey, setTagsReloadKey] = useState(0)

  // Selección: id -> edit. Se conserva al cambiar de página o de filtro.
  const [selected, setSelected] = useState(() => new Map())
  const [busy, setBusy] = useState(false)

  const [selectedImage, setSelectedImage] = useState(null)
  const [tagsDialogOpen, setTagsDialogOpen] = useState(false)
  const [editTagMenu, setEditTagMenu] = useState(null)
  const [bulkTagMenu, setBulkTagMenu] = useState(null)

  const setQuery = useCallback(
    (nextQuery) => setSearchParams(buildEditsSearch(nextQuery)),
    [setSearchParams],
  )

  const changeQuery = (changes) => setQuery(updateEditsQuery(query, changes))

  const reloadEdits = () => setEditsReloadKey((key) => key + 1)
  const reloadTags = () => setTagsReloadKey((key) => key + 1)
  const reloadAll = () => {
    reloadEdits()
    reloadTags()
  }

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getEdits({
      page,
      limit,
      tags: tagsKey ? tagsKey.split(',') : [],
      untagged,
      signal: controller.signal,
    })
      .then((result) => {
        const { totalPages } = result.pagination
        // Después de borrar, la página actual puede haber dejado de existir.
        if (totalPages > 0 && page > totalPages) {
          setQuery({ ...queryRef.current, page: totalPages })
          return
        }
        setEdits(result.edits)
        setPagination(result.pagination)
        setLoading(false)
        // Refresca las copias de la selección con los datos recién leídos.
        setSelected((previous) => {
          const reloaded = result.edits.filter((edit) => previous.has(edit._id))
          if (reloaded.length === 0) return previous
          const next = new Map(previous)
          reloaded.forEach((edit) => next.set(edit._id, edit))
          return next
        })
      })
      .catch((err) => {
        if (isCanceled(err)) return
        console.error(err)
        setError('Error al cargar los edits')
        setLoading(false)
      })

    return () => controller.abort()
  }, [page, limit, tagsKey, untagged, editsReloadKey, setQuery])

  useEffect(() => {
    const controller = new AbortController()

    getEditTags({ signal: controller.signal })
      .then((result) => {
        setTags(result.tags)
        setUntaggedCount(result.untaggedCount)
        setTagsLoaded(true)
      })
      .catch((err) => {
        if (isCanceled(err)) return
        console.error(err)
        toast.apiError(err, 'Error al cargar los tags')
      })

    return () => controller.abort()
  }, [tagsReloadKey])

  // Si un tag del filtro ya no existe (lo borró otro usuario), se lo saca.
  useEffect(() => {
    if (!tagsLoaded) return
    const existing = new Set(tags.map((tag) => tag._id))
    const current = queryRef.current
    const validTags = current.tags.filter((tag) => existing.has(tag))
    if (validTags.length !== current.tags.length) {
      setQuery(updateEditsQuery(current, { tags: validTags }))
    }
  }, [tags, tagsLoaded, setQuery])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setSelectedImage(null)
      }
    }

    if (selectedImage) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [selectedImage])

  const handlePageChange = (event, value) => {
    changeQuery({ page: value })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // --- Selección ---------------------------------------------------------

  const selectedCount = selected.size
  const pageSelectedCount = edits.filter((edit) =>
    selected.has(edit._id),
  ).length
  const allPageSelected = edits.length > 0 && pageSelectedCount === edits.length

  const toggleSelected = (edit) => {
    setSelected((previous) => {
      const next = new Map(previous)
      if (next.has(edit._id)) next.delete(edit._id)
      else next.set(edit._id, edit)
      return next
    })
  }

  const togglePageSelection = () => {
    setSelected((previous) => {
      const next = new Map(previous)
      if (allPageSelected) edits.forEach((edit) => next.delete(edit._id))
      else edits.forEach((edit) => next.set(edit._id, edit))
      return next
    })
  }

  const removeFromSelection = (ids) => {
    setSelected((previous) => {
      const next = new Map(previous)
      ids.forEach((id) => next.delete(id))
      return next
    })
  }

  const clearSelection = () => setSelected(new Map())

  // --- Borrado -----------------------------------------------------------

  const handleDeleteEdit = async (editId) => {
    const confirmed = await confirmDialog({
      title: 'Eliminar edit',
      text: '¿Está seguro que desea eliminar este edit?',
      confirmText: 'Eliminar',
      cancelText: 'Volver',
      danger: true,
    })

    if (!confirmed) return

    try {
      await deleteEdit(editId)
      removeFromSelection([editId])
      reloadAll()
      toast.success({ title: 'Edit eliminado con éxito' })
    } catch (error) {
      toast.apiError(error, 'Error al eliminar el edit')
    }
  }

  const handleBulkDelete = async () => {
    const ids = [...selected.keys()]
    const confirmed = await confirmDialog({
      title: 'Eliminar edits',
      text: `¿Está seguro que desea eliminar ${editsLabel(
        ids.length,
      )}? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      cancelText: 'Volver',
      danger: true,
    })

    if (!confirmed) return

    setBusy(true)
    try {
      const { deletedIds, notFoundIds } = await deleteEdits(ids)
      removeFromSelection([...deletedIds, ...notFoundIds])
      toast.success({
        title:
          deletedIds.length === 1
            ? '1 edit eliminado'
            : `${deletedIds.length} edits eliminados`,
      })
    } catch (error) {
      toast.apiError(error, 'Error al eliminar los edits')
    } finally {
      setBusy(false)
      reloadAll()
    }
  }

  // --- Tags --------------------------------------------------------------

  const tagsById = useMemo(
    () => new Map(tags.map((tag) => [tag._id, tag])),
    [tags],
  )

  // Tags presentes en la selección, para el menú "Quitar tag".
  const selectionTags = useMemo(() => {
    const ids = new Set()
    selected.forEach((edit) =>
      (edit.tags || []).forEach((tag) => ids.add(tag._id)),
    )
    return tags.filter((tag) => ids.has(tag._id))
  }, [selected, tags])

  const applyChangeLocally = (ids, change) => {
    const idSet = new Set(ids)
    setEdits((previous) =>
      previous.map((edit) =>
        idSet.has(edit._id) ? applyTagChange(edit, change) : edit,
      ),
    )
    setSelected((previous) => {
      const next = new Map(previous)
      ids.forEach((id) => {
        if (next.has(id)) next.set(id, applyTagChange(next.get(id), change))
      })
      return next
    })
  }

  const menuEdit = editTagMenu
    ? edits.find((edit) => edit._id === editTagMenu.editId)
    : null
  const menuEditTagIds = useMemo(
    () => new Set((menuEdit?.tags || []).map((tag) => tag._id)),
    [menuEdit],
  )

  // Alta/baja de un tag en un edit suelto. No recarga la página para que el
  // edit no desaparezca de la vista si deja de cumplir el filtro.
  const handleToggleEditTag = async (tag) => {
    if (!menuEdit) return
    const hasTag = menuEditTagIds.has(tag._id)
    const change = hasTag ? { remove: [tag] } : { add: [tag] }

    setBusy(true)
    try {
      await updateEditsTags({
        ids: [menuEdit._id],
        add: hasTag ? [] : [tag._id],
        remove: hasTag ? [tag._id] : [],
      })
      applyChangeLocally([menuEdit._id], change)
      reloadTags()
    } catch (error) {
      toast.apiError(error, 'No se pudo actualizar el tag')
      reloadTags()
    } finally {
      setBusy(false)
    }
  }

  const handleBulkTag = async (tag) => {
    const mode = bulkTagMenu?.mode
    setBulkTagMenu(null)
    if (!mode) return

    const ids = [...selected.keys()]
    const adding = mode === 'add'

    setBusy(true)
    try {
      await updateEditsTags({
        ids,
        add: adding ? [tag._id] : [],
        remove: adding ? [] : [tag._id],
      })
      applyChangeLocally(ids, adding ? { add: [tag] } : { remove: [tag] })
      toast.success({
        title: adding
          ? `Tag "${tag.name}" agregado`
          : `Tag "${tag.name}" quitado`,
        text: editsLabel(ids.length),
      })
    } catch (error) {
      toast.apiError(error, 'No se pudieron actualizar los tags')
    } finally {
      setBusy(false)
      reloadAll()
    }
  }

  const handleCreateTag = async (name) => {
    setBusy(true)
    try {
      const tag = await createEditTag(name)
      toast.success({ title: `Tag "${tag.name}" creado` })
      reloadTags()
      return true
    } catch (error) {
      toast.apiError(error, 'No se pudo crear el tag')
      return false
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteTag = async (tag) => {
    setBusy(true)
    try {
      await deleteEditTag(tag._id)
      const change = { remove: [tag] }
      setSelected((previous) => {
        const next = new Map(previous)
        next.forEach((edit, id) => next.set(id, applyTagChange(edit, change)))
        return next
      })
      const current = queryRef.current
      if (current.tags.includes(tag._id)) {
        setQuery(
          updateEditsQuery(current, {
            tags: current.tags.filter((id) => id !== tag._id),
          }),
        )
      }
      toast.success({ title: `Tag "${tag.name}" eliminado` })
    } catch (error) {
      toast.apiError(error, 'No se pudo eliminar el tag')
    } finally {
      setBusy(false)
      reloadAll()
    }
  }

  // --- Render ------------------------------------------------------------

  const renderTagBadges = (edit, small = false) => {
    const editTags = (edit.tags || []).filter((tag) => tag?.name)
    if (editTags.length === 0) return null
    const visible = small ? editTags.slice(0, COMPACT_VISIBLE_TAGS) : editTags
    const hidden = editTags.length - visible.length

    return (
      <TagList>
        {visible.map((tag) => (
          <TagBadge key={tag._id} $small={small} title={tag.name}>
            {tagsById.get(tag._id)?.name || tag.name}
          </TagBadge>
        ))}
        {hidden > 0 && (
          <TagBadge
            $small={small}
            title={editTags
              .slice(COMPACT_VISIBLE_TAGS)
              .map((tag) => tag.name)
              .join(', ')}
          >
            +{hidden}
          </TagBadge>
        )}
      </TagList>
    )
  }

  const renderSelectBox = (edit) => (
    <SelectBox>
      <Checkbox
        size="small"
        checked={selected.has(edit._id)}
        onChange={() => toggleSelected(edit)}
        inputProps={{
          'aria-label': `Seleccionar edit de ${uploaderName(edit)}`,
        }}
        sx={{ padding: '4px' }}
      />
    </SelectBox>
  )

  const renderEditActions = (edit, small = false) => (
    <CardActions>
      <Tooltip title="Tags">
        <IconButton
          onClick={(event) =>
            setEditTagMenu({
              anchorEl: event.currentTarget,
              editId: edit._id,
            })
          }
          aria-label="tags"
          size="small"
        >
          <LocalOfferIcon fontSize={small ? 'inherit' : 'small'} />
        </IconButton>
      </Tooltip>
      <IconButton
        onClick={() => handleDeleteEdit(edit._id)}
        aria-label="delete"
        color="error"
        size="small"
      >
        <DeleteIcon fontSize={small ? 'inherit' : 'small'} />
      </IconButton>
    </CardActions>
  )

  const renderGallery = () => (
    <EditsGrid>
      {edits.map((edit) => (
        <EditCard key={edit._id}>
          <SelectableMedia>
            {renderSelectBox(edit)}
            <EditImage
              src={edit.url}
              alt={edit.caption || 'Edit'}
              onClick={() => setSelectedImage(edit)}
            />
          </SelectableMedia>
          <EditInfo>
            <EditInfoHeader>
              <div>
                <UserName>Subido por: {uploaderName(edit)}</UserName>
                {edit.caption && <Caption>{edit.caption}</Caption>}
                <EditDate>{formatDateTime(edit.createdAt)}</EditDate>
              </div>
              {renderEditActions(edit)}
            </EditInfoHeader>
            {renderTagBadges(edit)}
          </EditInfo>
        </EditCard>
      ))}
    </EditsGrid>
  )

  const renderCompact = () => (
    <CompactGrid>
      {edits.map((edit) => (
        <CompactCard key={edit._id} $selected={selected.has(edit._id)}>
          <SelectableMedia>
            {renderSelectBox(edit)}
            <CompactImage
              src={editThumbnailUrl(edit.url)}
              alt={edit.caption || 'Edit'}
              loading="lazy"
              onClick={() => setSelectedImage(edit)}
            />
          </SelectableMedia>
          <CompactInfo>
            <CompactMeta>
              <CompactText
                title={`${uploaderName(edit)} · ${formatDateTime(
                  edit.createdAt,
                )}`}
              >
                {uploaderName(edit)}
                <br />
                {formatDateTime(edit.createdAt)}
              </CompactText>
              {renderEditActions(edit, true)}
            </CompactMeta>
            {renderTagBadges(edit, true)}
          </CompactInfo>
        </CompactCard>
      ))}
    </CompactGrid>
  )

  const filtered = hasTagFilter(query)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Container>
        <Header>
          <Title>Galería de Edits</Title>
          <Subtitle>Explora todos los edits de la comunidad APA</Subtitle>
          <UploadButtonLink onClick={() => navigate('/edits/upload')}>
            Subir Edit
          </UploadButtonLink>
        </Header>

        <Toolbar>
          <ToolbarGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={allPageSelected}
                  indeterminate={pageSelectedCount > 0 && !allPageSelected}
                  onChange={togglePageSelection}
                  disabled={edits.length === 0}
                />
              }
              label="Seleccionar página"
            />
          </ToolbarGroup>
          <ToolbarGroup>
            <ToolbarLabel>Vista</ToolbarLabel>
            <SegmentedControl role="group" aria-label="Vista">
              <SegmentButton
                type="button"
                $active={view === EDITS_VIEWS.gallery}
                aria-pressed={view === EDITS_VIEWS.gallery}
                onClick={() => changeQuery({ view: EDITS_VIEWS.gallery })}
              >
                Galería
              </SegmentButton>
              <SegmentButton
                type="button"
                $active={view === EDITS_VIEWS.compact}
                aria-pressed={view === EDITS_VIEWS.compact}
                onClick={() => changeQuery({ view: EDITS_VIEWS.compact })}
              >
                Compacta
              </SegmentButton>
            </SegmentedControl>
            <ToolbarLabel id="edits-page-size-label">Por página</ToolbarLabel>
            <Select
              size="small"
              value={limit}
              onChange={(event) =>
                changeQuery({ limit: Number(event.target.value) })
              }
              inputProps={{ 'aria-labelledby': 'edits-page-size-label' }}
            >
              {EDITS_PAGE_SIZES.map((size) => (
                <MenuItem key={size} value={size}>
                  {size}
                </MenuItem>
              ))}
            </Select>
            <SecondaryButton
              type="button"
              onClick={() => setTagsDialogOpen(true)}
            >
              Administrar tags
            </SecondaryButton>
          </ToolbarGroup>
        </Toolbar>

        <FilterBar role="group" aria-label="Filtrar por tags">
          <ToolbarLabel>Tags:</ToolbarLabel>
          <FilterChip
            type="button"
            $active={!filtered}
            aria-pressed={!filtered}
            onClick={() => changeQuery({ tags: [], untagged: false })}
          >
            Todos
          </FilterChip>
          {tags.map((tag) => {
            const active = query.tags.includes(tag._id)
            return (
              <FilterChip
                key={tag._id}
                type="button"
                $active={active}
                aria-pressed={active}
                onClick={() => setQuery(toggleTagFilter(query, tag._id))}
              >
                {tag.name} ({tag.editCount})
              </FilterChip>
            )
          })}
          <FilterChip
            type="button"
            $active={untagged}
            aria-pressed={untagged}
            onClick={() => changeQuery({ untagged: !untagged })}
          >
            Sin tags ({untaggedCount})
          </FilterChip>
        </FilterBar>

        {error && <Message $error>{error}</Message>}

        {loading ? (
          <SpinnerContainer>
            <Loader />
          </SpinnerContainer>
        ) : edits.length === 0 ? (
          <Message>
            {filtered
              ? 'No hay edits con los tags seleccionados'
              : 'No hay edits disponibles'}
          </Message>
        ) : (
          <>
            {view === EDITS_VIEWS.compact ? renderCompact() : renderGallery()}
            {pagination && (
              <PaginationContainer>
                <PaginationInfo>
                  Página {pagination.currentPage} de {pagination.totalPages} (
                  {pagination.totalEdits} edits en total)
                </PaginationInfo>
                {pagination.totalPages > 1 && (
                  <Pagination
                    count={pagination.totalPages}
                    page={pagination.currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                    showFirstButton
                    showLastButton
                  />
                )}
              </PaginationContainer>
            )}
          </>
        )}

        {selectedCount > 0 && (
          <SelectionBar role="region" aria-label="Edits seleccionados">
            <SelectionCount>
              {selectedCount === 1
                ? '1 seleccionado'
                : `${selectedCount} seleccionados`}
              {pageSelectedCount !== selectedCount &&
                ` (${pageSelectedCount} en esta página)`}
            </SelectionCount>
            <SelectionActions>
              <BarButton
                type="button"
                disabled={busy}
                onClick={(event) =>
                  setBulkTagMenu({
                    anchorEl: event.currentTarget,
                    mode: 'add',
                  })
                }
              >
                Agregar tag
              </BarButton>
              <BarButton
                type="button"
                disabled={busy}
                onClick={(event) =>
                  setBulkTagMenu({
                    anchorEl: event.currentTarget,
                    mode: 'remove',
                  })
                }
              >
                Quitar tag
              </BarButton>
              <BarButton
                type="button"
                $danger
                disabled={busy}
                onClick={handleBulkDelete}
              >
                Eliminar
              </BarButton>
              <BarButton type="button" disabled={busy} onClick={clearSelection}>
                Limpiar selección
              </BarButton>
            </SelectionActions>
          </SelectionBar>
        )}

        <TagPickerMenu
          anchorEl={editTagMenu?.anchorEl}
          onClose={() => setEditTagMenu(null)}
          tags={tags}
          checkedIds={menuEditTagIds}
          onSelect={handleToggleEditTag}
          disabled={busy}
        />

        <TagPickerMenu
          anchorEl={bulkTagMenu?.anchorEl}
          onClose={() => setBulkTagMenu(null)}
          tags={bulkTagMenu?.mode === 'remove' ? selectionTags : tags}
          onSelect={handleBulkTag}
          emptyText={
            bulkTagMenu?.mode === 'remove'
              ? 'Los edits seleccionados no tienen tags'
              : undefined
          }
          disabled={busy}
        />

        <EditTagsDialog
          open={tagsDialogOpen}
          onClose={() => setTagsDialogOpen(false)}
          tags={tags}
          onCreate={handleCreateTag}
          onDelete={handleDeleteTag}
          busy={busy}
        />

        {selectedImage && (
          <Modal onClick={() => setSelectedImage(null)}>
            <ModalOverlay />
            <ModalContent onClick={(e) => e.stopPropagation()}>
              <CloseButton onClick={() => setSelectedImage(null)}>
                ×
              </CloseButton>
              <ModalImage
                src={selectedImage.url}
                alt={selectedImage.caption || 'Edit'}
              />
            </ModalContent>
          </Modal>
        )}
      </Container>
    </motion.div>
  )
}

export default Edits
