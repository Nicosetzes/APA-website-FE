import Button from '@mui/material/Button'
import DeleteIcon from '@mui/icons-material/Delete'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import {
  DialogConfirmText,
  DialogForm,
  DialogTagCount,
  DialogTagName,
  DialogTagRow,
  EmptyTags,
} from './styled'
import { useState } from 'react'

export const EDIT_TAG_NAME_MAX_LENGTH = 40

const editsLabel = (count) => `${count} ${count === 1 ? 'edit' : 'edits'}`

// Alta y baja de los tags compartidos. Borrar un tag no borra edits: solo se
// lo quita a los edits que lo tenían. La confirmación del borrado va dentro
// del diálogo porque el modal de SweetAlert queda por debajo del de MUI.
const EditTagsDialog = ({ open, onClose, tags, onCreate, onDelete, busy }) => {
  const [name, setName] = useState('')
  const [pendingDeleteId, setPendingDeleteId] = useState(null)

  const trimmedName = name.trim()

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!trimmedName || busy) return
    const created = await onCreate(trimmedName)
    if (created) setName('')
  }

  const handleConfirmDelete = async (tag) => {
    await onDelete(tag)
    setPendingDeleteId(null)
  }

  const handleClose = () => {
    setPendingDeleteId(null)
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Administrar tags</DialogTitle>
      <DialogContent>
        <DialogForm onSubmit={handleSubmit}>
          <TextField
            autoFocus
            fullWidth
            size="small"
            label="Nuevo tag"
            value={name}
            onChange={(event) => setName(event.target.value)}
            inputProps={{
              maxLength: EDIT_TAG_NAME_MAX_LENGTH,
              'aria-label': 'Nombre del nuevo tag',
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!trimmedName || busy}
          >
            Crear
          </Button>
        </DialogForm>
        {tags.length === 0 ? (
          <EmptyTags>Todavía no hay tags.</EmptyTags>
        ) : (
          tags.map((tag) =>
            pendingDeleteId === tag._id ? (
              <DialogTagRow key={tag._id}>
                <DialogConfirmText>
                  ¿Eliminar <strong>{tag.name}</strong>? Se quitará de{' '}
                  {editsLabel(tag.editCount)}; los edits no se borran.
                </DialogConfirmText>
                <div>
                  <Button
                    size="small"
                    disabled={busy}
                    onClick={() => setPendingDeleteId(null)}
                  >
                    Volver
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    disabled={busy}
                    onClick={() => handleConfirmDelete(tag)}
                  >
                    Eliminar
                  </Button>
                </div>
              </DialogTagRow>
            ) : (
              <DialogTagRow key={tag._id}>
                <div>
                  <DialogTagName>{tag.name}</DialogTagName>
                  <DialogTagCount>{editsLabel(tag.editCount)}</DialogTagCount>
                </div>
                <IconButton
                  aria-label={`Eliminar tag ${tag.name}`}
                  color="error"
                  size="small"
                  disabled={busy}
                  onClick={() => setPendingDeleteId(tag._id)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </DialogTagRow>
            ),
          )
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default EditTagsDialog
