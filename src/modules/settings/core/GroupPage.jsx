// ==========================================
// 1. IMPORTACIONES
// ==========================================
import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import {
  TextField, Box, Button, Divider, InputAdornment,
  Chip, FormControl, InputLabel, Select, MenuItem as MuiMenuItem,
  Tooltip,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import BusinessIcon from '@mui/icons-material/Business';
import BadgeIcon from '@mui/icons-material/Badge';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LanguageIcon from '@mui/icons-material/Language';
import PersonIcon from '@mui/icons-material/Person';
import PeopleIcon from '@mui/icons-material/People';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import FolderIcon from '@mui/icons-material/Folder';
import NoteIcon from '@mui/icons-material/Note';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PauseCircleIcon from '@mui/icons-material/PauseCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import { useNavigate } from 'react-router-dom';
import EditItemView from './components/EditItemView';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import SelectField from '../../../common/ui/SelectField';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';
import useCommonDeviceAttributes from '../../../common/attributes/useCommonDeviceAttributes';
import useGroupAttributes from '../../../common/attributes/useGroupAttributes';
import { useCatch } from '../../../reactHelper';
import { useAdministrator } from '../../../common/util/permissions';
import { groupsActions } from '../../../app/store';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import PageLayout from '../../../common/ui/PageLayout';
import { Typography } from '@mui/material';
import fetchOrThrow from '../../../common/util/fetchOrThrow';

// ==========================================
// 2. CONFIGURACIÓN BÁSICA (Planes y Estados)
// ==========================================
const PLANS = [
  { key: 'personal',    label: 'Personal',      color: '#00C853', desc: 'Hasta 3 vehículos' },
  { key: 'profesional', label: 'Profesional',   color: '#00B4D8', desc: 'Hasta 5 vehículos' },
  { key: 'flotas',      label: 'Flotas',        color: '#FF6B35', desc: 'Ilimitado' },
];

const ACCOUNT_STATUS = [
  { key: 'active',    label: 'Activa',    color: '#00C853', icon: CheckCircleIcon },
  { key: 'suspended', label: 'Suspendida', color: '#FFC107', icon: PauseCircleIcon },
  { key: 'cancelled', label: 'Cancelada', color: '#FF4757', icon: CancelIcon },
];

// ==========================================
// 3. AUXILIARES DE DISEÑO
// ==========================================
const PALETTE = ['#00B4D8','#E040FB','#FF6B35','#00C853','#FFC107','#FF4757','#0091EA','#00BFA5','#AA00FF','#FF6D00'];
const avatarColor = (name = '') => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return PALETTE[Math.abs(h) % PALETTE.length];
};
const initials = (name = '') => name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';

// ==========================================
// 4. ESTILOS GLOBALES (TSS React)
// ==========================================
const useStyles = makeStyles()(() => ({
  wrap: {
    width: '100%', padding: '20px 24px 80px',
    display: 'flex', flexDirection: 'column', gap: '16px',
  },
  // ── Header ───────────────────────────────────────────────────────────
  header: {
    background: 'linear-gradient(135deg, rgba(0,180,216,0.09) 0%, rgba(0,10,30,0.9) 100%)',
    border: '1px solid rgba(0,180,216,0.2)', borderRadius: '16px',
    padding: '22px 28px', display: 'flex', alignItems: 'center', gap: '20px',
    position: 'relative', overflow: 'hidden',
    '&::before': {
      content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
      background: 'linear-gradient(90deg, transparent, #00B4D8 40%, #FF6B35 60%, transparent)',
    },
  },
  avatarLarge: {
    width: '70px', height: '70px', borderRadius: '18px', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '1px',
    boxShadow: '0 0 24px rgba(0,0,0,0.3)',
    transition: 'all 0.3s',
  },
  headerTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 800, fontSize: '1.6rem',
    color: '#fff', letterSpacing: '2px',
    background: 'linear-gradient(135deg, #fff 30%, #00B4D8)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  headerSub: { fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', marginTop: '4px' },
  idChip: {
    background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.2)',
    color: '#00B4D8', fontFamily: '"Courier New"', fontSize: '0.72rem',
    padding: '2px 10px', borderRadius: '20px', alignSelf: 'flex-start', marginTop: '6px',
  },
  // ── Layout dos columnas ───────────────────────────────────────────────
  cols: {
    display: 'grid', gridTemplateColumns: '1fr 360px', gap: '16px', alignItems: 'start',
    '@media (max-width:860px)': { gridTemplateColumns: '1fr' },
  },
  leftCol: { display: 'flex', flexDirection: 'column', gap: '14px' },
  // ── Sección colapsable ────────────────────────────────────────────────
  section: {
    background: 'rgba(4,14,42,0.65)', border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '12px', overflow: 'hidden', transition: 'border-color 0.2s',
    '&:hover': { borderColor: 'rgba(0,229,255,0.22)' },
  },
  sectionHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '13px 18px', cursor: 'pointer',
    background: 'rgba(0,229,255,0.025)', transition: 'background 0.2s',
    '&:hover': { background: 'rgba(0,229,255,0.05)' },
  },
  sectionLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  sIconBox: { width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sTitle: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.86rem', color: '#fff', letterSpacing: '1.5px', textTransform: 'uppercase' },
  sSub: { fontSize: '0.63rem', color: 'rgba(255,255,255,0.35)', fontFamily: '"Inter"', marginTop: '1px' },
  sBody: { padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid rgba(0,229,255,0.07)' },
  // ── Campos ───────────────────────────────────────────────────────────
  field: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.6)', borderRadius: '10px', color: '#fff', fontFamily: '"Inter"',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.18)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.4)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF', boxShadow: '0 0 12px rgba(0,229,255,0.08)' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', fontSize: '0.85rem', '&.Mui-focused': { color: '#00E5FF' } },
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.35)' },
    '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.28)', fontFamily: '"Inter"', fontSize: '0.7rem' },
  },
  twoFields: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  menuPaper: {
    background: '#040E2A !important', border: '1px solid rgba(0,229,255,0.2) !important', borderRadius: '10px !important',
    '& .MuiMenuItem-root': { fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, color: '#fff', '&:hover': { background: 'rgba(0,229,255,0.08)' } },
  },
  // ── Plan selector ─────────────────────────────────────────────────────
  planGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' },
  planCard: {
    padding: '10px 14px', borderRadius: '10px', cursor: 'pointer',
    border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)',
    transition: 'all 0.2s', display: 'flex', flexDirection: 'column', gap: '2px',
    '&:hover': { background: 'rgba(255,255,255,0.05)' },
  },
  planLabel: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.9rem' },
  planDesc: { fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"' },
  planDot: { width: '8px', height: '8px', borderRadius: '50%', marginTop: '4px' },
  // ── Status selector ────────────────────────────────────────────────────
  statusRow: { display: 'flex', gap: '8px' },
  statusChip: {
    padding: '6px 14px', borderRadius: '20px', cursor: 'pointer',
    border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.82rem',
    color: 'rgba(255,255,255,0.5)', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '5px',
    '&:hover': { background: 'rgba(255,255,255,0.05)' },
  },
  // ── Sidebar card ──────────────────────────────────────────────────────
  sideCard: {
    background: 'rgba(4,14,42,0.75)', border: '1px solid rgba(0,229,255,0.13)',
    borderRadius: '14px', overflow: 'hidden',
    position: 'sticky', top: '20px',
  },
  sideLabel: {
    background: 'rgba(0,229,255,0.04)', borderBottom: '1px solid rgba(0,229,255,0.08)',
    padding: '10px 16px',
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.7rem', fontWeight: 700,
    color: 'rgba(0,229,255,0.6)', letterSpacing: '2px', textTransform: 'uppercase',
  },
  sideBody: { padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' },
  previewAvatar: {
    width: '64px', height: '64px', borderRadius: '16px', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 800, fontSize: '1.3rem',
    margin: '0 auto',
  },
  previewName: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#fff', textAlign: 'center' },
  previewSub: { fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontFamily: '"Inter"', textAlign: 'center' },
  infoRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '6px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)',
  },
  infoLabel: { fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '0.8px' },
  infoValue: { fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)', fontFamily: '"Rajdhani"', fontWeight: 600, maxWidth: '160px', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  noteBox: {
    background: 'rgba(255,193,7,0.05)', border: '1px solid rgba(255,193,7,0.15)',
    borderRadius: '8px', padding: '8px 12px',
    fontSize: '0.7rem', color: 'rgba(255,193,7,0.7)', fontFamily: '"Inter"', lineHeight: 1.5,
  },
}));

// ==========================================
// 5. COMPONENTES DE ESTRUCTURA
// ==========================================
// ── Contenedor colapsable para formularios ──
const Section = ({ icon, iconBg, iconColor, title, subtitle, defaultOpen = false, required, children }) => {
  const { classes } = useStyles();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={classes.section}>
      <div className={classes.sectionHeader} onClick={() => setOpen((v) => !v)}>
        <div className={classes.sectionLeft}>
          <Box className={classes.sIconBox} sx={{ background: iconBg }}>
            <Box sx={{ fontSize: '17px', color: iconColor, display: 'flex' }}>{icon}</Box>
          </Box>
          <div>
            <div className={classes.sTitle}>
              {title}
              {required && <span style={{ color: '#FF4757', marginLeft: '4px' }}>*</span>}
            </div>
            {subtitle && <div className={classes.sSub}>{subtitle}</div>}
          </div>
        </div>
        {open
          ? <ExpandLessIcon style={{ color: 'rgba(0,229,255,0.5)', fontSize: '19px' }} />
          : <ExpandMoreIcon style={{ color: 'rgba(255,255,255,0.22)', fontSize: '19px' }} />}
      </div>
      {open && <div className={classes.sBody}>{children}</div>}
    </div>
  );
};

// ==========================================
// 6. COMPONENTE DE VISTA PREVIA
// ==========================================
// ── Tarjeta flotante con resumen dinámico ──
const PreviewCard = ({ item }) => {
  const { classes } = useStyles();
  const color = avatarColor(item?.name || '');
  const plan = PLANS.find((p) => p.key === (item?.attributes?.plan)) || PLANS.find(p => p.key === 'flotas');
  const status = ACCOUNT_STATUS.find((s) => s.key === (item?.attributes?.accountStatus)) || ACCOUNT_STATUS[0];
  const StatusIcon = status.icon;

  return (
    <div className={classes.sideCard}>
      <div className={classes.sideLabel}>⚡ Vista previa de la empresa</div>
      <div className={classes.sideBody}>
        {/* Avatar grande */}
        <div
          className={classes.previewAvatar}
          style={{ background: `${color}18`, border: `2px solid ${color}35`, color }}
        >
          {initials(item?.name || '')}
        </div>

        <div>
          <div className={classes.previewName}>
            {item?.name || <span style={{ opacity: 0.3, fontStyle: 'italic', fontWeight: 400 }}>Nombre de la empresa</span>}
          </div>
          <div className={classes.previewSub}>
            {item?.attributes?.cuit ? `CUIT: ${item.attributes.cuit}` : 'Sin CUIT cargado'}
          </div>
        </div>

        {/* Plan + Estado en una fila */}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <Chip
            label={plan.label}
            size="small"
            sx={{
              background: `${plan.color}12`, border: `1px solid ${plan.color}30`,
              color: plan.color, fontFamily: '"Rajdhani"', fontWeight: 700, fontSize: '0.72rem',
            }}
          />
          <Chip
            icon={<StatusIcon style={{ fontSize: '13px !important', color: status.color }} />}
            label={status.label}
            size="small"
            sx={{
              background: `${status.color}10`, border: `1px solid ${status.color}25`,
              color: status.color, fontFamily: '"Rajdhani"', fontWeight: 700, fontSize: '0.72rem',
              '& .MuiChip-icon': { color: `${status.color} !important`, ml: '4px' },
            }}
          />
        </Box>

        <Divider sx={{ borderColor: 'rgba(0,229,255,0.07)' }} />

        {/* Datos clave */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {[
            { label: 'Responsable', value: item?.attributes?.contactName },
            { label: 'Email', value: item?.attributes?.contactEmail },
            { label: 'Teléfono', value: item?.attributes?.contactPhone },
            { label: 'Ciudad', value: item?.attributes?.city },
            { label: 'Límite vehículos', value: item?.attributes?.vehicleLimit ? `${item.attributes.vehicleLimit} unidades` : null },
            { label: 'Vencimiento', value: item?.attributes?.contractEnd ? new Date(item.attributes.contractEnd).toLocaleDateString('es-AR') : null },
          ].filter((r) => r.value).map((r) => (
            <div key={r.label} className={classes.infoRow}>
              <span className={classes.infoLabel}>{r.label}</span>
              <span className={classes.infoValue}>{r.value}</span>
            </div>
          ))}
        </div>

        {item?.attributes?.internalNotes && (
          <div className={classes.noteBox}>
            📋 {item.attributes.internalNotes}
          </div>
        )}

        <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.18)', textAlign: 'center', fontFamily: '"Inter"' }}>
          Así aparecerá la empresa en el sistema
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 7. REGISTRO PRINCIPAL (GroupPage)
// ==========================================
const GroupPage = () => {
  // --- A. Hooks y Estado Global ---
  const { classes } = useStyles();
  const dispatch = useDispatch();
  // const navigate = useNavigate(); // Reservado si decide usarse luego o se quitará
  const t = useTranslation();
  const admin = useAdministrator();

  // --- B. Bloqueo Transversal Antifraude (IDOR) ---
  if (!admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'Empresa']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            La creación y edición de Empresas es de acceso exclusivo para el Administrador Mayor.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  // --- C. Local States & Atributos ---
  const commonDeviceAttributes = useCommonDeviceAttributes(t);
  const groupAttributes = useGroupAttributes(t);

  const [item, setItem] = useState();

  // --- D. Handlers y Validaciones (Optimizados con useCallback) ---
  const onItemSaved = useCatch(useCallback(async (savedGroup) => {
    const response = await fetchOrThrow('/api/groups');
    dispatch(groupsActions.refresh(await response.json()));

    // Cascada: Actualizar accountStatus de todos los sub-usuarios vinculados a esta empresa
    if (savedGroup?.id && savedGroup?.attributes) {
      const status = savedGroup.attributes.accountStatus || 'active';
      try {
        const usersRes = await fetchOrThrow('/api/users');
        const allUsers = await usersRes.json();
        
        // Usuarios vinculados por el atributo en Sub-Usuarios (Fuerzo Number para evitar bugs string/int)
        let affectedUsers = allUsers.filter(u => Number(u.attributes?.groupId) === Number(savedGroup.id));

        // Usuarios vinculados de manera NATIVA (Ej: El dueño / manager)
        try {
          const linkedRes = await fetchOrThrow(`/api/users?groupId=${savedGroup.id}`);
          if (linkedRes.ok) {
            const nativeUsers = await linkedRes.json();
            // Agregar los nativos al array de afectados sin duplicados
            for (const n of nativeUsers) {
              if (!affectedUsers.find(u => u.id === n.id)) {
                affectedUsers.push(n);
              }
            }
          }
        } catch(e) { /* Ignorar si falla la api nativa */ }

        for (const u of affectedUsers) {
          if (u.attributes?.accountStatus !== status) {
            const updatedUser = { ...u, attributes: { ...u.attributes, accountStatus: status } };
            // Actualizar a nivel sistema cada cuenta dependiente o nativa para que la vea App.jsx
            await fetchOrThrow(`/api/users/${u.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updatedUser),
            });
          }
        }
      } catch (err) {
        console.error('Error al cascada de accountStatus a sub-usuarios', err);
      }
    }
  }, [dispatch]));

  const validate = useCallback(() => item && item.name, [item]);
  
  const setAttr = useCallback((key, val) => {
    setItem((prev) => ({ ...prev, attributes: { ...(prev?.attributes || {}), [key]: val } }));
  }, []);
  
  const attr = useCallback((key) => item?.attributes?.[key] || '', [item?.attributes]);

  // --- E. Renderizado Visual ---
  return (
    <EditItemView
      endpoint="groups"
      item={item}
      setItem={setItem}
      validate={validate}
      onItemSaved={onItemSaved}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'Empresa']}
    >
      {item && (
        <div className={classes.wrap}>

          {/* ── Header ── */}
          <div className={classes.header}>
            <div
              className={classes.avatarLarge}
              style={{ background: `${avatarColor(item.name || '')}1A`, border: `2px solid ${avatarColor(item.name || '')}40`, color: avatarColor(item.name || '') }}
            >
              {initials(item.name || '')}
            </div>
            <div style={{ flex: 1 }}>
              <div className={classes.headerTitle}>
                {item.id ? `Editando: ${item.name}` : 'Registrar Nueva Empresa'}
              </div>
              <div className={classes.headerSub}>
                {item.id
                  ? 'Actualizá los datos del cliente y su configuración de servicio'
                  : 'Completá la información del cliente para incorporarlo al sistema RutaBit'}
              </div>
              {item.id && <div className={classes.idChip}>Empresa #{item.id}</div>}
            </div>
            {item.attributes?.accountStatus && (
              (() => {
                const st = ACCOUNT_STATUS.find((s) => s.key === item.attributes.accountStatus);
                const StIcon = st?.icon;
                return st ? (
                  <Chip
                    icon={StIcon ? <StIcon style={{ fontSize: '14px', color: st.color }} /> : null}
                    label={st.label}
                    sx={{
                      background: `${st.color}12`, border: `1px solid ${st.color}30`,
                      color: st.color, fontFamily: '"Rajdhani"', fontWeight: 700,
                      '& .MuiChip-icon': { color: `${st.color} !important`, ml: '4px' },
                      display: { xs: 'none', md: 'flex' },
                    }}
                  />
                ) : null;
              })()
            )}
          </div>

          {/* ── Dos columnas ── */}
          <div className={classes.cols}>
            <div className={classes.leftCol}>

              {/* 1 ── Identificación */}
              <Section
                icon={<BusinessIcon />}
                iconBg="rgba(0,180,216,0.15)"
                iconColor="#00B4D8"
                title="Datos de la Empresa"
                subtitle="Razón social, CUIT y rubro"
                defaultOpen
                required
              >
                <TextField
                  className={classes.field}
                  fullWidth
                  value={item.name || ''}
                  onChange={(e) => setItem({ ...item, name: e.target.value })}
                  label="Razón social / Nombre de empresa *"
                  placeholder="Ej: Transportes García S.A."
                  InputProps={{ startAdornment: <InputAdornment position="start"><BusinessIcon style={{ color: 'rgba(0,180,216,0.5)', fontSize: '18px' }} /></InputAdornment> }}
                />
                <div className={classes.twoFields}>
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={attr('cuit')}
                    onChange={(e) => setAttr('cuit', e.target.value)}
                    label="CUIT"
                    placeholder="20-12345678-9"
                    InputProps={{ startAdornment: <InputAdornment position="start"><BadgeIcon style={{ color: 'rgba(255,255,255,0.2)', fontSize: '18px' }} /></InputAdornment> }}
                  />
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={attr('industry')}
                    onChange={(e) => setAttr('industry', e.target.value)}
                    label="Rubro"
                    placeholder="Transporte, Construcción..."
                  />
                </div>
                <div className={classes.twoFields}>
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={attr('city')}
                    onChange={(e) => setAttr('city', e.target.value)}
                    label="Ciudad"
                    InputProps={{ startAdornment: <InputAdornment position="start"><LocationOnIcon style={{ color: 'rgba(255,255,255,0.2)', fontSize: '18px' }} /></InputAdornment> }}
                  />
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={attr('province')}
                    onChange={(e) => setAttr('province', e.target.value)}
                    label="Provincia"
                  />
                </div>
                <SelectField
                  className={classes.field}
                  value={item.groupId}
                  onChange={(e) => setItem({ ...item, groupId: Number(e.target.value) })}
                  endpoint="/api/groups"
                  label="Grupo padre (si aplica)"
                />
              </Section>

              {/* 2 ── Contacto */}
              <Section
                icon={<PersonIcon />}
                iconBg="rgba(224,64,251,0.12)"
                iconColor="#E040FB"
                title="Contacto Responsable"
                subtitle="Persona de referencia de la empresa"
              >
                <TextField
                  className={classes.field}
                  fullWidth
                  value={attr('contactName')}
                  onChange={(e) => setAttr('contactName', e.target.value)}
                  label="Nombre del responsable"
                  placeholder="Ej: Carlos García"
                  InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon style={{ color: 'rgba(224,64,251,0.4)', fontSize: '18px' }} /></InputAdornment> }}
                />
                <div className={classes.twoFields}>
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={attr('contactEmail')}
                    onChange={(e) => setAttr('contactEmail', e.target.value)}
                    label="Email de contacto"
                    type="email"
                    InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon style={{ color: 'rgba(255,255,255,0.2)', fontSize: '18px' }} /></InputAdornment> }}
                  />
                  <TextField
                    className={classes.field}
                    fullWidth
                    value={attr('contactPhone')}
                    onChange={(e) => setAttr('contactPhone', e.target.value)}
                    label="Teléfono"
                    InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon style={{ color: 'rgba(255,255,255,0.2)', fontSize: '18px' }} /></InputAdornment> }}
                  />
                </div>
                <TextField
                  className={classes.field}
                  fullWidth
                  value={attr('website')}
                  onChange={(e) => setAttr('website', e.target.value)}
                  label="Sitio web"
                  placeholder="https://..."
                  InputProps={{ startAdornment: <InputAdornment position="start"><LanguageIcon style={{ color: 'rgba(255,255,255,0.2)', fontSize: '18px' }} /></InputAdornment> }}
                />
              </Section>

              {/* 3 ── Plan de servicio */}
              <Section
                icon={<AttachMoneyIcon />}
                iconBg="rgba(0,200,83,0.1)"
                iconColor="#00C853"
                title="Plan de Servicio"
                subtitle="Tipo de contrato y límites de la cuenta"
              >
                {/* Selector visual de plan */}
                <div>
                  <Box sx={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '1px', mb: '8px' }}>
                    Plan contratado
                  </Box>
                  <div className={classes.planGrid}>
                    {PLANS.map((plan) => {
                      const selected = attr('plan') === plan.key || (!attr('plan') && plan.key === 'flotas');
                      return (
                        <div
                          key={plan.key}
                          className={classes.planCard}
                          onClick={() => setAttr('plan', plan.key)}
                          style={selected ? {
                            background: `${plan.color}10`,
                            borderColor: `${plan.color}40`,
                          } : {}}
                        >
                          <div className={classes.planLabel} style={{ color: selected ? plan.color : '#fff' }}>
                            {plan.label}
                          </div>
                          <div className={classes.planDesc}>{plan.desc}</div>
                          {selected && <div className={classes.planDot} style={{ background: plan.color }} />}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className={classes.twoFields}>
                  <TextField
                    className={classes.field}
                    fullWidth
                    type="number"
                    value={attr('vehicleLimit')}
                    onChange={(e) => setAttr('vehicleLimit', e.target.value)}
                    label="Límite de vehículos"
                    helperText="0 = ilimitado"
                    InputProps={{ startAdornment: <InputAdornment position="start"><DirectionsCarIcon style={{ color: 'rgba(255,255,255,0.2)', fontSize: '18px' }} /></InputAdornment> }}
                  />
                  <TextField
                    className={classes.field}
                    fullWidth
                    type="date"
                    value={attr('contractEnd') || ''}
                    onChange={(e) => setAttr('contractEnd', e.target.value)}
                    label="Vencimiento del contrato"
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><CalendarTodayIcon style={{ color: 'rgba(255,255,255,0.2)', fontSize: '18px' }} /></InputAdornment> }}
                  />
                </div>

                {/* Estado de la cuenta */}
                <div>
                  <Box sx={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '1px', mb: '8px' }}>
                    Estado de la cuenta
                  </Box>
                  <div className={classes.statusRow}>
                    {ACCOUNT_STATUS.map((st) => {
                      const selected = (attr('accountStatus') || 'active') === st.key;
                      const StIcon = st.icon;
                      return (
                        <div
                          key={st.key}
                          className={classes.statusChip}
                          onClick={() => setAttr('accountStatus', st.key)}
                          style={selected ? {
                            background: `${st.color}12`,
                            borderColor: `${st.color}40`,
                            color: st.color,
                          } : {}}
                        >
                          <StIcon style={{ fontSize: '15px' }} />
                          {st.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Section>

              {/* 4 ── Notas internas */}
              <Section
                icon={<NoteIcon />}
                iconBg="rgba(255,193,7,0.08)"
                iconColor="#FFC107"
                title="Notas Internas"
                subtitle="Información privada del equipo RutaBit (no visible al cliente)"
              >
                <TextField
                  className={classes.field}
                  fullWidth
                  multiline
                  rows={4}
                  value={attr('internalNotes')}
                  onChange={(e) => setAttr('internalNotes', e.target.value)}
                  label="Notas del equipo"
                  placeholder="Ej: Cliente paga cada mes 15, pedir factura por mail. Contactar a Carlos para soporte..."
                />
              </Section>

              {/* 5 ── Usuarios de la Empresa */}
              {item.id && (
                <Section
                  icon={<PeopleIcon />}
                  iconBg="rgba(140,158,255,0.15)"
                  iconColor="#8C9EFF"
                  title="Gestión de Sub-Usuarios"
                  subtitle="Cuentas con acceso a la plataforma para esta empresa"
                  defaultOpen
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(140,158,255,0.03)', border: '1px solid rgba(140,158,255,0.15)', borderRadius: '10px', p: 2 }}>
                    <div>
                      <div style={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.95rem', color: '#fff' }}>
                        Usuarios de {item.name || 'la empresa'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', marginTop: '4px' }}>
                        Administrá los accesos, contraseñas y permisos (Monitoreo, Logística, etc.) desde el panel de Sub-Usuarios.
                      </div>
                    </div>
                    <Button
                      variant="contained"
                      sx={{
                        background: 'linear-gradient(135deg, #8C9EFF, #536DFE) !important',
                        fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '0.5px',
                        borderRadius: '8px', whiteSpace: 'nowrap',
                      }}
                      startIcon={<GroupAddIcon />}
                      onClick={() => navigate('/settings/subusers')}
                    >
                      Ir a Gestionar Usuarios
                    </Button>
                  </Box>
                </Section>
              )}

              {/* 6 ── Atributos técnicos */}
              <EditAttributesAccordion
                attributes={item.attributes}
                setAttributes={(attributes) => setItem({ ...item, attributes })}
                definitions={{ ...commonDeviceAttributes, ...groupAttributes }}
              />
            </div>

            {/* Columna derecha — Preview */}
            <PreviewCard item={item} />
          </div>
        </div>
      )}
    </EditItemView>
  );
};

export default GroupPage;
