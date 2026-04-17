import { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Toolbar,
  IconButton,
  OutlinedInput,
  InputAdornment,
  Popover,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Badge,
  ListItemButton,
  ListItemText,
  Tooltip,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useTheme } from '@mui/material/styles';
import MapIcon from '@mui/icons-material/Map';
import DnsIcon from '@mui/icons-material/Dns';
import AddIcon from '@mui/icons-material/Add';
import TuneIcon from '@mui/icons-material/Tune';
import SpeedIcon from '@mui/icons-material/Speed';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import { useDeviceReadonly, useAdministrator, useManager } from '../../common/util/permissions';
import DeviceRow from '../fleet/DeviceRow';
import usePersistedState from '../../common/util/usePersistedState';
import alarm from '../../assets/media/alarm.mp3';

const useStyles = makeStyles()((theme) => ({
  toolbar: {
    display: 'flex',
    gap: theme.spacing(1.5),
    padding: '12px 16px',
    background: 'transparent',
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
  },
  filterPanel: {
    display: 'flex',
    flexDirection: 'column',
    padding: theme.spacing(2.5),
    gap: theme.spacing(2),
    width: theme.dimensions.drawerWidthTablet,
    background: 'transparent',
    color: '#fff',
  },
  input: {
    backgroundColor: 'rgba(5, 17, 48, 0.6)',
    borderRadius: '10px',
    color: '#fff',
    fontFamily: '"Inter", sans-serif',
    fontSize: '0.9rem',
    border: '1px solid rgba(0, 229, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      borderColor: 'rgba(0, 229, 255, 0.4)',
      backgroundColor: 'rgba(0, 229, 255, 0.05)',
    },
    '&.Mui-focused': {
      borderColor: '#00E5FF',
      boxShadow: '0 0 15px rgba(0, 229, 255, 0.2)',
      backgroundColor: 'rgba(5, 17, 48, 0.8)',
    }
  },
  iconButton: {
    color: '#00B4D8',
    backgroundColor: 'rgba(0, 229, 255, 0.08)',
    borderRadius: '10px',
    padding: '8px',
    border: '1px solid rgba(0, 229, 255, 0.15)',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      color: '#00E5FF',
      backgroundColor: 'rgba(0, 229, 255, 0.15)',
      boxShadow: '0 0 15px rgba(0, 229, 255, 0.25)',
      borderColor: 'rgba(0, 229, 255, 0.4)',
      transform: 'translateY(-1px)',
    }
  },
  popoverPaper: {
    backgroundColor: 'rgba(5, 17, 48, 0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '12px',
    color: '#fff',
    boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
    padding: '4px',
  },
}));

const MainToolbar = ({
  filteredDevices,
  devicesOpen,
  setDevicesOpen,
  keyword,
  setKeyword,
  filter,
  setFilter,
  filterSort,
  setFilterSort,
  filterMap,
  setFilterMap,
}) => {
  const { classes } = useStyles();
  const theme = useTheme();
  const navigate = useNavigate();
  const t = useTranslation();

  const deviceReadonly = useDeviceReadonly();
  const manager = useManager();
  const admin = useAdministrator();
  const user = useSelector((state) => state.session.user);
  
  // En Rutabit, no mostramos alertas de vencimiento a sub-usuarios para que no modifiquen nada.
  const isSubuser = !!user.attributes?.sidebarAccess;
  const showDocumentAlerts = (manager || admin) && !isSubuser;

  const groups = useSelector((state) => state.groups.items);
  const devices = useSelector((state) => state.devices.items);

  const toolbarRef = useRef();
  const inputRef = useRef();
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [devicesAnchorEl, setDevicesAnchorEl] = useState(null);
  const [alertsAnchorEl, setAlertsAnchorEl] = useState(null);
  const [performanceMode, setPerformanceMode] = usePersistedState('performanceMode', false);

  // --- MOTOR CENTINELA DE VENCIMIENTOS FRONTEND ---
  const unacknowledgedAlerts = [];
  if (showDocumentAlerts) {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayParsed = new Date(todayStr);

    Object.values(devices).forEach(device => {
      const attr = device.attributes;
      if (!attr) return;
      
      const thresholdDays = attr.alertDaysBefore || 30;
      
      const checkAlert = (alertKey, expiryKey, label) => {
        if (attr[alertKey] && attr[expiryKey]) {
          const expiryDate = new Date(attr[expiryKey]);
          const diffTime = expiryDate - todayParsed;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays <= thresholdDays) {
            unacknowledgedAlerts.push({
              id: `${device.id}-${alertKey}`,
              deviceId: device.id,
              deviceName: device.name,
              label,
              daysLeft: diffDays,
              expired: diffDays <= 0
            });
          }
        }
      };
      
      checkAlert('vtvAlert', 'vtvExpiry', 'VTV / Rev. Técnica');
      checkAlert('insuranceAlert', 'insuranceExpiry', 'Seguro');
      checkAlert('rutaAlert', 'rutaExpiry', 'RUTA');
      checkAlert('extinguisherAlert', 'extinguisherExpiry', 'Matafuegos');
      checkAlert('obleaAlert', 'obleaExpiry', 'Oblea GNC');
      checkAlert('specialPermitsAlert', 'specialPermitsExpiry', 'Permisos Especiales');
    });

    // Ordenar alertas: primero las vencidas, luego por días restantes
    unacknowledgedAlerts.sort((a, b) => a.daysLeft - b.daysLeft);
  }
  
  // Ref para trackear si debemos hacer sonar la alarma
  const prevAlertCountRef = useRef(0);
  
  useEffect(() => {
    if (unacknowledgedAlerts.length > prevAlertCountRef.current) {
      // Solo hacer sonar si aumentó la cantidad de alertas detectadas
      const playPromise = new Audio(alarm).play();
      if (playPromise !== undefined) {
        playPromise.catch(() => { /* Auto-play fue prevenido por el navegador */ });
      }
    }
    prevAlertCountRef.current = unacknowledgedAlerts.length;
  }, [unacknowledgedAlerts.length]);
  // ------------------------------------------------

  const deviceStatusCount = (status) =>
    Object.values(devices).filter((d) => d.status === status).length;

  return (
    <Toolbar ref={toolbarRef} className={classes.toolbar} disableGutters>
      <IconButton edge="start" onClick={() => setDevicesOpen(!devicesOpen)} className={classes.iconButton}>
        {devicesOpen ? <MapIcon /> : <DnsIcon />}
      </IconButton>
      <OutlinedInput
        ref={inputRef}
        placeholder={t('sharedSearchDevices')}
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onFocus={() => setDevicesAnchorEl(toolbarRef.current)}
        onBlur={() => setDevicesAnchorEl(null)}
        className={classes.input}
        endAdornment={
          <InputAdornment position="end">
            <IconButton size="small" edge="end" onClick={() => setFilterAnchorEl(inputRef.current)} style={{ color: 'rgba(0,229,255,0.7)' }}>
              <Badge color="info" variant="dot" invisible={!filter.statuses.length && !filter.groups.length}>
                <TuneIcon fontSize="small" />
              </Badge>
            </IconButton>
          </InputAdornment>
        }
        size="small"
        fullWidth
      />
      <Popover
        open={!!devicesAnchorEl && !devicesOpen}
        anchorEl={devicesAnchorEl}
        onClose={() => setDevicesAnchorEl(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: Number(theme.spacing(2).slice(0, -2)),
        }}
        marginThreshold={0}
        slotProps={{
          paper: {
            className: classes.popoverPaper,
            style: { width: `calc(${toolbarRef.current?.clientWidth || 300}px - ${theme.spacing(4)})` },
          },
        }}
        elevation={1}
        disableAutoFocus
        disableEnforceFocus
      >
        {filteredDevices.slice(0, 3).map((_, index) => (
          <DeviceRow key={filteredDevices[index].id} devices={filteredDevices} index={index} />
        ))}
        {filteredDevices.length > 3 && (
          <ListItemButton alignItems="center" onClick={() => setDevicesOpen(true)}>
            <ListItemText
              primary={t('notificationAlways')}
              style={{ textAlign: 'center', color: '#00E5FF', fontWeight: 'bold' }}
            />
          </ListItemButton>
        )}
      </Popover>
      <Popover
        open={!!filterAnchorEl}
        anchorEl={filterAnchorEl}
        onClose={() => setFilterAnchorEl(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            className: classes.popoverPaper
          }
        }}
      >
        <div className={classes.filterPanel}>
          <FormControl fullWidth variant="filled" size="small">
            <InputLabel style={{ color: 'rgba(255,255,255,0.7)' }}>{t('deviceStatus')}</InputLabel>
            <Select
              label={t('deviceStatus')}
              value={filter.statuses}
              onChange={(e) => setFilter({ ...filter, statuses: e.target.value })}
              multiple
              style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff' }}
            >
              <MenuItem value="online">{`${t('deviceStatusOnline')} (${deviceStatusCount('online')})`}</MenuItem>
              <MenuItem value="offline">{`${t('deviceStatusOffline')} (${deviceStatusCount('offline')})`}</MenuItem>
              <MenuItem value="unknown">{`${t('deviceStatusUnknown')} (${deviceStatusCount('unknown')})`}</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth variant="filled" size="small">
            <InputLabel style={{ color: 'rgba(255,255,255,0.7)' }}>{t('settingsGroups')}</InputLabel>
            <Select
              label={t('settingsGroups')}
              value={filter.groups}
              onChange={(e) => setFilter({ ...filter, groups: e.target.value })}
              multiple
              style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff' }}
            >
              {Object.values(groups)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((group) => (
                  <MenuItem key={group.id} value={group.id}>
                    {group.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          <FormControl fullWidth variant="filled" size="small">
            <InputLabel style={{ color: 'rgba(255,255,255,0.7)' }}>{t('sharedSortBy')}</InputLabel>
            <Select
              label={t('sharedSortBy')}
              value={filterSort}
              onChange={(e) => setFilterSort(e.target.value)}
              displayEmpty
              style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff' }}
            >
              <MenuItem value="">{'\u00a0'}</MenuItem>
              <MenuItem value="name">{t('sharedName')}</MenuItem>
              <MenuItem value="lastUpdate">{t('deviceLastUpdate')}</MenuItem>
            </Select>
          </FormControl>
          <FormGroup>
            <FormControlLabel
              control={<Checkbox checked={filterMap} onChange={(e) => setFilterMap(e.target.checked)} style={{ color: '#00E5FF' }} />}
              label={<span style={{ color: '#fff' }}>{t('sharedFilterMap')}</span>}
            />
          </FormGroup>
        </div>
      </Popover>
      <IconButton 
        edge="end" 
        onClick={() => setPerformanceMode(!performanceMode)} 
        className={classes.iconButton}
        style={{ color: performanceMode ? '#FFAB00' : '#00B4D8', borderColor: performanceMode ? 'rgba(255, 171, 0, 0.4)' : 'rgba(0, 229, 255, 0.15)' }}
      >
        <Tooltip title={performanceMode ? "Modo Ligero Activado" : "Activar Modo Ligero (PCs Lentas)"} arrow>
          <SpeedIcon />
        </Tooltip>
      </IconButton>
      {showDocumentAlerts && (
        <>
          <IconButton 
            edge="end" 
            onClick={(e) => setAlertsAnchorEl(e.currentTarget)} 
            className={classes.iconButton}
            style={{ 
              color: unacknowledgedAlerts.length > 0 ? '#FF4757' : 'rgba(255,255,255,0.4)', 
              borderColor: unacknowledgedAlerts.length > 0 ? 'rgba(255, 71, 87, 0.4)' : 'rgba(0, 229, 255, 0.15)',
              background: unacknowledgedAlerts.length > 0 ? 'rgba(255, 71, 87, 0.1)' : 'transparent'
            }}
          >
            <Badge badgeContent={unacknowledgedAlerts.length} color="error" sx={{ '& .MuiBadge-badge': { right: -3, top: -3, border: '2px solid rgba(5,17,48,1)', padding: '0 4px', background: '#FF4757', color: '#fff', fontWeight: 'bold' } }}>
              <Tooltip title="Alertas de Documentación" arrow>
                <NotificationsActiveIcon />
              </Tooltip>
            </Badge>
          </IconButton>
          
          <Popover
            open={!!alertsAnchorEl}
            anchorEl={alertsAnchorEl}
            onClose={() => setAlertsAnchorEl(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{ paper: { className: classes.popoverPaper, style: { width: '380px', maxHeight: '500px', overflowY: 'auto' } } }}
          >
            <div style={{ padding: '16px', borderBottom: '1px solid rgba(255, 71, 87, 0.2)', display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255, 71, 87, 0.05)' }}>
              <NotificationsActiveIcon style={{ color: '#FF4757' }} />
              <div style={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.2rem', color: '#fff', flex: 1 }}>CENTRO DE NOTIFICACIONES</div>
              <button
                onClick={() => { const p = new Audio(alarm).play(); if (p) p.catch(() => {}); }}
                style={{
                  background: 'rgba(0, 229, 255, 0.1)', border: '1px solid rgba(0, 229, 255, 0.3)',
                  borderRadius: '6px', color: '#00E5FF', cursor: 'pointer', padding: '4px 10px',
                  fontSize: '0.7rem', fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
                  letterSpacing: '0.5px', transition: 'all 0.2s', whiteSpace: 'nowrap',
                }}
                title="Probar sonido de alerta"
              >
                🔔 TEST
              </button>
            </div>
            
            <div style={{ padding: '8px' }}>
              {unacknowledgedAlerts.length === 0 ? (
                <div style={{ padding: '24px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontFamily: '"Rajdhani", sans-serif' }}>
                  <NotificationsActiveIcon style={{ fontSize: 40, color: 'rgba(0,229,255,0.2)', marginBottom: 8 }} />
                  <div style={{ fontSize: '0.95rem', letterSpacing: '1px' }}>DOCUMENTACIÓN AL DÍA</div>
                  <div style={{ fontSize: '0.7rem', fontFamily: '"Inter"', marginTop: 4, color: 'rgba(255,255,255,0.25)' }}>Activá alarmas en la ficha de cada vehículo para recibir avisos aquí.</div>
                </div>
              ) : (
                unacknowledgedAlerts.map(alert => (
                  <div key={alert.id} style={{ display: 'flex', gap: '12px', padding: '12px', marginBottom: '8px', borderRadius: '8px', background: alert.expired ? 'rgba(255, 71, 87, 0.1)' : 'rgba(255, 171, 0, 0.1)', border: `1px solid ${alert.expired ? 'rgba(255, 71, 87, 0.3)' : 'rgba(255, 171, 0, 0.3)'}`, cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => { setAlertsAnchorEl(null); navigate(`/settings/device/${alert.deviceId}`); }}>
                    <div style={{ flexShrink: 0, marginTop: '2px' }}>
                      {alert.expired ? <ErrorOutlineIcon style={{ color: '#FF4757' }} /> : <WarningAmberIcon style={{ color: '#FFAB00' }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#fff', fontSize: '1rem', lineHeight: '1.2' }}>{alert.deviceName}</div>
                        <div style={{ fontSize: '0.65rem', fontFamily: '"Rajdhani"', fontWeight: 'bold', padding: '2px 6px', borderRadius: '4px', background: alert.expired ? '#FF4757' : '#FFAB00', color: '#000', letterSpacing: '0.5px' }}>
                          {alert.expired ? 'VENCIDO' : `${alert.daysLeft} DÍAS RESTANTES`}
                        </div>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', fontFamily: '"Inter", sans-serif', marginTop: '4px' }}>
                        Documento: <strong style={{ color: 'rgba(255,255,255,0.9)' }}>{alert.label}</strong>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Popover>
        </>
      )}

      <IconButton edge="end" onClick={() => navigate('/settings/device')} disabled={deviceReadonly} className={classes.iconButton}>
        <Tooltip open={!deviceReadonly && Object.keys(devices).length === 0} title={t('deviceRegisterFirst')} arrow>
          <AddIcon />
        </Tooltip>
      </IconButton>
    </Toolbar>
  );
};

export default MainToolbar;
