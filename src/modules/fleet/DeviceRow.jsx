import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import {
  IconButton, Tooltip, Avatar, ListItemAvatar, ListItemButton,
  Typography, Menu, MenuItem, ListItemIcon, Divider, Box
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import SendIcon from '@mui/icons-material/Send';
import InfoIcon from '@mui/icons-material/Info';
import PersonIcon from '@mui/icons-material/Person';
import SpeedIcon from '@mui/icons-material/Speed';
import RouteIcon from '@mui/icons-material/Route';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ErrorIcon from '@mui/icons-material/Error';
import NotificationsIcon from '@mui/icons-material/Notifications';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useNavigate } from 'react-router-dom';
import { devicesActions } from '../../app/store';
import {
  formatAlarm, formatDistance, formatSpeed, formatTime, getStatusColor,
} from '../../common/util/formatter';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import { mapIconKey, mapIcons } from '../tracking/map/core/preloadImages';
import { useAdministrator } from '../../common/util/permissions';
import { useAttributePreference } from '../../common/util/preferences';
import DriverValue from '../../common/ui/DriverValue';
// YA NO IMPORTAMOS DriverSelectorDialog AQUÍ

dayjs.extend(relativeTime);

const useStyles = makeStyles()((theme) => ({
  listItemButton: {
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    borderLeft: '4px solid transparent',
    margin: '6px 10px',
    borderRadius: '8px',
    padding: '10px 14px',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(5, 17, 48, 0.55)',
    border: '1px solid rgba(0, 229, 255, 0.05)',
    backdropFilter: 'blur(8px)',
    '&:hover': {
      backgroundColor: 'rgba(0, 229, 255, 0.08)',
      borderLeft: '4px solid #00E5FF',
      borderColor: 'rgba(0, 229, 255, 0.2)',
      boxShadow: '0 4px 20px rgba(0, 229, 255, 0.15)',
      transform: 'translateX(2px)',
    },
  },
  selected: {
    backgroundColor: 'rgba(0, 229, 255, 0.15) !important',
    borderLeft: '4px solid #00E5FF',
    borderColor: 'rgba(0, 229, 255, 0.3) !important',
    boxShadow: '0 0 15px rgba(0, 229, 255, 0.2) !important',
  },
  icon: {
    width: '32px',
    height: '32px',
    filter: 'drop-shadow(0 0 6px rgba(0,229,255,0.8)) brightness(1.2)',
  },
  avatar: {
    backgroundColor: 'rgba(0, 229, 255, 0.08)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '10px',
    width: '46px',
    height: '46px',
    marginRight: theme.spacing(2),
    boxShadow: 'inset 0 0 10px rgba(0, 229, 255, 0.1)',
  },
  primaryText: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '1.05rem',
    color: '#fff',
    letterSpacing: '0.8px',
    marginBottom: '6px',
    textShadow: '0 2px 4px rgba(0,0,0,0.5)'
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '6px 12px',
    width: '100%',
    marginTop: '6px',
    paddingTop: '6px',
    borderTop: '1px solid rgba(255,255,255,0.05)',
  },
  infoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.78rem',
    color: 'rgba(255,255,255,0.7)',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    fontFamily: '"Inter", sans-serif',
  },
  infoIcon: {
    fontSize: '16px',
    color: '#00B4D8',
    opacity: 0.9,
    minWidth: '16px',
  },
  statusText: {
    fontWeight: 700,
    fontSize: '0.75rem',
    fontFamily: '"Rajdhani", sans-serif',
    letterSpacing: '0.5px'
  },
  success: { color: '#00E5FF', textShadow: '0 0 8px rgba(0,229,255,0.4)' },
  warning: { color: '#FFD700', textShadow: '0 0 8px rgba(255,215,0,0.4)' },
  error: { color: '#FF4757', textShadow: '0 0 8px rgba(255,71,87,0.4)' },
  neutral: { color: 'rgba(255,255,255,0.4)' },
}));

const DeviceRow = ({ device, onAssignDriver }) => {
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const t = useTranslation();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const admin = useAdministrator();
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);
  const position = useSelector((state) => state.session.positions[device.id]);

  const speedUnit = useAttributePreference('speedUnit', 'kmh');
  const distanceUnit = useAttributePreference('distanceUnit', 'km');

  if (!device) return null;

  const driverId = position?.attributes?.driverUniqueId || device.attributes?.driverUniqueId;
  const driverDisplay = driverId ? <DriverValue driverUniqueId={driverId} /> : (t('sharedNoDriver') || 'Sin Conductor');
  const speed = position ? formatSpeed(position.speed, speedUnit, t) : '0 km/h';
  const rawDistance = position?.attributes?.totalDistance || position?.attributes?.odometer || 0;
  const distance = rawDistance ? formatDistance(rawDistance, distanceUnit, t) : '0 km';
  const lastUpdate = device.lastUpdate ? formatTime(device.lastUpdate, 'time') : t('deviceStatusUnknown');
  const statusColor = getStatusColor(device.status);

  return (
    <>
      <ListItemButton
        onClick={() => dispatch(devicesActions.selectId(device.id))}
        disabled={!admin && device.disabled}
        selected={selectedDeviceId === device.id}
        className={`${classes.listItemButton} ${selectedDeviceId === device.id ? classes.selected : ''}`}
      >
        <ListItemAvatar>
          <Avatar className={classes.avatar}>
            <img className={classes.icon} src={mapIcons[mapIconKey(device.category)]} alt="" />
          </Avatar>
        </ListItemAvatar>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Typography className={classes.primaryText} noWrap>{device.name}</Typography>
            {position?.attributes?.alarm && (
              <Tooltip title={formatAlarm(position.attributes.alarm, t)}>
                <ErrorIcon fontSize="small" className={classes.error} style={{ fontSize: 16, marginTop: 4, filter: 'drop-shadow(0 0 5px rgba(255,71,87,0.5))' }} />
              </Tooltip>
            )}
          </Box>

          <div className={classes.infoGrid}>
            <div className={classes.infoItem} title="Chofer">
              <PersonIcon className={classes.infoIcon} />
              <span>{driverDisplay}</span>
            </div>
            <div className={classes.infoItem} title="Última Actualización">
              <AccessTimeIcon className={classes.infoIcon} style={{ color: statusColor === 'error' ? '#FF4757' : statusColor === 'warning' ? '#FFD700' : '#00E5FF' }} />
              <span className={`${classes.statusText} ${classes[statusColor]}`}>{lastUpdate}</span>
            </div>
            <div className={classes.infoItem} title="Velocidad">
              <SpeedIcon className={classes.infoIcon} />
              <span>{speed}</span>
            </div>
            <div className={classes.infoItem} title="Odómetro">
              <RouteIcon className={classes.infoIcon} />
              <span>{distance}</span>
            </div>
          </div>
        </Box>

        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            setAnchorEl(e.currentTarget);
          }}
          style={{ 
            color: 'rgba(0, 229, 255, 0.4)', marginTop: 2, transition: 'all 0.2s', 
            background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '6px'
          }}
          onMouseOver={(e) => { e.currentTarget.style.color = '#00E5FF'; e.currentTarget.style.boxShadow = '0 0 10px rgba(0,229,255,0.3)'; }}
          onMouseOut={(e) => { e.currentTarget.style.color = 'rgba(0, 229, 255, 0.4)'; e.currentTarget.style.boxShadow = 'none'; }}
        >
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </ListItemButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        onClick={(e) => e.stopPropagation()}
        PaperProps={{
          style: {
            backgroundColor: 'rgba(5, 17, 48, 0.9) !important',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
            backdropFilter: 'blur(16px)',
            color: '#fff',
            minWidth: '220px',
            borderRadius: '12px'
          },
        }}
        MenuListProps={{
          style: { padding: '8px' }
        }}
      >
        <MenuItem 
          onClick={() => { setAnchorEl(null); dispatch(devicesActions.selectId(device.id)); }}
          sx={{ borderRadius: '6px', '&:hover': { background: 'rgba(0, 229, 255, 0.1)' } }}
        >
          <ListItemIcon><InfoIcon fontSize="small" style={{ color: '#00E5FF' }} /></ListItemIcon>
          <Typography variant="body2" fontFamily='"Rajdhani", sans-serif' fontWeight="600" letterSpacing="0.5px">Detalles del Tracker</Typography>
        </MenuItem>

        <MenuItem 
          onClick={() => { setAnchorEl(null); onAssignDriver(device.id); }}
          sx={{ borderRadius: '6px', '&:hover': { background: 'rgba(255, 215, 0, 0.1)' } }}
        >
          <ListItemIcon><PersonIcon fontSize="small" style={{ color: '#FFD700' }} /></ListItemIcon>
          <Typography variant="body2" fontFamily='"Rajdhani", sans-serif' fontWeight="600" letterSpacing="0.5px">Asignar Conductor</Typography>
        </MenuItem>

        <Divider style={{ backgroundColor: 'rgba(0,229,255,0.15)', margin: '6px 0' }} />
        
        <MenuItem 
          onClick={() => { setAnchorEl(null); navigate(`/settings/device/${device.id}/command`); }}
          sx={{ borderRadius: '6px', '&:hover': { background: 'rgba(0, 229, 255, 0.1)' } }}
        >
          <ListItemIcon><SendIcon fontSize="small" style={{ color: '#00E5FF' }} /></ListItemIcon>
          <Typography variant="body2" fontFamily='"Rajdhani", sans-serif' fontWeight="600" letterSpacing="0.5px">Consola de Comandos</Typography>
        </MenuItem>
        
        <MenuItem 
          onClick={() => { setAnchorEl(null); navigate(`/settings/device/${device.id}`); }}
          sx={{ borderRadius: '6px', '&:hover': { background: 'rgba(0, 229, 255, 0.1)' } }}
        >
          <ListItemIcon><EditIcon fontSize="small" style={{ color: '#00E5FF' }} /></ListItemIcon>
          <Typography variant="body2" fontFamily='"Rajdhani", sans-serif' fontWeight="600" letterSpacing="0.5px">Configuración</Typography>
        </MenuItem>
      </Menu>
    </>
  );
};

export default DeviceRow;
