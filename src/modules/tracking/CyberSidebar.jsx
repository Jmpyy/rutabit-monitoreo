// ==========================================
// 1. IMPORTACIONES Y DEPENDENCIAS
// ==========================================
import React, { useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider, Box, Tooltip, IconButton, Badge } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useNavigate } from 'react-router-dom';
import { eventsActions } from '../../app/store';

// ==========================================
// 2. ICONOS MATERIAL UI
// ==========================================
import MapIcon from '@mui/icons-material/Map';
import TimelineIcon from '@mui/icons-material/Timeline';
import AssessmentIcon from '@mui/icons-material/Assessment';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CalculateIcon from '@mui/icons-material/Calculate';
import BadgeIcon from '@mui/icons-material/Badge';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';

// ==========================================
// 3. CONSTANTES GLOBALES Y ESTILOS
// ==========================================
const drawerWidth = 280;

const useStyles = makeStyles()(() => ({
  drawer: {
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },
  drawerPaper: {
    width: drawerWidth,
    background: 'rgba(5, 17, 48, 0.95) !important',
    backdropFilter: 'blur(10px)',
    borderRight: '1px solid rgba(0, 229, 255, 0.2) !important',
    color: '#fff !important',
    overflowX: 'hidden',
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    padding: '24px 20px',
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
    background: 'linear-gradient(90deg, rgba(0, 229, 255, 0.05) 0%, transparent 100%)',
  },
  logoImg: {
    height: '40px',
    marginRight: '15px',
    filter: 'drop-shadow(0 0 5px rgba(0, 229, 255, 0.5))',
  },
  brandText: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 'bold',
    fontSize: '1.5rem',
    lineHeight: 1,
    letterSpacing: '1px',
  },
  brandSub: {
    fontSize: '0.7rem',
    color: '#00E5FF',
    letterSpacing: '3px',
    textTransform: 'uppercase',
    marginTop: '2px',
  },
  categoryTitle: {
    fontSize: '0.7rem',
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.5)',
    padding: '24px 24px 8px',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
    fontFamily: '"Inter", sans-serif',
  },
  listItemButton: {
    margin: '4px 12px 4px 12px',
    borderRadius: '8px',
    transition: 'all 0.3s ease',
    borderLeft: '3px solid transparent',
    '&:hover': {
      backgroundColor: 'rgba(0, 229, 255, 0.08)',
      transform: 'translateX(4px)',
      '& .MuiListItemIcon-root': { color: '#fff' },
    },
  },
  selectedItem: {
    backgroundColor: 'rgba(0, 229, 255, 0.1) !important',
    borderLeft: '3px solid #00E5FF',
    boxShadow: '0 0 15px rgba(0, 229, 255, 0.1)',
    '& .MuiListItemIcon-root': {
      color: '#00E5FF !important',
      filter: 'drop-shadow(0 0 8px rgba(0, 229, 255, 0.6))',
    },
    '& .MuiListItemText-primary': { color: '#fff', fontWeight: '600' },
  },
  icon: {
    color: 'rgba(255, 255, 255, 0.6)',
    minWidth: '40px',
    transition: 'color 0.3s',
  },
  itemText: {
    fontFamily: '"Inter", sans-serif',
    fontSize: '0.9rem',
  },
  scannerLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '1px',
    background: 'linear-gradient(90deg, transparent, #00E5FF, transparent)',
    opacity: 0.5,
    animation: '$scan 6s infinite linear',
    pointerEvents: 'none',
  },
  '@keyframes scan': {
    '0%': { top: '0%' },
    '100%': { top: '100%' },
  },
  // User Profile Footer
  userProfileBox: {
    background: 'rgba(0, 10, 30, 0.4)',
    border: '1px solid rgba(0, 229, 255, 0.1)',
    borderRadius: '12px',
    padding: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    transition: 'all 0.3s',
    '&:hover': {
      background: 'rgba(0, 229, 255, 0.05)',
      borderColor: 'rgba(0, 229, 255, 0.2)',
    }
  },
  userAvatar: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    background: 'rgba(0, 229, 255, 0.15)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#00E5FF',
    boxShadow: '0 0 10px rgba(0, 229, 255, 0.2)',
    flexShrink: 0,
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  userName: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '0.9rem',
    color: '#fff',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    lineHeight: 1.2,
  },
  userRole: {
    fontSize: '0.65rem',
    color: 'rgba(0,229,255,0.7)',
    fontFamily: '"Inter", sans-serif',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginTop: '2px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  actionBtns: {
    display: 'flex',
    gap: '4px',
  },
  actionBtn: {
    padding: '6px',
    color: 'rgba(255,255,255,0.4)',
    '&:hover': { background: 'rgba(255,255,255,0.08)', color: '#fff' }
  },
  logoutBtn: {
    padding: '6px',
    color: 'rgba(255,71,87,0.7)',
    '&:hover': { background: 'rgba(255,71,87,0.1)', color: '#FF4757', filter: 'drop-shadow(0 0 5px rgba(255,71,87,0.5))' }
  }
}));

const initials = (name) => (name || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

// ==========================================
// 4. COMPONENTE PRINCIPAL (CyberSidebar)
// ==========================================
const CyberSidebar = ({ open, onClose, variant = 'permanent', onItemClick, selectedView }) => {
  // --- A. Hooks y Estado Global ---
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.session.user);
  const unreadCount = useSelector((state) => state.events.unreadCount); // Disponible para alertas numéricas futuras
  const sidebarAccess = user?.attributes?.sidebarAccess;

  // --- B. Memorización de Datos Estáticos (useMemo) ---
  const menuItems = useMemo(() => [
    {
      category: 'MONITOREO',
      items: [
        { text: 'Mapa en Vivo', icon: <MapIcon />, key: 'map' },
        { text: 'Panel de Estado', icon: <DashboardIcon />, key: 'devices' },
        { text: 'Centro de Alertas', icon: <NotificationsActiveIcon />, key: 'alerts' },
        { text: 'Historial de Rutas', icon: <TimelineIcon />, key: 'history' },
        { text: 'Reportes Tácticos', icon: <AssessmentIcon />, key: 'reports' },
      ]
    },
    {
      category: 'LOGÍSTICA / OP.',
      items: [
        { text: 'Zonas / Geocercas', icon: <AltRouteIcon />, key: 'geofences' },
        { text: 'Hoja de Ruta', icon: <UploadFileIcon />, key: 'corridor' },
        { text: 'Cotizador de Viajes', icon: <CalculateIcon />, key: 'calculator' },
        { text: 'Legajo de Choferes', icon: <BadgeIcon />, key: 'drivers' }
      ]
    }
  ], []);

  // --- C. Lógica Dinámica Transversal ---
  // Filtramos la lista basándonos en sidebarAccess del usuario
  const filteredMenuItems = useMemo(() => {
    return menuItems.map(group => ({
      ...group,
      items: group.items.filter(item => !sidebarAccess || sidebarAccess.includes(item.key === 'events' ? 'alerts' : item.key) || sidebarAccess.includes(item.key))
    })).filter(group => group.items.length > 0);
  }, [menuItems, sidebarAccess]);

  // --- D. Manejadores de Eventos (Handlers) ---
  const handleItemClick = useCallback((key) => {
    // Si la key original de navegación que enviamos es 'alerts', 
    // pero el componente padre MainPage espera 'events' para mostrar reportes, se adapta aquí.
    const routingKey = key === 'alerts' ? 'events' : key;

    if (routingKey === 'events') {
      dispatch(eventsActions.markAllRead());
    }
    if (onItemClick) onItemClick(routingKey);
    if (onClose) onClose();
  }, [dispatch, onItemClick, onClose]);

  const handleLogout = useCallback(() => {
    fetch('/api/session', { method: 'DELETE' }).then(() => window.location.reload());
  }, []);

  // --- E. Renderizado Visual ---
  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      className={classes.drawer}
      classes={{ paper: classes.drawerPaper }}
      ModalProps={{ keepMounted: true }}
    >
      <div className={classes.scannerLine} />

      {/* 1. ÁREA DEL LOGO Y MARCA */}
      <div className={classes.logoArea}>
        <img
          src="/assets/img/brand/rutabit-logo.png"
          alt="Logo"
          className={classes.logoImg}
          width="40"
          height="40"
          fetchPriority="high"
          loading="eager"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
        <div>
          <Typography className={classes.brandText}>RUTABIT</Typography>
          <Typography className={classes.brandSub}>CONTROL CENTER</Typography>
        </div>
      </div>

      {/* 2. MENÚ DINÁMICO (Módulos de acceso) */}
      <List style={{ padding: '0 0 20px 0' }}>
        {filteredMenuItems.map((group) => (
          <React.Fragment key={group.category}>
            <Typography className={classes.categoryTitle}>{group.category}</Typography>
            {group.items.map((item) => {
              // Comprobar la vista activa asegurándose del mapeo de events/alerts
              const active = selectedView === (item.key === 'alerts' ? 'events' : item.key);
              return (
                <ListItem key={item.key} disablePadding>
                  <ListItemButton
                    onClick={() => handleItemClick(item.key)}
                    className={`${classes.listItemButton} ${active ? classes.selectedItem : ''}`}
                  >
                    <ListItemIcon className={classes.icon}>
                      {item.key === 'alerts' && unreadCount > 0 ? (
                        <Badge color="error" badgeContent={unreadCount}>
                          {item.icon}
                        </Badge>
                      ) : (
                        item.icon
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{ className: classes.itemText }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </React.Fragment>
        ))}
      </List>

      {/* 3. FOOTER DEL USUARIO (Perfil y cierre de sesión) */}
      <Box style={{ marginTop: 'auto', padding: '0 20px 20px 20px' }}>
        <Divider style={{ backgroundColor: 'rgba(255,255,255,0.1)', marginBottom: '15px' }} />
        
        <div className={classes.userProfileBox}>
          <div className={classes.userAvatar}>
            {initials(user?.name)}
          </div>
          <div className={classes.userInfo}>
            <div className={classes.userName}>{user?.name || 'Usuario'}</div>
            <div className={classes.userRole}>{user?.administrator ? 'Supervisor' : user?.attributes?.groupId ? 'Operador Limitado' : 'Dueño de Flota'}</div>
          </div>
          <div className={classes.actionBtns}>
            <Tooltip title="Configuración de Cuenta" placement="top">
              <IconButton 
                size="small" 
                className={classes.actionBtn}
                onClick={() => {
                  navigate(`/settings/user/${user?.id}`);
                  if (onClose) onClose();
                }}
              >
                <SettingsIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Cerrar Sesión" placement="top">
              <IconButton 
                size="small" 
                className={classes.logoutBtn}
                onClick={handleLogout}
              >
                <LogoutIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </div>
        </div>
      </Box>
    </Drawer>
  );
};

export default CyberSidebar;
