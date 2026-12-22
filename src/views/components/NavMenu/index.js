import * as React from 'react'
import AccountCircle from '@mui/icons-material/AccountCircle'
// import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import BarChartIcon from '@mui/icons-material/BarChart'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import CreateIcon from '@mui/icons-material/Create'
import Divider from '@mui/material/Divider'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import ExtensionIcon from '@mui/icons-material/Extension'
import HomeIcon from '@mui/icons-material/Home'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer'
import { StyledMenu } from './styled'
import { toast } from 'utils/notifications'
import { useAuth } from 'context/AuthContext'
import { NavLink, useNavigate } from 'react-router-dom'

const NavMenu = ({ handleClose, isOpen, anchorEl }) => {
  const navigate = useNavigate()
  const { endSession, isAuthenticated } = useAuth()

  const handleLogout = () => {
    handleClose()
    endSession()
    navigate('/', { replace: true })
    toast.info({ title: 'Sesión cerrada' })
  }

  return (
    <StyledMenu
      id="basic-menu"
      anchorEl={anchorEl}
      open={isOpen}
      onClose={handleClose}
      MenuListProps={{
        'aria-labelledby': 'basic-button',
      }}
    >
      <MenuList>
        <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <HomeIcon htmlColor="var(--blue-900)" fontSize="small" />
          </ListItemIcon>
          <NavLink to="/">
            <div>INICIO</div>
          </NavLink>
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--blue-900)' }} />
        <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <ExtensionIcon htmlColor="var(--blue-900)" fontSize="small" />
          </ListItemIcon>
          <NavLink to="/edits">
            <div>EDITS</div>
          </NavLink>
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--blue-900)' }} />
        <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <CalendarMonthIcon htmlColor="var(--blue-900)" fontSize="small" />
          </ListItemIcon>
          <NavLink to="/tournaments">
            <div>TORNEOS</div>
          </NavLink>
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--blue-900)' }} />
        <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <CreateIcon htmlColor="var(--blue-900)" fontSize="small" />
          </ListItemIcon>
          <NavLink to="/tournaments/create-tournament">
            <div>CREAR TORNEO</div>
          </NavLink>
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--blue-900)' }} />
        <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <SportsSoccerIcon htmlColor="var(--blue-900)" fontSize="small" />
          </ListItemIcon>
          <NavLink to="/matches">
            <div>PARTIDOS</div>
          </NavLink>
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--blue-900)' }} />
        <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <BarChartIcon htmlColor="var(--blue-900)" fontSize="small" />
          </ListItemIcon>
          <NavLink to="/statistics">
            <div>STATS</div>
          </NavLink>
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--blue-900)' }} />
        {/* RESUMEN ANUAL: oculto hasta el 1/1 (descomentar este bloque y el
            import de AutoAwesomeIcon). La ruta /year-review sigue activa.
        <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <AutoAwesomeIcon htmlColor="var(--blue-900)" fontSize="small" />
          </ListItemIcon>
          <NavLink to="/year-review">
            <div>RESUMEN ANUAL</div>
          </NavLink>
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--blue-900)' }} />
        */}
        <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <EmojiEventsIcon htmlColor="var(--blue-900)" fontSize="small" />
          </ListItemIcon>
          <NavLink to="/hall-of-fame">
            <div>SALÓN DE LA FAMA</div>
          </NavLink>
        </MenuItem>
        <Divider sx={{ borderColor: 'var(--blue-900)' }} />
        {isAuthenticated ? (
          <MenuItem onClick={handleLogout}>
            <ListItemIcon>
              <AccountCircle htmlColor="var(--blue-900)" fontSize="small" />
            </ListItemIcon>
            <div>CERRAR SESIÓN</div>
          </MenuItem>
        ) : (
          <MenuItem onClick={handleClose}>
            <ListItemIcon>
              <AccountCircle htmlColor="var(--blue-900)" fontSize="small" />
            </ListItemIcon>
            <NavLink to="/users/login">
              <div>LOGIN</div>
            </NavLink>
          </MenuItem>
        )}
      </MenuList>
    </StyledMenu>
  )
}

export default NavMenu
