// ==========================================
// 1. IMPORTACIONES
// ==========================================
import { useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FormControlLabel, Checkbox, TextField, Button,
  Box, FormControl, InputLabel, Select, MenuItem,
  Divider, InputAdornment, Chip, Tooltip, Switch,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { MuiFileInput } from 'mui-file-input';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import TwoWheelerIcon from '@mui/icons-material/TwoWheeler';
import AgriculturalIcon from '@mui/icons-material/Agriculture';
import ConstructionIcon from '@mui/icons-material/Construction';
import LocalPoliceIcon from '@mui/icons-material/LocalPolice';
import BoatIcon from '@mui/icons-material/DirectionsBoat';
import BadgeIcon from '@mui/icons-material/Badge';
import SettingsIcon from '@mui/icons-material/Settings';
import QrCodeIcon from '@mui/icons-material/QrCode';
import CategoryIcon from '@mui/icons-material/Category';
import ImageIcon from '@mui/icons-material/Image';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import PhoneIcon from '@mui/icons-material/Phone';
import PersonIcon from '@mui/icons-material/Person';
import BuildIcon from '@mui/icons-material/Build';
import WifiIcon from '@mui/icons-material/Wifi';
import EditItemView from './components/EditItemView';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import SelectField from '../../../common/ui/SelectField';
import deviceCategories from '../../../common/util/deviceCategories';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import useDeviceAttributes from '../../../common/attributes/useDeviceAttributes';
import { useAdministrator, useManager } from '../../../common/util/permissions';
import { useSelector } from 'react-redux';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import SettingsMenu from './components/SettingsMenu';
import PageLayout from '../../../common/ui/PageLayout';
import useCommonDeviceAttributes from '../../../common/attributes/useCommonDeviceAttributes';
import { useCatch } from '../../../reactHelper';
import QrCodeDialog from '../../../common/ui/QrCodeDialog';
import fetchOrThrow from '../../../common/util/fetchOrThrow';

// ==========================================
// 2. CONFIGURACIONES DE VEHÍCULOS (Diccionarios)
// ==========================================
const CAT_MAP = {
  default:      { label: 'Automóvil',   Icon: DirectionsCarIcon,   color: '#00E5FF', bg: 'rgba(0,229,255,0.12)' },
  truck:        { label: 'Camión',      Icon: LocalShippingIcon,   color: '#FF6B35', bg: 'rgba(255,107,53,0.12)' },
  bus:          { label: 'Colectivo',   Icon: DirectionsBusIcon,   color: '#FFC107', bg: 'rgba(255,193,7,0.12)' },
  motorcycle:   { label: 'Moto',        Icon: TwoWheelerIcon,      color: '#E040FB', bg: 'rgba(224,64,251,0.12)' },
  tractor:      { label: 'Tractor',     Icon: AgriculturalIcon,    color: '#00C853', bg: 'rgba(0,200,83,0.12)' },
  construction: { label: 'Maquinaria',  Icon: ConstructionIcon,    color: '#FF9100', bg: 'rgba(255,145,0,0.12)' },
  police:       { label: 'Seguridad',   Icon: LocalPoliceIcon,     color: '#00B4D8', bg: 'rgba(0,180,216,0.12)' },
  boat:         { label: 'Embarcación', Icon: BoatIcon,            color: '#0091EA', bg: 'rgba(0,145,234,0.12)' },
};

// ==========================================
// 3. ESTILOS (TSS React)
// ==========================================
const useStyles = makeStyles()(() => ({
  pageWrap: {
    width: '100%',
    maxWidth: '100%',
    margin: '0 auto',
    padding: '20px 24px 80px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  // ── Header dramatico ──────────────────────────────────────────────────
  header: {
    background: 'linear-gradient(135deg, rgba(0,180,216,0.1) 0%, rgba(0,10,30,0.85) 100%)',
    border: '1px solid rgba(0,180,216,0.25)',
    borderRadius: '16px',
    padding: '24px 28px',
    display: 'flex', alignItems: 'center', gap: '20px',
    position: 'relative', overflow: 'hidden',
    '&::before': {
      content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
      background: 'linear-gradient(90deg, transparent 0%, #00B4D8 30%, #00E5FF 50%, #00B4D8 70%, transparent 100%)',
    },
    '&::after': {
      content: '""', position: 'absolute', bottom: '-40px', right: '-20px',
      width: '200px', height: '200px', borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(0,180,216,0.06) 0%, transparent 70%)',
    },
  },
  headerIconWrap: {
    width: '60px', height: '60px', borderRadius: '16px', flexShrink: 0,
    background: 'linear-gradient(135deg, rgba(0,180,216,0.25), rgba(0,180,216,0.08))',
    border: '1px solid rgba(0,180,216,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 0 20px rgba(0,180,216,0.15)',
  },
  headerTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 800, fontSize: '1.6rem',
    color: '#fff', letterSpacing: '2px',
    background: 'linear-gradient(135deg, #fff 30%, #00B4D8)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  headerSub: { fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', fontFamily: '"Inter"', marginTop: '4px' },
  idChip: {
    background: 'rgba(0,180,216,0.1)', border: '1px solid rgba(0,180,216,0.2)',
    color: '#00B4D8', fontFamily: '"Rajdhani", sans-serif', fontSize: '0.75rem',
    fontWeight: 700, letterSpacing: '1px', padding: '2px 10px', borderRadius: '20px',
    alignSelf: 'flex-start', marginTop: '6px',
  },
  // ── Layout dos columnas ───────────────────────────────────────────────
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 380px',
    gap: '18px',
    alignItems: 'start',
    '@media (max-width:900px)': { gridTemplateColumns: '1fr' },
  },
  leftCol: { display: 'flex', flexDirection: 'column', gap: '14px' },
  // ── Preview card ─────────────────────────────────────────────────────
  previewCard: {
    background: 'rgba(4,14,42,0.8)',
    border: '1px solid rgba(0,229,255,0.2)',
    borderRadius: '14px', overflow: 'hidden',
    position: 'sticky', top: '20px',
  },
  previewLabel: {
    background: 'rgba(0,229,255,0.05)', borderBottom: '1px solid rgba(0,229,255,0.1)',
    padding: '10px 16px',
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.72rem', fontWeight: 700,
    color: 'rgba(0,229,255,0.7)', letterSpacing: '2px', textTransform: 'uppercase',
  },
  previewBody: { padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' },
  previewVehicle: { display: 'flex', alignItems: 'center', gap: '12px' },
  previewIcon: {
    width: '50px', height: '50px', borderRadius: '12px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    boxShadow: '0 0 15px rgba(0,229,255,0.12)',
  },
  previewName: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#fff', letterSpacing: '0.5px' },
  previewId: { fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Courier New", monospace', marginTop: '2px' },
  previewStatus: {
    marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '5px',
    fontSize: '0.72rem', fontFamily: '"Rajdhani"', fontWeight: 600, color: 'rgba(255,255,255,0.3)',
  },
  previewDot: { width: '7px', height: '7px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)' },
  previewMeta: { display: 'flex', flexDirection: 'column', gap: '8px' },
  previewRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' },
  previewRowLabel: { fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '0.8px' },
  previewRowValue: { fontSize: '0.77rem', color: 'rgba(255,255,255,0.7)', fontFamily: '"Rajdhani"', fontWeight: 600 },
  previewNote: { fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)', fontFamily: '"Inter"', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' },
  // ── Secciones ─────────────────────────────────────────────────────────
  section: {
    background: 'rgba(4,14,42,0.6)', border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '12px', overflow: 'hidden',
    transition: 'border-color 0.2s',
    '&:hover': { borderColor: 'rgba(0,229,255,0.22)' },
  },
  sectionHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 18px', cursor: 'pointer',
    background: 'rgba(0,229,255,0.025)', transition: 'background 0.2s',
    '&:hover': { background: 'rgba(0,229,255,0.05)' },
  },
  sectionLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  sectionIconBox: { width: '34px', height: '34px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sectionTitle: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.88rem', color: '#fff', letterSpacing: '1.5px', textTransform: 'uppercase' },
  sectionSub: { fontSize: '0.65rem', color: 'rgba(255,255,255,0.38)', fontFamily: '"Inter"', marginTop: '1px' },
  sectionBody: { padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '1px solid rgba(0,229,255,0.07)' },
  // ── Campos ───────────────────────────────────────────────────────────
  field: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.6)', borderRadius: '10px', color: '#fff', fontFamily: '"Inter"',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.18)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.4)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF', boxShadow: '0 0 12px rgba(0,229,255,0.1)' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', fontSize: '0.85rem', '&.Mui-focused': { color: '#00E5FF' } },
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.35)' },
    '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.3)', fontFamily: '"Inter"', fontSize: '0.72rem' },
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { fontSize: '18px' },
  },
  fieldRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  // ── Selector de categoría ─────────────────────────────────────────────
  catGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(8, 1fr)',
    gap: '8px',
  },
  catCard: {
    padding: '10px 4px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '10px',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
    cursor: 'pointer', transition: 'all 0.2s',
    '&:hover': { background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.18)' },
  },
  catCardSelected: {
    background: 'rgba(0,229,255,0.08) !important',
    borderColor: 'rgba(0,229,255,0.4) !important',
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 12px rgba(0,229,255,0.1)',
  },
  catIconBox: { width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  catLabel: { fontSize: '0.66rem', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.5px', textAlign: 'center' },
  // ── Misc ─────────────────────────────────────────────────────────────
  checkLabel: {
    '& .MuiFormControlLabel-label': { fontFamily: '"Rajdhani", sans-serif', fontSize: '0.9rem', color: 'rgba(255,255,255,0.65)' },
    '& .MuiCheckbox-root': { color: 'rgba(255,71,87,0.4)', '&.Mui-checked': { color: '#FF4757' } },
  },
  menuPaper: {
    background: '#040E2A !important', border: '1px solid rgba(0,229,255,0.25) !important', color: '#fff !important',
    '& .MuiMenuItem-root': { fontFamily: '"Rajdhani", sans-serif', '&:hover': { background: 'rgba(0,229,255,0.08)' } },
  },
  qrBtn: {
    background: 'rgba(0,229,255,0.06) !important', border: '1px solid rgba(0,229,255,0.2) !important',
    color: '#00E5FF !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important', borderRadius: '10px !important',
    '&:hover': { background: 'rgba(0,229,255,0.12) !important', boxShadow: '0 0 12px rgba(0,229,255,0.1) !important' },
  },
  fileField: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.6)', borderRadius: '10px', color: '#fff',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.18)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.4)' },
    },
  },
  imgPreview: {
    background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(0,229,255,0.15)',
    borderRadius: '10px', padding: '10px', textAlign: 'center',
  },
  unlimitedSwitch: {
    '& .MuiSwitch-switchBase.Mui-checked': {
      color: '#00E5FF',
      '& + .MuiSwitch-track': {
        backgroundColor: 'rgba(0,229,255,0.4)',
      },
    },
    '& .MuiFormControlLabel-label': {
      fontFamily: '"Rajdhani", sans-serif',
      fontSize: '0.85rem',
      color: 'rgba(255,255,255,0.7)',
    },
  },
}));

// ==========================================
// 4. COMPONENTES AUXILIARES
// ==========================================
// ── Contenedor interactivo para cada grupo de campos ──
const Section = ({ icon, iconBg, iconColor, title, subtitle, defaultOpen = false, children, required }) => {
  const { classes } = useStyles();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={classes.section}>
      <div className={classes.sectionHeader} onClick={() => setOpen((v) => !v)}>
        <div className={classes.sectionLeft}>
          <Box className={classes.sectionIconBox} sx={{ background: iconBg }}>
            <Box sx={{ fontSize: '18px', color: iconColor, display: 'flex' }}>{icon}</Box>
          </Box>
          <div>
            <div className={classes.sectionTitle}>
              {title}
              {required && <span style={{ color: '#FF4757', marginLeft: '4px' }}>*</span>}
            </div>
            {subtitle && <div className={classes.sectionSub}>{subtitle}</div>}
          </div>
        </div>
        {open
          ? <ExpandLessIcon style={{ color: 'rgba(0,229,255,0.5)', fontSize: '20px' }} />
          : <ExpandMoreIcon style={{ color: 'rgba(255,255,255,0.25)', fontSize: '20px' }} />}
      </div>
      {open && <div className={classes.sectionBody}>{children}</div>}
    </div>
  );
};

// ── Preview de la card de vehículo ─────────────────────────────────────
const LivePreview = ({ item }) => {
  const { classes } = useStyles();
  const cat = item?.category || 'default';
  const cfg = CAT_MAP[cat] || CAT_MAP.default;
  const { Icon } = cfg;
  return (
    <div className={classes.previewCard}>
      <div className={classes.previewLabel}>⚡ Vista previa en tiempo real</div>
      <div className={classes.previewBody}>
        <div className={classes.previewVehicle}>
          <div
            className={classes.previewIcon}
            style={{ background: cfg.bg, border: `1px solid ${cfg.color}40` }}
          >
            <Icon style={{ fontSize: '24px', color: cfg.color }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className={classes.previewName}>
              {item?.name || <span style={{ opacity: 0.3, fontStyle: 'italic' }}>Nombre del vehículo</span>}
            </div>
            <div className={classes.previewId}>
              {item?.uniqueId || <span style={{ opacity: 0.3 }}>ID del dispositivo</span>}
            </div>
          </div>
          <div className={classes.previewStatus}>
            <div className={classes.previewDot} />
            Nuevo
          </div>
        </div>

        <Divider sx={{ borderColor: 'rgba(0,229,255,0.06)' }} />

        <div className={classes.previewMeta}>
          {[
            { label: 'Categoría', value: cfg.label, color: cfg.color },
            { label: 'Modelo', value: item?.model || '—' },
            { label: 'Teléfono', value: item?.phone || '—' },
            { label: 'Contacto', value: item?.contact || '—' },
          ].map((row) => (
            <div key={row.label} className={classes.previewRow}>
              <div className={classes.previewRowLabel}>{row.label}</div>
              <div className={classes.previewRowValue} style={row.color ? { color: row.color } : {}}>
                {row.value}
              </div>
            </div>
          ))}
        </div>

        <div className={classes.previewNote}>
          Así se verá el vehículo en la lista después de guardarlo
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. REGISTRO PRINCIPAL (DevicePage)
// ==========================================
const DevicePage = () => {
  // --- A. Hooks y Estado Global ---
  const { classes } = useStyles();
  const t = useTranslation();

  const admin = useAdministrator();

  if (!admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'Dispositivo GPS']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2 }} />
          <h2 style={{ fontFamily: '"Rajdhani", sans-serif', color: '#FF4757' }}>ACCESO DENEGADO</h2>
        </div>
      </PageLayout>
    );
  }

  const manager = useManager();
  const user = useSelector((state) => state.session.user);
  
  const isDueno = manager && !admin;

  // --- B. Bloqueo Transversal Antifraude (IDOR) ---
  if (!admin && !isDueno) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedDevice']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            No tenés permiso para crear ni editar Vehículos.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  // --- C. Atributos de Contexto ---
  const commonDeviceAttributes = useCommonDeviceAttributes(t);
  const deviceAttributes = useDeviceAttributes(t);

  const [searchParams] = useSearchParams();
  const uniqueId = searchParams.get('uniqueId');
  const groupId = searchParams.get('groupId');

  // --- D. Estados del Formulario ---
  const [item, setItem] = useState(
    uniqueId || groupId
      ? {
          ...(uniqueId ? { uniqueId } : {}),
          ...(groupId ? { groupId: Number(groupId) } : {}),
        }
      : null
  );
  const [showQr, setShowQr] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  // --- E. Handlers (Manejadores de Interacción) ---
  const handleFileInput = useCatch(useCallback(async (newFile) => {
    setImageFile(newFile);
    if (newFile && item?.id) {
      const response = await fetchOrThrow(`/api/devices/${item.id}/image`, { method: 'POST', body: newFile });
      const text = await response.text();
      setItem((prev) => ({ ...prev, attributes: { ...prev?.attributes, deviceImage: text } }));
    } else if (!newFile) {
      // eslint-disable-next-line no-unused-vars
      const { deviceImage, ...rest } = item?.attributes || {};
      setItem((prev) => ({ ...prev, attributes: rest }));
    }
  }, [item?.id, item?.attributes]));

  const validate = useCallback(() => item && item.name && item.uniqueId, [item]);

  // Lógica segura de Timestamp Max de MySQL (Year 2038 problem)
  const isUnlimited = !item?.expirationTime || item.expirationTime.startsWith('2037-12-31') || item.expirationTime.startsWith('2099-');

  const handleUnlimitedToggle = useCallback((e) => {
    if (e.target.checked) {
      setItem((prev) => ({ ...prev, expirationTime: '2037-12-31T23:59:59.000Z' }));
    } else {
      setItem((prev) => ({ ...prev, expirationTime: new Date().toISOString() }));
    }
  }, []);

  // --- F. Renderizado Visual ---
  return (
    <EditItemView
      endpoint="devices"
      item={item}
      setItem={setItem}
      validate={validate}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedDevice']}
    >
      {item && (
        <div className={classes.pageWrap}>

          {/* ── Header ── */}
          <div className={classes.header}>
            <div className={classes.headerIconWrap}>
              <Box sx={{ fontSize: '28px', color: '#00B4D8', display: 'flex' }}>
                <DirectionsCarIcon fontSize="inherit" />
              </Box>
            </div>
            <div style={{ flex: 1 }}>
              <div className={classes.headerTitle}>
                {item.id ? `Editando: ${item.name}` : 'Registrar Vehículo'}
              </div>
              <div className={classes.headerSub}>
                {item.id
                  ? 'Modificá los datos del vehículo y el dispositivo GPS'
                  : 'Completá los datos para agregar un nuevo vehículo al sistema de monitoreo'}
              </div>
              {item.id && <div className={classes.idChip}>ID #{item.id}</div>}
            </div>
            {item.name && (
              <Chip
                label={`✓ ${item.name}`}
                sx={{
                  background: 'rgba(0,200,83,0.1)', border: '1px solid rgba(0,200,83,0.25)',
                  color: '#00C853', fontFamily: '"Rajdhani"', fontWeight: 700, fontSize: '0.8rem',
                  display: { xs: 'none', sm: 'flex' },
                }}
              />
            )}
          </div>

          {/* ── Dos columnas: formulario + preview ── */}
          <div className={classes.twoCol}>
            {/* Columna izquierda — formulario */}
            <div className={classes.leftCol}>

              {/* ── 1. Identidad ── */}
              <Section
                icon={<BadgeIcon />}
                iconBg="rgba(0,180,216,0.15)"
                iconColor="#00B4D8"
                title="Identificación"
                subtitle="Nombre del vehículo e ID del GPS"
                defaultOpen
                required
              >
                <TextField
                  className={classes.field}
                  fullWidth
                  value={item.name || ''}
                  onChange={(e) => setItem({ ...item, name: e.target.value })}
                  label="Nombre del vehículo *"
                  placeholder="Ej: Camión 01 · Zona Norte"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <DirectionsCarIcon style={{ color: 'rgba(0,180,216,0.6)' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  className={classes.field}
                  fullWidth
                  value={item.uniqueId || ''}
                  onChange={(e) => setItem({ ...item, uniqueId: e.target.value })}
                  label="ID del dispositivo GPS *"
                  placeholder="IMEI / número de serie"
                  helperText={t('deviceIdentifierHelp')}
                  disabled={Boolean(uniqueId)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <WifiIcon style={{ color: 'rgba(0,229,255,0.4)' }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Section>

              {/* ── 2. Categoría visual ── */}
              <Section
                icon={<CategoryIcon />}
                iconBg="rgba(224,64,251,0.1)"
                iconColor="#E040FB"
                title="Tipo de Vehículo"
                subtitle="Seleccioná la categoría para el ícono en el mapa"
                defaultOpen
              >
                <div className={classes.catGrid}>
                  {Object.entries(CAT_MAP).map(([key, cfg]) => {
                    const { Icon, label, color, bg } = cfg;
                    const selected = (item.category || 'default') === key;
                    return (
                      <Tooltip key={key} title={label} placement="top">
                        <div
                          className={`${classes.catCard} ${selected ? classes.catCardSelected : ''}`}
                          onClick={() => setItem({ ...item, category: key })}
                        >
                          <div
                            className={classes.catIconBox}
                            style={{ background: selected ? bg : 'rgba(255,255,255,0.03)' }}
                          >
                            <Icon style={{ fontSize: '22px', color: selected ? color : 'rgba(255,255,255,0.3)' }} />
                          </div>
                          <div
                            className={classes.catLabel}
                            style={{ color: selected ? color : undefined }}
                          >
                            {label}
                          </div>
                          {selected && (
                            <Box sx={{ width: '6px', height: '6px', borderRadius: '50%', background: color, mt: '-2px' }} />
                          )}
                        </div>
                      </Tooltip>
                    );
                  })}
                </div>
              </Section>

              {/* ── 3. Detalles ── */}
              <Section
                icon={<SettingsIcon />}
                iconBg="rgba(0,229,255,0.08)"
                iconColor="#00E5FF"
                title="Detalles del Vehículo"
                subtitle="Grupo, marca, modelo, año y teléfono SIM"
              >
                <SelectField
                  className={classes.field}
                  value={item.groupId}
                  onChange={(e) => setItem({ ...item, groupId: Number(e.target.value) })}
                  endpoint="/api/groups"
                  label="Grupo de flota"
                />
                <div className={classes.fieldRow}>
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={item.attributes?.brand || ''}
                    onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, brand: e.target.value } })}
                    label="Marca"
                    placeholder="Ej: Mercedes-Benz"
                  />
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={item.model || ''}
                    onChange={(e) => setItem({ ...item, model: e.target.value })}
                    label="Modelo"
                    placeholder="Ej: Actros 2548"
                  />
                </div>
                <div className={classes.fieldRow}>
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={item.attributes?.year || ''}
                    onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, year: e.target.value } })}
                    label="Año"
                    placeholder="Ej: 2023"
                  />
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={item.phone || ''}
                    onChange={(e) => setItem({ ...item, phone: e.target.value })}
                    label="Teléfono SIM"
                    placeholder="+54 11 ..."
                    InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon style={{ color: 'rgba(255,255,255,0.25)' }} /></InputAdornment> }}
                  />
                </div>
                <TextField
                  className={classes.field}
                  fullWidth
                  value={item.contact || ''}
                  onChange={(e) => setItem({ ...item, contact: e.target.value })}
                  label="Responsable / Conductor"
                  placeholder="Nombre, email o teléfono del responsable"
                  InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon style={{ color: 'rgba(255,255,255,0.25)' }} /></InputAdornment> }}
                />
              </Section>

              {/* ── 4. Control de acceso ── */}
              <Section
                icon={<CategoryIcon />}
                iconBg="rgba(255,193,7,0.08)"
                iconColor="#FFC107"
                title="Control y Acceso"
                subtitle="Calendario, vencimiento y estado del dispositivo"
              >
                <SelectField
                  className={classes.field}
                  value={item.calendarId}
                  onChange={(e) => setItem({ ...item, calendarId: Number(e.target.value) })}
                  endpoint="/api/calendars"
                  label="Calendario de operación"
                />
                
                <Box sx={{ background: 'rgba(0,10,30,0.4)', p: 2, borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <FormControlLabel
                    className={classes.unlimitedSwitch}
                    control={
                      <Switch
                        checked={isUnlimited}
                        onChange={handleUnlimitedToggle}
                        disabled={!admin}
                        size="small"
                      />
                    }
                    label="Vencimiento Ilimitado"
                    sx={{ mb: isUnlimited ? 0 : 2, width: '100%' }}
                  />
                  {!isUnlimited && (
                    <TextField
                      className={classes.field}
                      fullWidth
                      label="Fecha de vencimiento"
                      type="date"
                      value={item.expirationTime ? item.expirationTime.split('T')[0] : ''}
                      onChange={(e) => setItem({
                        ...item,
                        expirationTime: e.target.value ? new Date(e.target.value).toISOString() : '2037-12-31T23:59:59.000Z',
                      })}
                      disabled={!admin}
                      InputLabelProps={{ shrink: true }}
                    />
                  )}
                </Box>

                <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <FormControlLabel
                    className={classes.checkLabel}
                    control={
                      <Checkbox
                        checked={item.disabled || false}
                        onChange={(e) => setItem({ ...item, disabled: e.target.checked })}
                      />
                    }
                    label="Deshabilitar dispositivo"
                    disabled={!admin}
                  />
                  <Button
                    className={classes.qrBtn}
                    variant="outlined"
                    onClick={() => setShowQr(true)}
                    startIcon={<QrCodeIcon />}
                    size="small"
                  >
                    Código QR
                  </Button>
                </Box>
              </Section>

              {/* ── 6. Atributos avanzados ── */}
              <EditAttributesAccordion
                attributes={item.attributes}
                setAttributes={(attributes) => setItem({ ...item, attributes })}
                definitions={{ ...commonDeviceAttributes, ...deviceAttributes }}
              />
            </div>

            {/* Columna derecha — Live Preview */}
            <LivePreview item={item} />
          </div>
        </div>
      )}
      <QrCodeDialog open={showQr} onClose={() => setShowQr(false)} />
    </EditItemView>
  );
};

export default DevicePage;
