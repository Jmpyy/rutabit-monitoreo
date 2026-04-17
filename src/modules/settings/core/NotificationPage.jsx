import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FormControlLabel, Checkbox, Button, TextField,
  FormControl, InputLabel, Select, MenuItem, Box, Chip,
  Divider, InputAdornment, CircularProgress, Autocomplete,
  createFilterOptions, Slider, Typography,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import SendIcon from '@mui/icons-material/Send';
import SaveIcon from '@mui/icons-material/Save';
import BoltIcon from '@mui/icons-material/Bolt';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SpeedIcon from '@mui/icons-material/Speed';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import FenceIcon from '@mui/icons-material/Fence';
import TimerIcon from '@mui/icons-material/Timer';
import SettingsIcon from '@mui/icons-material/Settings';
import { useTranslation, useTranslationKeys } from '../../../common/ui/LocalizationProvider';
import { prefixString, unprefixString } from '../../../common/util/stringUtils';
import SelectField from '../../../common/ui/SelectField';
import SettingsMenu from './components/SettingsMenu';
import PageLayout from '../../../common/ui/PageLayout';
import { useCatch, useEffectAsync } from '../../../reactHelper';
import fetchOrThrow from '../../../common/util/fetchOrThrow';

// ─── Mapa de iconos + colores por categoría de evento ────────────────
const eventCategories = [
  {
    label: 'Movimiento',
    color: '#00E5FF',
    bg: 'rgba(0,229,255,0.1)',
    types: ['deviceMoving', 'deviceStopped', 'deviceOverspeed', 'deviceFuelDrop'],
  },
  {
    label: 'Zonas',
    color: '#00B4D8',
    bg: 'rgba(0,180,216,0.1)',
    types: ['geofenceEnter', 'geofenceExit'],
  },
  {
    label: 'Dispositivo',
    color: '#FF6B35',
    bg: 'rgba(255,107,53,0.1)',
    types: ['deviceOnline', 'deviceOffline', 'deviceUnknown', 'deviceInactive'],
  },
  {
    label: 'Alarmas',
    color: '#FF4757',
    bg: 'rgba(255,71,87,0.1)',
    types: ['alarm'],
  },
  {
    label: 'Conductor',
    color: '#E040FB',
    bg: 'rgba(224,64,251,0.1)',
    types: ['driverChanged', 'ignitionOn', 'ignitionOff'],
  },
];

// ─── Estilos ──────────────────────────────────────────────────────────
const useStyles = makeStyles()(() => ({
  root: {
    width: '100%',
    maxWidth: '960px',
    margin: '0 auto',
    padding: '28px 32px 80px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  pageHeader: {
    background: 'linear-gradient(135deg, rgba(255,71,87,0.06) 0%, rgba(0,10,30,0.7) 100%)',
    border: '1px solid rgba(255,71,87,0.2)',
    borderRadius: '14px',
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
      content: '""', position: 'absolute',
      top: 0, left: 0, right: 0, height: '1px',
      background: 'linear-gradient(90deg, transparent, #FF4757, transparent)',
    },
  },
  headerIcon: {
    width: '48px', height: '48px', borderRadius: '12px',
    background: 'rgba(255,71,87,0.12)',
    border: '1px solid rgba(255,71,87,0.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  headerTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
    fontSize: '1.3rem', color: '#fff', letterSpacing: '1px',
  },
  headerSub: {
    fontSize: '0.73rem', color: 'rgba(255,255,255,0.45)',
    fontFamily: '"Inter", sans-serif', marginTop: '2px',
  },
  // ── Cards de sección ──────────────────────────────────────────────
  section: {
    background: 'rgba(4,14,42,0.6)',
    border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'border-color 0.2s',
  },
  sectionHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 18px', cursor: 'pointer',
    background: 'rgba(0,229,255,0.03)',
    transition: 'background 0.2s',
    '&:hover': { background: 'rgba(0,229,255,0.06)' },
  },
  sectionLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  sectionIconBox: {
    width: '32px', height: '32px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  sectionTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
    fontSize: '0.9rem', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase',
  },
  sectionSub: { fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter", sans-serif' },
  sectionBody: {
    padding: '20px', display: 'flex', flexDirection: 'column',
    gap: '14px', borderTop: '1px solid rgba(0,229,255,0.08)',
  },
  // ── Selector de tipo de evento ────────────────────────────────────
  typeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '8px',
  },
  typeCard: {
    padding: '10px 14px',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: '10px',
    background: 'rgba(0,0,0,0.2)',
    transition: 'all 0.18s',
    '&:hover': { borderColor: 'rgba(0,229,255,0.35)', background: 'rgba(0,229,255,0.04)' },
  },
  typeCardSelected: {
    borderColor: '#00E5FF !important',
    background: 'rgba(0,229,255,0.1) !important',
    boxShadow: '0 0 12px rgba(0,229,255,0.15) !important',
  },
  typeIcon: {
    width: '30px', height: '30px', borderRadius: '6px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  typeName: {
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.82rem',
    color: 'rgba(255,255,255,0.8)', fontWeight: 600,
  },
  // ── Selección de vehículos ────────────────────────────────────────
  deviceList: {
    display: 'flex', flexWrap: 'wrap', gap: '8px',
  },
  deviceChip: {
    fontFamily: '"Rajdhani", sans-serif !important',
    fontSize: '0.78rem !important',
    background: 'rgba(0,229,255,0.08) !important',
    border: '1px solid rgba(0,229,255,0.25) !important',
    color: 'rgba(255,255,255,0.75) !important',
    '&.MuiChip-clickable:hover': { background: 'rgba(0,229,255,0.15) !important' },
    '& .MuiChip-deleteIcon': { color: 'rgba(0,229,255,0.6) !important' },
  },
  deviceChipActive: {
    background: 'rgba(0,229,255,0.2) !important',
    border: '1px solid rgba(0,229,255,0.5) !important',
    color: '#00E5FF !important',
  },
  // ── Canales de notificación ───────────────────────────────────────
  channelGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '8px',
  },
  channelCard: {
    padding: '12px', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
    cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
    background: 'rgba(0,0,0,0.2)', transition: 'all 0.18s', textAlign: 'center',
    '&:hover': { borderColor: 'rgba(0,229,255,0.35)', background: 'rgba(0,229,255,0.04)' },
  },
  channelCardActive: {
    borderColor: '#00E5FF !important',
    background: 'rgba(0,229,255,0.1) !important',
    boxShadow: '0 0 12px rgba(0,229,255,0.12) !important',
  },
  channelName: {
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.82rem',
    color: 'rgba(255,255,255,0.75)', fontWeight: 600,
  },
  // ── Fields ───────────────────────────────────────────────────────
  field: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.5)', borderRadius: '8px', color: '#fff',
      fontFamily: '"Inter", sans-serif',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.45)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF', boxShadow: '0 0 10px rgba(0,229,255,0.12)' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.45)', fontFamily: '"Inter", sans-serif', '&.Mui-focused': { color: '#00E5FF' } },
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.4)' },
  },
  checkLabel: {
    '& .MuiFormControlLabel-label': { fontFamily: '"Rajdhani", sans-serif', fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)' },
    '& .MuiCheckbox-root': { color: 'rgba(0,229,255,0.35)', '&.Mui-checked': { color: '#00E5FF' } },
  },
  menuPaper: {
    background: '#040E2A !important', border: '1px solid rgba(0,229,255,0.25) !important', color: '#fff !important',
    '& .MuiMenuItem-root': { fontFamily: '"Rajdhani", sans-serif', '&:hover': { background: 'rgba(0,229,255,0.08)' } },
  },
  infoBox: {
    background: 'rgba(255,193,7,0.06)', border: '1px solid rgba(255,193,7,0.2)',
    borderRadius: '8px', padding: '10px 14px',
    display: 'flex', gap: '10px', alignItems: 'flex-start',
  },
  infoText: { fontSize: '0.75rem', color: 'rgba(255,255,255,0.55)', fontFamily: '"Inter", sans-serif', lineHeight: 1.5 },
  testBtn: {
    background: 'rgba(0,229,255,0.08) !important', border: '1px solid rgba(0,229,255,0.3) !important',
    color: '#00E5FF !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important', borderRadius: '8px !important',
    gap: '6px',
    '&:hover': { background: 'rgba(0,229,255,0.16) !important' },
    '&:disabled': { opacity: '0.35 !important' },
  },
  actionBar: {
    display: 'flex', gap: '12px', paddingTop: '8px',
    position: 'sticky', bottom: 0, zIndex: 5,
    background: 'linear-gradient(0deg, rgba(2,8,26,1) 60%, transparent)',
    paddingBottom: '8px',
  },
  saveBtn: {
    flex: 1,
    background: 'linear-gradient(135deg, #FF4757 0%, #C0392B 100%) !important',
    color: '#fff !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important',
    borderRadius: '10px !important', padding: '10px !important',
    boxShadow: '0 4px 15px rgba(255,71,87,0.3) !important',
    '&:hover': { boxShadow: '0 4px 25px rgba(255,71,87,0.45) !important' },
    '&:disabled': { background: 'rgba(255,255,255,0.06) !important', color: 'rgba(255,255,255,0.25) !important', boxShadow: 'none !important' },
  },
  cancelBtn: {
    flex: 1, border: '1px solid rgba(255,255,255,0.15) !important',
    color: 'rgba(255,255,255,0.6) !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important',
    borderRadius: '10px !important', padding: '10px !important',
    '&:hover': { borderColor: 'rgba(255,255,255,0.35) !important', background: 'rgba(255,255,255,0.04) !important' },
  },
}));

// ─── Sección colapsable ───────────────────────────────────────────────
const Section = ({ icon, iconBg = 'rgba(0,229,255,0.1)', iconColor = '#00E5FF', title, subtitle, defaultOpen = false, required, children }) => {
  const { classes } = useStyles();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={classes.section} style={required && !open ? { borderColor: 'rgba(255,71,87,0.25)' } : {}}>
      <div className={classes.sectionHeader} onClick={() => setOpen((v) => !v)}>
        <div className={classes.sectionLeft}>
          <Box className={classes.sectionIconBox} sx={{ background: iconBg }}>
            <Box sx={{ fontSize: '17px', color: iconColor, display: 'flex' }}>{icon}</Box>
          </Box>
          <div>
            <div className={classes.sectionTitle}>
              {title}
              {required && <span style={{ color: '#FF4757', marginLeft: '4px', fontSize: '0.7rem' }}>*</span>}
            </div>
            {subtitle && <div className={classes.sectionSub}>{subtitle}</div>}
          </div>
        </div>
        {open
          ? <ExpandLessIcon style={{ color: 'rgba(0,229,255,0.5)', fontSize: '20px' }} />
          : <ExpandMoreIcon style={{ color: 'rgba(255,255,255,0.3)', fontSize: '20px' }} />}
      </div>
      {open && <div className={classes.sectionBody}>{children}</div>}
    </div>
  );
};

// ─── Página de creación/edición ───────────────────────────────────────
const NotificationPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const t = useTranslation();
  const { id } = useParams();

  const [item, setItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [devices, setDevices] = useState([]);
  const [geofences, setGeofences] = useState([]);
  const [notificatorTypes, setNotificatorTypes] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);
  const [selectedDevices, setSelectedDevices] = useState([]);
  const [selectedGeofences, setSelectedGeofences] = useState([]);

  const alarms = useTranslationKeys((it) => it.startsWith('alarm')).map((it) => ({
    key: unprefixString('alarm', it),
    name: t(it),
  }));

  // Cargar datos iniciales
  useEffectAsync(async () => {
    if (!item) {
      if (id) {
        const res = await fetchOrThrow(`/api/notifications/${id}`);
        const data = await res.json();
        setItem(data);
        // Cargar dispositivos vinculados
        const devRes = await fetchOrThrow(`/api/devices?notificationId=${id}`);
        const devData = await devRes.json();
        setSelectedDevices(devData.map((d) => d.id));
      } else {
        setItem({ always: false, attributes: {} });
      }
    }
  }, [id, item]);

  useEffectAsync(async () => {
    const [notRes, evRes, devRes, geoRes] = await Promise.all([
      fetchOrThrow('/api/notifications/notificators'),
      fetchOrThrow('/api/notifications/types'),
      fetchOrThrow('/api/devices'),
      fetchOrThrow('/api/geofences'),
    ]);
    setNotificatorTypes(await notRes.json());
    setEventTypes(await evRes.json());
    setDevices(await devRes.json());
    setGeofences(await geoRes.json());
  }, []);

  const validate = () => item && item.type && item.notificators;

  const handleSave = useCatch(async () => {
    setSaving(true);
    try {
      const url = id ? `/api/notifications/${id}` : '/api/notifications';
      const res = await fetchOrThrow(url, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      const saved = await res.json();

      // Sincronizar vehículos seleccionados si no es "todos"
      if (!item.always) {
        for (const devId of selectedDevices) {
          await fetchOrThrow('/api/permissions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ deviceId: devId, notificationId: saved.id }),
          });
        }
        for (const geoId of selectedGeofences) {
          await fetchOrThrow('/api/permissions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ geofenceId: geoId, notificationId: saved.id }),
          });
        }
      }
      navigate(-1);
    } finally {
      setSaving(false);
    }
  });

  const testNotificators = useCatch(async () => {
    if (!item.notificators) return;
    await Promise.all(item.notificators.split(/[, ]+/).map(async (notificator) => {
      await fetchOrThrow(`/api/notifications/test/${notificator}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
    }));
  });

  const toggleDevice = (devId) => {
    setSelectedDevices((prev) =>
      prev.includes(devId) ? prev.filter((d) => d !== devId) : [...prev, devId],
    );
  };

  const toggleChannel = (channelType) => {
    const current = item.notificators ? item.notificators.split(/[, ]+/).filter(Boolean) : [];
    const updated = current.includes(channelType)
      ? current.filter((c) => c !== channelType)
      : [...current, channelType];
    setItem({ ...item, notificators: updated.join(',') });
  };

  const selectedChannels = item?.notificators ? item.notificators.split(/[, ]+/).filter(Boolean) : [];

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedNotification']}>
      <div className={classes.root}>

        {/* ── Header ── */}
        <div className={classes.pageHeader}>
          <div className={classes.headerIcon}>
            <Box sx={{ fontSize: '22px', color: '#FF4757', display: 'flex' }}><NotificationsIcon /></Box>
          </div>
          <div>
            <div className={classes.headerTitle}>{id ? 'Editar Alerta' : 'Nueva Alerta de Monitoreo'}</div>
            <div className={classes.headerSub}>Configura cuando y cómo recibir notificaciones sobre tu flota</div>
          </div>
        </div>

        {item ? (
          <>
            {/* ── 1. TIPO DE ALERTA ── */}
            <Section
              icon={<BoltIcon />}
              iconBg="rgba(255,71,87,0.1)"
              iconColor="#FF4757"
              title="Tipo de Alerta"
              subtitle="¿Qué evento dispara esta notificación?"
              defaultOpen
              required
            >
              {eventTypes.length === 0 ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={24} sx={{ color: '#00E5FF' }} />
                </Box>
              ) : (
                <div className={classes.typeGrid}>
                  {eventTypes.map((ev) => {
                    const cat = eventCategories.find((c) => c.types.includes(ev.type));
                    const color = cat?.color || '#00E5FF';
                    const bg = cat?.bg || 'rgba(0,229,255,0.1)';
                    const selected = item.type === ev.type;
                    return (
                      <div
                        key={ev.type}
                        className={`${classes.typeCard} ${selected ? classes.typeCardSelected : ''}`}
                        style={selected ? { borderColor: color, background: bg } : {}}
                        onClick={() => setItem({ ...item, type: ev.type })}
                      >
                        <Box sx={{ width: '28px', height: '28px', borderRadius: '6px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <BoltIcon style={{ fontSize: '14px', color }} />
                        </Box>
                        <span className={classes.typeName} style={selected ? { color } : {}}>
                          {t(prefixString('event', ev.type))}
                        </span>
                        {selected && (
                          <Box sx={{ ml: 'auto', width: '8px', height: '8px', borderRadius: '50%', background: color, flexShrink: 0 }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Alarmas específicas si el tipo es "alarm" */}
              {item.type === 'alarm' && (
                <>
                  <Divider sx={{ borderColor: 'rgba(0,229,255,0.08)' }} />
                  <FormControl className={classes.field} fullWidth size="small">
                    <InputLabel>Tipos de alarma</InputLabel>
                    <Select
                      multiple
                      label="Tipos de alarma"
                      value={item.attributes?.alarms ? item.attributes.alarms.split(/[, ]+/).filter(Boolean) : []}
                      onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, alarms: e.target.value.join(',') } })}
                      MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                      renderValue={(sel) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {sel.map((v) => <Chip key={v} label={alarms.find((a) => a.key === v)?.name || v} size="small" className={classes.deviceChip} />)}
                        </Box>
                      )}
                    >
                      {alarms.map((a) => <MenuItem key={a.key} value={a.key}>{a.name}</MenuItem>)}
                    </Select>
                  </FormControl>
                </>
              )}

              {/* Sin configuración adicional para tipos simples */}
              {item.type && !['geofenceEnter', 'geofenceExit', 'deviceOverspeed', 'deviceFuelDrop', 'deviceInactive', 'alarm'].includes(item.type) && (
                <div className={classes.infoBox}>
                  <InfoOutlinedIcon style={{ fontSize: '18px', color: '#00E5FF', flexShrink: 0, marginTop: '1px' }} />
                  <span className={classes.infoText}>
                    Este tipo de alerta no requiere configuración adicional. Continuá con la selección de vehículos y canales.
                  </span>
                </div>
              )}
            </Section>

            {/* ── 2. CONFIGURACIÓN ESPECÍFICA DEL TIPO ── */}
            {item.type && ['geofenceEnter', 'geofenceExit', 'deviceOverspeed', 'deviceFuelDrop', 'deviceInactive'].includes(item.type) && (
              <Section
                icon={<SettingsIcon />}
                iconBg="rgba(0,180,216,0.1)"
                iconColor="#00B4D8"
                title="Configuración Específica"
                subtitle={{
                  geofenceEnter: 'Selecciona las geo-zonas de entrada a monitorear',
                  geofenceExit: 'Selecciona las geo-zonas de salida a monitorear',
                  deviceOverspeed: 'Define el límite de velocidad para la alerta',
                  deviceFuelDrop: 'Define el umbral de caída de combustible',
                  deviceInactive: 'Define el tiempo de inactividad antes de alertar',
                }[item.type]}
                defaultOpen
              >
                {/* ── Geo-Zonas ── */}
                {['geofenceEnter', 'geofenceExit'].includes(item.type) && (
                  <>
                    <div className={classes.label}>Geo-Zonas vinculadas</div>
                    {geofences.length === 0 ? (
                      <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center', py: 1 }}>
                        <CircularProgress size={18} sx={{ color: '#00E5FF' }} />
                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"' }}>Cargando geo-zonas…</span>
                      </Box>
                    ) : (
                      <>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                          <Button
                            size="small"
                            onClick={() => setSelectedGeofences(geofences.map((g) => g.id))}
                            sx={{ fontFamily: '"Rajdhani"', fontSize: '0.78rem', color: '#00B4D8', borderColor: 'rgba(0,180,216,0.3)', '&:hover': { borderColor: '#00B4D8', background: 'rgba(0,180,216,0.06)' } }}
                            variant="outlined"
                          >
                            Todas
                          </Button>
                          <Button
                            size="small"
                            onClick={() => setSelectedGeofences([])}
                            sx={{ fontFamily: '"Rajdhani"', fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', borderColor: 'rgba(255,255,255,0.12)', '&:hover': { borderColor: 'rgba(255,255,255,0.25)' } }}
                            variant="outlined"
                          >
                            Limpiar
                          </Button>
                          <Box sx={{ ml: 'auto', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', display: 'flex', alignItems: 'center' }}>
                            {selectedGeofences.length} / {geofences.length} zonas
                          </Box>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {geofences.map((geo) => {
                            const active = selectedGeofences.includes(geo.id);
                            return (
                              <Chip
                                key={geo.id}
                                label={geo.name}
                                onClick={() => setSelectedGeofences((prev) =>
                                  prev.includes(geo.id) ? prev.filter((g) => g !== geo.id) : [...prev, geo.id],
                                )}
                                icon={<FenceIcon style={{ fontSize: '14px', color: active ? '#00B4D8' : 'rgba(255,255,255,0.3)' }} />}
                                style={{
                                  fontFamily: '"Rajdhani"', fontSize: '0.78rem',
                                  background: active ? 'rgba(0,180,216,0.15)' : 'rgba(255,255,255,0.04)',
                                  border: `1px solid ${active ? 'rgba(0,180,216,0.5)' : 'rgba(255,255,255,0.12)'}`,
                                  color: active ? '#00B4D8' : 'rgba(255,255,255,0.55)',
                                }}
                              />
                            );
                          })}
                        </div>
                      </>
                    )}
                    <div className={classes.infoBox} style={{ borderColor: 'rgba(0,180,216,0.2)', background: 'rgba(0,180,216,0.05)' }}>
                      <InfoOutlinedIcon style={{ fontSize: '16px', color: '#00B4D8', flexShrink: 0, marginTop: '1px' }} />
                      <span className={classes.infoText}>
                        Si no seleccionás ninguna geo-zona, la alerta se aplicará a todas las zonas del sistema.
                      </span>
                    </div>
                  </>
                )}

                {/* ── Velocidad máxima ── */}
                {item.type === 'deviceOverspeed' && (
                  <>
                    <div className={classes.label}>Límite de velocidad</div>
                    <Box sx={{ px: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography sx={{ fontFamily: '"Rajdhani"', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>0 km/h</Typography>
                        <Typography sx={{ fontFamily: '"Rajdhani"', fontWeight: 700, fontSize: '1.1rem', color: '#FF6B35' }}>
                          {item.attributes?.speedLimit || 120} km/h
                        </Typography>
                        <Typography sx={{ fontFamily: '"Rajdhani"', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>250 km/h</Typography>
                      </Box>
                      <Slider
                        value={item.attributes?.speedLimit || 120}
                        min={0} max={250} step={5}
                        onChange={(_, v) => setItem({ ...item, attributes: { ...item.attributes, speedLimit: v } })}
                        sx={{
                          color: '#FF6B35',
                          '& .MuiSlider-thumb': { background: '#FF6B35', border: '2px solid #fff', width: 18, height: 18 },
                          '& .MuiSlider-track': { background: 'linear-gradient(90deg, #00E5FF, #FF6B35)' },
                          '& .MuiSlider-rail': { background: 'rgba(255,255,255,0.1)' },
                        }}
                      />
                    </Box>
                    <TextField
                      className={classes.field}
                      type="number"
                      size="small"
                      label="O ingresá el valor manualmente"
                      value={item.attributes?.speedLimit || 120}
                      onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, speedLimit: Number(e.target.value) } })}
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><SpeedIcon style={{ color: '#FF6B35', fontSize: '18px' }} /></InputAdornment>,
                        endAdornment: <InputAdornment position="end"><span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', fontFamily: '"Rajdhani"' }}>km/h</span></InputAdornment>,
                      }}
                    />
                  </>
                )}

                {/* ── Caída de combustible ── */}
                {item.type === 'deviceFuelDrop' && (
                  <>
                    <div className={classes.label}>Umbral de caída de combustible</div>
                    <Box sx={{ px: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography sx={{ fontFamily: '"Rajdhani"', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>1%</Typography>
                        <Typography sx={{ fontFamily: '"Rajdhani"', fontWeight: 700, fontSize: '1.1rem', color: '#00C853' }}>
                          {item.attributes?.fuelDropThreshold || 10}%
                        </Typography>
                        <Typography sx={{ fontFamily: '"Rajdhani"', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>50%</Typography>
                      </Box>
                      <Slider
                        value={item.attributes?.fuelDropThreshold || 10}
                        min={1} max={50} step={1}
                        onChange={(_, v) => setItem({ ...item, attributes: { ...item.attributes, fuelDropThreshold: v } })}
                        sx={{
                          color: '#00C853',
                          '& .MuiSlider-thumb': { background: '#00C853', border: '2px solid #fff', width: 18, height: 18 },
                          '& .MuiSlider-track': { background: 'linear-gradient(90deg, #00E5FF, #00C853)' },
                          '& .MuiSlider-rail': { background: 'rgba(255,255,255,0.1)' },
                        }}
                      />
                    </Box>
                    <div className={classes.infoBox} style={{ borderColor: 'rgba(0,200,83,0.2)', background: 'rgba(0,200,83,0.05)' }}>
                      <LocalGasStationIcon style={{ fontSize: '16px', color: '#00C853', flexShrink: 0 }} />
                      <span className={classes.infoText}>
                        La alerta se disparará cuando el nivel de combustible baje más del {item.attributes?.fuelDropThreshold || 10}% en un intervalo de tiempo.
                      </span>
                    </div>
                  </>
                )}

                {/* ── Inactividad ── */}
                {item.type === 'deviceInactive' && (
                  <>
                    <div className={classes.label}>Tiempo de inactividad</div>
                    <FormControl className={classes.field} fullWidth size="small">
                      <InputLabel>Alertar después de</InputLabel>
                      <Select
                        label="Alertar después de"
                        value={item.attributes?.inactivityPeriod || 600}
                        onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, inactivityPeriod: e.target.value } })}
                        MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                      >
                        <MenuItem value={300}>5 minutos</MenuItem>
                        <MenuItem value={600}>10 minutos</MenuItem>
                        <MenuItem value={900}>15 minutos</MenuItem>
                        <MenuItem value={1800}>30 minutos</MenuItem>
                        <MenuItem value={3600}>1 hora</MenuItem>
                        <MenuItem value={7200}>2 horas</MenuItem>
                        <MenuItem value={21600}>6 horas</MenuItem>
                        <MenuItem value={86400}>24 horas</MenuItem>
                      </Select>
                    </FormControl>
                    <div className={classes.infoBox}>
                      <TimerIcon style={{ fontSize: '16px', color: '#FFC107', flexShrink: 0 }} />
                      <span className={classes.infoText}>
                        Se notificará si el dispositivo no envía señal GPS durante el período seleccionado.
                      </span>
                    </div>
                  </>
                )}
              </Section>
            )}

            {/* ── 2. NOMBRE Y CONFIGURACIÓN ── */}
            <Section
              icon={<InfoOutlinedIcon />}
              iconBg="rgba(0,229,255,0.08)"
              iconColor="#00E5FF"
              title="Nombre y Configuración"
              subtitle="Descripción y comportamiento de la alerta"
              defaultOpen
            >
              <TextField
                className={classes.field}
                fullWidth
                value={item.description || ''}
                onChange={(e) => setItem({ ...item, description: e.target.value })}
                label="Nombre de la alerta"
                placeholder="Ej: Exceso de velocidad - Zona norte"
                InputProps={{
                  startAdornment: <InputAdornment position="start"><NotificationsIcon style={{ color: 'rgba(0,229,255,0.5)', fontSize: '18px' }} /></InputAdornment>,
                }}
              />
              <FormControl className={classes.field} fullWidth size="small">
                <InputLabel>Prioridad</InputLabel>
                <Select
                  label="Prioridad"
                  value={item.attributes?.priority || 'none'}
                  onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, priority: e.target.value === 'none' ? undefined : e.target.value } })}
                  MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                >
                  <MenuItem value="none">— Sin prioridad —</MenuItem>
                  <MenuItem value="low">🟢 Baja</MenuItem>
                  <MenuItem value="medium">🟡 Media</MenuItem>
                  <MenuItem value="high">🔴 Alta</MenuItem>
                </Select>
              </FormControl>
              <FormControlLabel
                className={classes.checkLabel}
                control={<Checkbox
                  checked={item.always || false}
                  onChange={(e) => setItem({ ...item, always: e.target.checked })}
                />}
                label="Aplicar a TODOS los vehículos de la cuenta"
              />
            </Section>

            {/* ── 3. VEHÍCULOS ── */}
            {!item.always && (
              <Section
                icon={<DirectionsCarIcon />}
                iconBg="rgba(0,180,216,0.1)"
                iconColor="#00B4D8"
                title="Vehículos Afectados"
                subtitle="Seleccioná a qué vehículos aplica esta alerta"
              >
                {devices.length === 0 ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <CircularProgress size={24} sx={{ color: '#00E5FF' }} />
                  </Box>
                ) : (
                  <>
                    <Box sx={{ display: 'flex', gap: '8px', mb: 1 }}>
                      <Button
                        size="small"
                        onClick={() => setSelectedDevices(devices.map((d) => d.id))}
                        sx={{ fontFamily: '"Rajdhani"', fontSize: '0.78rem', color: '#00E5FF', borderColor: 'rgba(0,229,255,0.3)', '&:hover': { borderColor: '#00E5FF', background: 'rgba(0,229,255,0.06)' } }}
                        variant="outlined"
                      >
                        Seleccionar todos
                      </Button>
                      <Button
                        size="small"
                        onClick={() => setSelectedDevices([])}
                        sx={{ fontFamily: '"Rajdhani"', fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', borderColor: 'rgba(255,255,255,0.15)', '&:hover': { borderColor: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.03)' } }}
                        variant="outlined"
                      >
                        Limpiar
                      </Button>
                      <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"' }}>
                        {selectedDevices.length} / {devices.length} vehículos
                      </Box>
                    </Box>
                    <div className={classes.deviceList}>
                      {devices.map((dev) => {
                        const active = selectedDevices.includes(dev.id);
                        return (
                          <Chip
                            key={dev.id}
                            label={dev.name}
                            onClick={() => toggleDevice(dev.id)}
                            className={`${classes.deviceChip} ${active ? classes.deviceChipActive : ''}`}
                            icon={<DirectionsCarIcon style={{ fontSize: '14px', color: active ? '#00E5FF' : 'rgba(255,255,255,0.4)' }} />}
                          />
                        );
                      })}
                    </div>
                  </>
                )}
              </Section>
            )}

            {/* ── 4. CANALES DE NOTIFICACIÓN ── */}
            <Section
              icon={<VolumeUpIcon />}
              iconBg="rgba(255,107,53,0.1)"
              iconColor="#FF6B35"
              title="Canales de Notificación"
              subtitle="¿Cómo querés recibir esta alerta?"
              required
            >
              {notificatorTypes.length === 0 ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={24} sx={{ color: '#00E5FF' }} />
                </Box>
              ) : (
                <div className={classes.channelGrid}>
                  {notificatorTypes.map((n) => {
                    const active = selectedChannels.includes(n.type);
                    return (
                      <div
                        key={n.type}
                        className={`${classes.channelCard} ${active ? classes.channelCardActive : ''}`}
                        onClick={() => toggleChannel(n.type)}
                      >
                        <Box sx={{
                          width: '36px', height: '36px', borderRadius: '8px',
                          background: active ? 'rgba(0,229,255,0.15)' : 'rgba(255,255,255,0.05)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '18px', color: active ? '#00E5FF' : 'rgba(255,255,255,0.4)',
                          transition: 'all 0.2s',
                        }}>
                          {n.type === 'web' && '🌐'}
                          {n.type === 'mail' && '📧'}
                          {n.type === 'sms' && '💬'}
                          {n.type === 'firebase' && '🔔'}
                          {n.type === 'command' && '⚡'}
                          {!['web', 'mail', 'sms', 'firebase', 'command'].includes(n.type) && '📣'}
                        </Box>
                        <span className={classes.channelName} style={{ color: active ? '#00E5FF' : '' }}>
                          {t(prefixString('notificator', n.type))}
                        </span>
                        {active && (
                          <Box sx={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00E5FF' }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Selección de comando si canal es "command" */}
              {selectedChannels.includes('command') && (
                <>
                  <Divider sx={{ borderColor: 'rgba(0,229,255,0.08)' }} />
                  <SelectField
                    className={classes.field}
                    value={item.commandId}
                    onChange={(e) => setItem({ ...item, commandId: Number(e.target.value) })}
                    endpoint="/api/commands"
                    titleGetter={(it) => it.description}
                    label="Comando a ejecutar"
                  />
                </>
              )}

              {/* Botón de prueba */}
              {selectedChannels.length > 0 && (
                <>
                  <Divider sx={{ borderColor: 'rgba(0,229,255,0.08)' }} />
                  <Button
                    className={classes.testBtn}
                    variant="outlined"
                    onClick={testNotificators}
                    startIcon={<SendIcon fontSize="small" />}
                  >
                    Enviar prueba ahora
                  </Button>
                </>
              )}
            </Section>

            {/* ── Barra de acciones ── */}
            <div className={classes.actionBar}>
              <Button className={classes.cancelBtn} variant="outlined" onClick={() => navigate(-1)}>
                Cancelar
              </Button>
              <Button
                className={classes.saveBtn}
                variant="contained"
                onClick={handleSave}
                disabled={!validate() || saving}
                startIcon={saving ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : <SaveIcon />}
              >
                {id ? 'Actualizar Alerta' : 'Crear Alerta'}
              </Button>
            </div>
          </>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6 }}>
            <CircularProgress sx={{ color: '#00E5FF' }} />
          </Box>
        )}
      </div>
    </PageLayout>
  );
};

export default NotificationPage;
