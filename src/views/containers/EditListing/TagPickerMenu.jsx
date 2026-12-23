import Checkbox from '@mui/material/Checkbox'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'

// Menú de tags. Con `checkedIds` muestra un checkbox por tag (alta/baja en un
// edit suelto y el menú queda abierto); sin `checkedIds` es una lista simple
// para elegir un tag (operaciones sobre la selección).
const TagPickerMenu = ({
  anchorEl,
  onClose,
  tags,
  checkedIds,
  onSelect,
  emptyText = 'No hay tags. Creá uno desde "Administrar tags".',
  disabled = false,
}) => (
  <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={onClose}>
    {tags.length === 0 ? (
      <MenuItem disabled>{emptyText}</MenuItem>
    ) : (
      tags.map((tag) => (
        <MenuItem
          key={tag._id}
          dense
          disabled={disabled}
          onClick={() => onSelect(tag)}
        >
          {checkedIds && (
            <Checkbox
              size="small"
              checked={checkedIds.has(tag._id)}
              tabIndex={-1}
              disableRipple
              inputProps={{ 'aria-label': tag.name }}
            />
          )}
          <ListItemText primary={tag.name} />
        </MenuItem>
      ))
    )}
  </Menu>
)

export default TagPickerMenu
