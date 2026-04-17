import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Typography, FormControl, InputLabel, Select, MenuItem as MuiMenuItem,
  FormControlLabel, Checkbox, FormGroup, TextField, Button,
  InputAdornment, IconButton, OutlinedInput, Dialog,
  DialogContent, DialogActions, Divider, Box, Avatar,
  Chip, Switch,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import CachedIcon from '@mui/icons-material/Cached';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import MapIcon from '@mui/icons-material/Map';
import SpeedIcon from '@mui/icons-material/Speed';
import My_LocationIcon from '@mui/icons-material/MyLocation';
import SecurityIcon from '@mui/icons-material/Security';
import TuneIcon from '@mui/icons-material/Tune';
import SaveIcon from '@mui/icons-material/Save';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PhoneIcon from '@mui/icons-material/Phone';
import ViewSidebarIcon from '@mui/icons-material/ViewSidebar';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import { useDispatch, useSelector } from 'react-redux';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import useUserAttributes from '../../../common/attributes/useUserAttributes';
import { sessionActions } from '../../../app/store';
import SelectField from '../../../common/ui/SelectField';
import SettingsMenu from './components/SettingsMenu';
import useCommonUserAttributes from '../../../common/attributes/useCommonUserAttributes';
import { useAdministrator, useRestriction, useManager } from '../../../common/util/permissions';
import { useCatch, useEffectAsync } from '../../../reactHelper';
import useMapStyles from '../../tracking/map/core/useMapStyles';
import { map } from '../../tracking/map/core/MapView';
import PageLayout from '../../../common/ui/PageLayout';
import fetchOrThrow from '../../../common/util/fetchOrThrow';

// ── Estilos ───────────────────────────────────────────────────────────
const useStyles = makeStyles()(() => ({
  root: {
    width: '100%',
    maxWidth: '960px',
    margin: '0 auto',
    padding: '28px 32px 60px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  // ── Header de perfil ─────────────────────────────────────────────
  profileHeader: {
    background: 'linear-gradient(135deg, rgba(0,229,255,0.08) 0%, rgba(0,10,30,0.6) 100%)',
    border: '1px solid rgba(0,229,255,0.2)',
    borderRadius: '16px',
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0, left: 0, right: 0,
      height: '1px',
      background: 'linear-gradient(90deg, transparent, #00E5FF, transparent)',
    },
  },
  avatar: {
    width: '72px !important',
    height: '72px !important',
    background: 'linear-gradient(135deg, #00B4D8 0%, #0077B6 100%) !important',
    border: '2px solid rgba(0,229,255,0.5) !important',
    boxShadow: '0 0 20px rgba(0,229,255,0.25) !important',
    fontSize: '1.8rem !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important',
    flexShrink: '0 !important',
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
  },
  profileName: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '1.4rem',
    color: '#fff',
    letterSpacing: '1px',
    lineHeight: 1.2,
  },
  profileEmail: {
    fontSize: '0.82rem',
    color: 'rgba(255,255,255,0.5)',
    fontFamily: '"Inter", sans-serif',
    marginTop: '3px',
  },
  roleChip: {
    marginTop: '8px',
    height: '22px !important',
    fontSize: '0.65rem !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important',
    letterSpacing: '1px !important',
  },
  // ── Cards de sección ─────────────────────────────────────────────
  section: {
    background: 'rgba(4,14,42,0.6)',
    border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'border-color 0.2s',
    '&:hover': {
      borderColor: 'rgba(0,229,255,0.2)',
    },
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 18px',
    cursor: 'pointer',
    background: 'rgba(0,229,255,0.03)',
    transition: 'background 0.2s',
    '&:hover': { background: 'rgba(0,229,255,0.06)' },
  },
  sectionHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  sectionIcon: {
    width: '34px',
    height: '34px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sectionTitle: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '0.9rem',
    color: '#fff',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  sectionSubtitle: {
    fontSize: '0.68rem',
    color: 'rgba(255,255,255,0.4)',
    fontFamily: '"Inter", sans-serif',
  },
  sectionBody: {
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    borderTop: '1px solid rgba(0,229,255,0.08)',
  },
  // ── Campos ───────────────────────────────────────────────────────
  field: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.5)',
      borderRadius: '8px',
      color: '#fff',
      fontFamily: '"Inter", sans-serif',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.5)' },
      '&.Mui-focused fieldset': {
        borderColor: '#00E5FF',
        boxShadow: '0 0 10px rgba(0,229,255,0.12)',
      },
    },
    '& .MuiInputLabel-root': {
      color: 'rgba(255,255,255,0.45)',
      fontFamily: '"Inter", sans-serif',
      '&.Mui-focused': { color: '#00E5FF' },
    },
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { color: 'rgba(0,229,255,0.6)' },
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.4)' },
  },
  // ── Checkboxes ────────────────────────────────────────────────────
  checkLabel: {
    '& .MuiFormControlLabel-label': {
      fontFamily: '"Rajdhani", sans-serif',
      fontSize: '0.88rem',
      color: 'rgba(255,255,255,0.7)',
    },
    '& .MuiCheckbox-root': {
      color: 'rgba(0,229,255,0.35)',
      '&.Mui-checked': { color: '#00E5FF' },
    },
    '& .Mui-disabled .MuiCheckbox-root': {
      color: 'rgba(255,255,255,0.15)',
    },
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
      fontSize: '0.88rem',
      color: 'rgba(255,255,255,0.7)',
    },
  },
  checkGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '4px 16px',
  },
  // ── Botones ───────────────────────────────────────────────────────
  actionBar: {
    display: 'flex',
    gap: '12px',
    padding: '16px 0 0',
    position: 'sticky',
    bottom: 0,
    background: 'linear-gradient(0deg, rgba(2,8,26,1) 60%, transparent)',
    paddingBottom: '8px',
    zIndex: 5,
  },
  saveBtn: {
    flex: 1,
    background: 'linear-gradient(135deg, #00B4D8 0%, #0077B6 100%) !important',
    color: '#fff !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important',
    letterSpacing: '1px !important',
    borderRadius: '10px !important',
    padding: '10px !important',
    boxShadow: '0 4px 15px rgba(0,180,216,0.3) !important',
    '&:hover': {
      boxShadow: '0 4px 25px rgba(0,229,255,0.4) !important',
    },
    '&:disabled': {
      background: 'rgba(255,255,255,0.08) !important',
      color: 'rgba(255,255,255,0.3) !important',
      boxShadow: 'none !important',
    },
  },
  cancelBtn: {
    flex: 1,
    border: '1px solid rgba(255,255,255,0.15) !important',
    color: 'rgba(255,255,255,0.6) !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important',
    letterSpacing: '1px !important',
    borderRadius: '10px !important',
    padding: '10px !important',
    '&:hover': {
      borderColor: 'rgba(255,255,255,0.35) !important',
      background: 'rgba(255,255,255,0.04) !important',
    },
  },
  deleteBtn: {
    border: '1px solid rgba(255,71,87,0.35) !important',
    color: '#FF4757 !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important',
    letterSpacing: '1px !important',
    borderRadius: '10px !important',
    '&:hover': { background: 'rgba(255,71,87,0.08) !important' },
  },
  menuPaper: {
    background: '#040E2A',
    border: '1px solid rgba(0,229,255,0.3)',
    color: '#fff',
    '& .MuiMenuItem-root': {
      fontFamily: '"Rajdhani", sans-serif',
      '&:hover': { background: 'rgba(0,229,255,0.08)' },
    },
  },
}));

// ── Componente de sección colapsable ─────────────────────────────────
const Section = ({
  icon, iconBg = 'rgba(0,229,255,0.1)', iconColor = '#00E5FF',
  title, subtitle, defaultOpen = false, children,
}) => {
  const { classes } = useStyles();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={classes.section}>
      <div className={classes.sectionHeader} onClick={() => setOpen((v) => !v)}>
        <div className={classes.sectionHeaderLeft}>
          <div className={classes.sectionIcon} style={{ background: iconBg }}>
            <Box sx={{ fontSize: '18px', color: iconColor, display: 'flex', alignItems: 'center' }}>
              {icon}
            </Box>
          </div>
          <div>
            <div className={classes.sectionTitle}>{title}</div>
            {subtitle && <div className={classes.sectionSubtitle}>{subtitle}</div>}
          </div>
        </div>
        {open
          ? <ExpandLessIcon style={{ color: 'rgba(0,229,255,0.5)', fontSize: '20px' }} />
          : <ExpandMoreIcon style={{ color: 'rgba(255,255,255,0.3)', fontSize: '20px' }} />
        }
      </div>
      {open && <div className={classes.sectionBody}>{children}</div>}
    </div>
  );
};

// ── Página principal ─────────────────────────────────────────────────
const UserPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const t = useTranslation();

  const admin = useAdministrator();
  const manager = useManager();
  const fixedEmail = useRestriction('fixedEmail');

  const currentUser = useSelector((state) => state.session.user);
  const registrationEnabled = useSelector((state) => state.session.server.registration);
  const openIdForced = useSelector((state) => state.session.server.openIdForce);
  const totpEnable = useSelector((state) => state.session.server.attributes.totpEnable);
  const totpForce = useSelector((state) => state.session.server.attributes.totpForce);

  const mapStyles = useMapStyles();
  const commonUserAttributes = useCommonUserAttributes(t);
  const userAttributes = useUserAttributes(t);

  const { id } = useParams();
  const [item, setItem] = useState(id === currentUser.id.toString() ? currentUser : null);
  
  // -- Nuevo: Lista de Dueños para asignación --
  const [managers, setManagers] = useState([]);
  const [selectedManagerId, setSelectedManagerId] = useState('');

  // Cargar usuario si no es el propio y la lista de Managers
  useEffectAsync(async () => {
    if (admin && !id) {
      try {
        // Traer todos los usuarios para filtrar a los dueños
        const response = await fetchOrThrow('/api/users');
        const allUsers = await response.json();
        // Un Dueño (Manager) tiene limitCommands = true o algo específico? No, en Traccar el permiso de manager es administrator=false pero actúan como admin de su grupo, o simplemente limitDevices, userLimit > 0. Por practicidad dejaremos elegir a cualquier usuario si no es crear super admin.
        setManagers(allUsers.filter(u => u.id !== currentUser.id && !u.administrator));
      } catch (e) { console.error(e) }
    }

    if (!item) {
      if (id) {
        const response = await fetchOrThrow(`/api/users/${id}`);
        setItem(await response.json());
      } else {
        setItem(admin ? { deviceLimit: -1, expirationTime: null, disabled: false } : { expirationTime: null, disabled: false });
      }
    }
  }, [id, item]);

  const [deleteEmail, setDeleteEmail] = useState('');
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [revokeToken, setRevokeToken] = useState('');

  const [searchParams, setSearchParams] = useSearchParams();
  const attribute = searchParams.get('attribute');

  useEffect(() => {
    if (item && attribute && !item.attributes?.hasOwnProperty(attribute)) {
      setItem({ ...item, attributes: { ...item.attributes, [attribute]: '' } });
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('attribute');
      setSearchParams(newParams, { replace: true });
    }
  }, [item, searchParams, setSearchParams, attribute]);

  const onItemSaved = (result) => {
    if (result.id === currentUser.id) {
      dispatch(sessionActions.updateUser(result));
    }
  };

  const handleSave = useCatch(async () => {
    let url = `/api/users`;
    if (id) url += `/${id}`;
    const response = await fetchOrThrow(url, {
      method: !id ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    const result = await response.json();
    
    // Si se creó un usuario nuevo y se seleccionó un dueño, auto-asignar permisos
    if (!id && selectedManagerId) {
      try {
        await fetchOrThrow('/api/permissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: Number(selectedManagerId), managedUserId: result.id })
        });
      } catch (e) { console.error('Error auto-asignardo dueño', e); }
    }

    if (onItemSaved) onItemSaved(result);
    navigate(-1);
  });

  const handleDelete = useCatch(async () => {
    if (deleteEmail === currentUser.email) {
      setDeleteFailed(false);
      await fetchOrThrow(`/api/users/${currentUser.id}`, { method: 'DELETE' });
      navigate('/login');
      dispatch(sessionActions.updateUser(null));
    } else {
      setDeleteFailed(true);
    }
  });

  const handleGenerateTotp = useCatch(async () => {
    const response = await fetchOrThrow('/api/users/totp', { method: 'POST' });
    setItem({ ...item, totpKey: await response.text() });
  });

  const closeRevokeDialog = () => { setRevokeDialogOpen(false); setRevokeToken(''); };

  const handleRevokeToken = useCatch(async () => {
    await fetchOrThrow('/api/session/token/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token: revokeToken }).toString(),
    });
    closeRevokeDialog();
  });

  const validate = () => item && item.name && item.email && (item.id || item.password) && (admin || !totpForce || item.totpKey);

  // Lógica segura de Timestamp Max de MySQL (Year 2038 problem)
  const isUnlimited = !item?.expirationTime || item.expirationTime.startsWith('2037-12-31') || item.expirationTime.startsWith('2099-');

  const handleUnlimitedToggle = (e) => {
    if (e.target.checked) {
      setItem({ ...item, expirationTime: '2037-12-31T23:59:59.000Z' });
    } else {
      setItem({ ...item, expirationTime: new Date().toISOString() });
    }
  };

  // Rol del usuario
  const getRoleChip = () => {
    if (admin) return { label: 'CREADOR · ADMIN', bg: 'rgba(224,64,251,0.15)', border: '#E040FB66', color: '#E040FB' };
    if (manager) return { label: 'DUEÑO', bg: 'rgba(255,107,53,0.15)', border: '#FF6B3566', color: '#FF6B35' };
    return { label: 'MONITORISTA', bg: 'rgba(0,229,255,0.1)', border: '#00E5FF44', color: '#00E5FF' };
  };
  const role = getRoleChip();

  const initials = item?.name
    ? item.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  // ─── BLOQUEO DIRECTO DE "MI CUENTA" PARA SUB-USUARIOS ───
  if (!manager && !admin && id) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'userTitle']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#fff', fontFamily: '"Rajdhani"' }}>
          <Box sx={{ fontSize: '64px', color: '#FF4757', mb: 2 }}>
            <LockPersonIcon fontSize="inherit" />
          </Box>
          <Typography variant="h4" style={{ color: '#FF4757', fontWeight: 700, marginBottom: '8px', letterSpacing: '2px', textTransform: 'uppercase' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography style={{ color: 'rgba(255,255,255,0.6)', fontFamily: '"Inter"', marginBottom: '24px' }}>
            No podés editar la información de esta cuenta. Solicitalo a tu administrador.
          </Typography>
          <Button 
            variant="outlined" 
            style={{ color: '#00E5FF', borderColor: '#00E5FF', borderRadius: '8px', fontFamily: '"Rajdhani"', fontWeight: 700 }} 
            onClick={() => navigate('/')}
          >
            Volver al Inicio
          </Button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'settingsUser']}>
      {item ? (
        <div className={classes.root}>

          {/* ── Header de Perfil ── */}
          <div className={classes.profileHeader}>
            <Avatar className={classes.avatar}>{initials}</Avatar>
            <div className={classes.profileInfo}>
              <div className={classes.profileName}>{item.name || '—'}</div>
              <div className={classes.profileEmail}>{item.email || ''}</div>
              <Chip
                label={role.label}
                className={classes.roleChip}
                style={{
                  backgroundColor: role.bg,
                  border: `1px solid ${role.border}`,
                  color: role.color,
                }}
              />
            </div>
          </div>

          {/* ── Credenciales ── */}
          <Section
            icon={<PersonIcon />}
            title="Credenciales de Acceso"
            subtitle="Nombre, email y contraseña"
            defaultOpen
          >
            <TextField
              className={classes.field}
              fullWidth
              value={item.name || ''}
              onChange={(e) => setItem({ ...item, name: e.target.value })}
              label="Nombre completo"
              InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon /></InputAdornment> }}
            />
            <TextField
              className={classes.field}
              fullWidth
              value={item.email || ''}
              onChange={(e) => setItem({ ...item, email: e.target.value })}
              label="Email"
              disabled={fixedEmail && item.id === currentUser.id}
              InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon /></InputAdornment> }}
            />
            {!openIdForced && (
              <TextField
                className={classes.field}
                fullWidth
                type="password"
                value={item.password || ''}
                onChange={(e) => setItem({ ...item, password: e.target.value })}
                label="Nueva contraseña"
                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment> }}
              />
            )}
            {totpEnable && (
              <FormControl className={classes.field} fullWidth>
                <InputLabel>{t('loginTotpKey')}</InputLabel>
                <OutlinedInput
                  readOnly
                  label={t('loginTotpKey')}
                  value={item.totpKey || ''}
                  endAdornment={(
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={handleGenerateTotp} style={{ color: '#00E5FF' }}>
                        <CachedIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => setItem({ ...item, totpKey: null })} style={{ color: 'rgba(255,255,255,0.4)' }}>
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  )}
                />
              </FormControl>
            )}
            <TextField
              className={classes.field}
              fullWidth
              value={item.phone || ''}
              onChange={(e) => setItem({ ...item, phone: e.target.value })}
              label="Teléfono / WhatsApp"
              InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon /></InputAdornment> }}
            />
            {/* Si somos Súper Admin y estamos creando un NUEVO usuario, permitimos asignarlo a una Empresa/Dueño */}
            {admin && !id && managers.length > 0 && (
              <FormControl className={classes.field} fullWidth margin="normal">
                <InputLabel id="manager-label">Vincular a Empresa / Dueño (Opcional)</InputLabel>
                <Select
                  labelId="manager-label"
                  label="Vincular a Empresa / Dueño (Opcional)"
                  value={selectedManagerId}
                  onChange={(e) => setSelectedManagerId(e.target.value)}
                  MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                >
                  <MuiMenuItem value="">
                    <em style={{opacity: 0.5}}>— Usuario Independiente (RutaBit Core) —</em>
                  </MuiMenuItem>
                  {managers.map((m) => (
                    <MuiMenuItem key={m.id} value={m.id}>
                      {m.name} ({m.email})
                    </MuiMenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Section>

          {/* ── Preferencias de Mapa ── */}
          <Section
            icon={<MapIcon />}
            iconBg="rgba(0,180,216,0.12)"
            iconColor="#00B4D8"
            title="Preferencias de Mapa"
            subtitle="Estilo, unidades y formato de coordenadas"
          >
            <FormControl className={classes.field} fullWidth size="small">
              <InputLabel>Estilo de mapa predeterminado</InputLabel>
              <Select
                label="Estilo de mapa predeterminado"
                value={item.map || 'locationIqStreets'}
                onChange={(e) => setItem({ ...item, map: e.target.value })}
                MenuProps={{ PaperProps: { className: classes.menuPaper } }}
              >
                {mapStyles.filter((s) => s.available).map((s) => (
                  <MuiMenuItem key={s.id} value={s.id}>{s.title}</MuiMenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl className={classes.field} fullWidth size="small">
              <InputLabel>Velocidad</InputLabel>
              <Select
                label="Velocidad"
                value={(item.attributes?.speedUnit) || 'kn'}
                onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, speedUnit: e.target.value } })}
                MenuProps={{ PaperProps: { className: classes.menuPaper } }}
              >
                <MuiMenuItem value="kn">Nudos (kn)</MuiMenuItem>
                <MuiMenuItem value="kmh">Km/h</MuiMenuItem>
                <MuiMenuItem value="mph">Millas/h (mph)</MuiMenuItem>
              </Select>
            </FormControl>
            <FormControl className={classes.field} fullWidth size="small">
              <InputLabel>Distancia</InputLabel>
              <Select
                label="Distancia"
                value={(item.attributes?.distanceUnit) || 'km'}
                onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, distanceUnit: e.target.value } })}
                MenuProps={{ PaperProps: { className: classes.menuPaper } }}
              >
                <MuiMenuItem value="km">Kilómetros (km)</MuiMenuItem>
                <MuiMenuItem value="mi">Millas (mi)</MuiMenuItem>
                <MuiMenuItem value="nmi">Millas náuticas</MuiMenuItem>
              </Select>
            </FormControl>
            <FormControl className={classes.field} fullWidth size="small">
              <InputLabel>Formato de coordenadas</InputLabel>
              <Select
                label="Formato de coordenadas"
                value={item.coordinateFormat || 'dd'}
                onChange={(e) => setItem({ ...item, coordinateFormat: e.target.value })}
                MenuProps={{ PaperProps: { className: classes.menuPaper } }}
              >
                <MuiMenuItem value="dd">Grados decimales</MuiMenuItem>
                <MuiMenuItem value="ddm">Grados-Minutos decimales</MuiMenuItem>
                <MuiMenuItem value="dms">Grados-Minutos-Segundos</MuiMenuItem>
              </Select>
            </FormControl>
            <SelectField
              className={classes.field}
              value={item.attributes?.timezone}
              onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, timezone: e.target.value } })}
              endpoint="/api/server/timezones"
              keyGetter={(it) => it}
              titleGetter={(it) => it}
              label="Zona horaria"
            />
          </Section>

          {/* ── Ubicación Default ── */}
          <Section
            icon={<My_LocationIcon />}
            iconBg="rgba(0,229,255,0.08)"
            iconColor="#00E5FF"
            title="Ubicación Inicial del Mapa"
            subtitle="Centro de vista al iniciar la app"
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <TextField
                className={classes.field}
                type="number"
                value={item.latitude || 0}
                onChange={(e) => setItem({ ...item, latitude: Number(e.target.value) })}
                label="Latitud"
                size="small"
              />
              <TextField
                className={classes.field}
                type="number"
                value={item.longitude || 0}
                onChange={(e) => setItem({ ...item, longitude: Number(e.target.value) })}
                label="Longitud"
                size="small"
              />
            </div>
            <TextField
              className={classes.field}
              type="number"
              value={item.zoom || 0}
              onChange={(e) => setItem({ ...item, zoom: Number(e.target.value) })}
              label="Zoom inicial"
              size="small"
            />
            <Button
              variant="outlined"
              style={{
                borderColor: 'rgba(0,229,255,0.35)', color: '#00E5FF',
                fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
                letterSpacing: '1px', borderRadius: '8px',
              }}
              onClick={() => {
                const { lng, lat } = map.getCenter();
                setItem({
                  ...item,
                  latitude: Number(lat.toFixed(6)),
                  longitude: Number(lng.toFixed(6)),
                  zoom: Number(map.getZoom().toFixed(1)),
                });
              }}
            >
              Usar posición actual del mapa
            </Button>
          </Section>

          {/* ── Permisos (solo manager+) ── */}
          {manager && (
            <>
              <Section
                icon={<SecurityIcon />}
                iconBg="rgba(255,107,53,0.1)"
                iconColor="#FF6B35"
                title="Permisos y Restricciones"
                subtitle="Límites y accesos del usuario"
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <Box sx={{ background: 'rgba(0,10,30,0.4)', p: 2, borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <FormControlLabel
                      className={classes.unlimitedSwitch}
                      control={
                        <Switch
                          checked={isUnlimited}
                          onChange={handleUnlimitedToggle}
                          disabled={!manager}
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
                        disabled={!manager}
                        InputLabelProps={{ shrink: true }}
                      />
                    )}
                  </Box>
                  <TextField
                    className={classes.field}
                    type="number"
                    size="small"
                    value={item.deviceLimit || 0}
                    onChange={(e) => setItem({ ...item, deviceLimit: Number(e.target.value) })}
                    label="Límite de dispositivos"
                    disabled={!admin}
                  />
                  {admin && (
                    <TextField
                      className={classes.field}
                      type="number"
                      size="small"
                      value={item.userLimit || 0}
                      onChange={(e) => setItem({ ...item, userLimit: Number(e.target.value) })}
                      label="Límite de usuarios"
                    />
                  )}
                </div>
                <Divider sx={{ borderColor: 'rgba(0,229,255,0.08)' }} />
                <FormGroup className={classes.checkGrid}>
                  {admin && (
                    <FormControlLabel
                      className={classes.checkLabel}
                      control={<Checkbox checked={item.administrator || false} onChange={(e) => setItem({ ...item, administrator: e.target.checked })} />}
                      label="SÚPER ADMIN RUTABIT (Acceso Global Total)"
                      sx={{
                        '& .MuiTypography-root': {
                          color: '#00E5FF',
                          fontWeight: 700,
                          textShadow: '0 0 10px rgba(0,229,255,0.5)',
                        }
                      }}
                    />
                  )}
                  <FormControlLabel
                    className={classes.checkLabel}
                    control={<Checkbox checked={item.disabled || false} onChange={(e) => setItem({ ...item, disabled: e.target.checked })} />}
                    label="Cuenta deshabilitada"
                    disabled={!manager}
                  />
                  <FormControlLabel
                    className={classes.checkLabel}
                    control={<Checkbox checked={item.readonly || false} onChange={(e) => setItem({ ...item, readonly: e.target.checked })} />}
                    label="Solo lectura (Monitorista)"
                    disabled={!manager}
                  />
                  <FormControlLabel
                    className={classes.checkLabel}
                    control={<Checkbox checked={item.deviceReadonly || false} onChange={(e) => setItem({ ...item, deviceReadonly: e.target.checked })} />}
                    label="No puede editar dispositivos"
                    disabled={!manager}
                  />
                  <FormControlLabel
                    className={classes.checkLabel}
                    control={<Checkbox checked={item.limitCommands || false} onChange={(e) => setItem({ ...item, limitCommands: e.target.checked })} />}
                    label="Comandos limitados"
                    disabled={!manager}
                  />
                  <FormControlLabel
                    className={classes.checkLabel}
                    control={<Checkbox checked={item.disableReports || false} onChange={(e) => setItem({ ...item, disableReports: e.target.checked })} />}
                    label="Sin acceso a reportes"
                    disabled={!manager}
                  />
                </FormGroup>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setRevokeDialogOpen(true)}
                  style={{
                    borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.5)',
                    fontFamily: '"Rajdhani", sans-serif', letterSpacing: '1px',
                    borderRadius: '8px', alignSelf: 'flex-start',
                  }}
                >
                  Revocar token de acceso
                </Button>
              </Section>

              {/* ── Panel de Accesos del Sidebar ── */}
              <Section
                icon={<ViewSidebarIcon />}
                iconBg="rgba(255,171,0,0.1)"
                iconColor="#FFAB00"
                title="Accesos del Sidebar (Módulos)"
                subtitle="Controla qué botones ve este perfil en su menú"
              >
                {(() => {
                  const access = item.attributes?.sidebarAccess || [
                    'map', 'devices', 'events', 'history', 'reports',
                    'geofences', 'corridor', 'calculator', 'drivers', 'maintenances', 'alerts',
                    'subusers', 'users', 'settings'
                  ];

                  const toggleAccess = (key) => {
                    const newAccess = access.includes(key)
                      ? access.filter(k => k !== key)
                      : [...access, key];
                    setItem({ ...item, attributes: { ...item.attributes, sidebarAccess: newAccess } });
                  };

                  const toggleGroup = (keys) => {
                    const allSelected = keys.every(k => access.includes(k));
                    let newAccess = [...access];
                    if (allSelected) {
                      newAccess = newAccess.filter(k => !keys.includes(k));
                    } else {
                      keys.forEach(k => { if (!newAccess.includes(k)) newAccess.push(k); });
                    }
                    setItem({ ...item, attributes: { ...item.attributes, sidebarAccess: newAccess } });
                  };

                  const renderGroup = (title, keysMap) => {
                    const keys = Object.keys(keysMap);
                    const allSelected = keys.every(k => access.includes(k));
                    const someSelected = keys.some(k => access.includes(k)) && !allSelected;

                    return (
                      <Box sx={{ mb: 2, background: 'rgba(5, 17, 48, 0.4)', borderRadius: '8px', border: '1px solid rgba(0, 229, 255, 0.1)', overflow: 'hidden' }}>
                        <Box sx={{ px: 2, py: 1, background: 'rgba(0, 229, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Typography variant="subtitle2" sx={{ fontFamily: '"Rajdhani", sans-serif', color: '#00E5FF', fontWeight: 700, letterSpacing: '1px' }}>
                            {title}
                          </Typography>
                          <FormControlLabel
                            control={<Checkbox checked={allSelected} indeterminate={someSelected} onChange={() => toggleGroup(keys)} size="small" />}
                            label={<Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>Todo</Typography>}
                          />
                        </Box>
                        <FormGroup sx={{ px: 2, py: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px' }}>
                          {Object.entries(keysMap).map(([k, label]) => (
                            <FormControlLabel
                              key={k}
                              control={<Checkbox checked={access.includes(k)} onChange={() => toggleAccess(k)} size="small" />}
                              label={<Typography sx={{ fontSize: '0.8rem', color: '#fff' }}>{label}</Typography>}
                            />
                          ))}
                        </FormGroup>
                      </Box>
                    );
                  };

                  return (
                    <Box sx={{ width: '100%', mt: 1 }}>
                      {renderGroup('MONITOREO', {
                        map: 'Mapa', devices: 'Gestor de Vehículos (Crear/Editar)', events: 'Eventos', history: 'Historial', reports: 'Reportes'
                      })}
                      {renderGroup('LOGÍSTICA / OP.', {
                        geofences: 'Geocercas', corridor: 'Rutas', calculator: 'Cotizador', drivers: 'Choferes', maintenances: 'Mantenimiento', alerts: 'Alertas/Notif.'
                      })}
                      {renderGroup('CONFIGURACIÓN', {
                        subusers: 'Sub-Usuarios', users: 'Usuarios', settings: 'Configuración'
                      })}
                    </Box>
                  );
                })()}
              </Section>
            </>
          )}

          {/* ── Atributos personalizados ── */}
          {admin && (
            <Section
              icon={<TuneIcon />}
              iconBg="rgba(224,64,251,0.1)"
              iconColor="#E040FB"
              title="Atributos Personalizados"
              subtitle="Solo visible para administradores"
            >
              <EditAttributesAccordion
                attributes={item.attributes}
                setAttributes={(attributes) => setItem({ ...item, attributes })}
                definitions={{ ...commonUserAttributes, ...userAttributes }}
                focusAttribute={attribute}
              />
            </Section>
          )}

          {/* ── Eliminar cuenta ── */}
          {registrationEnabled && item.id === currentUser.id && !manager && (
            <Section
              icon={<DeleteForeverIcon />}
              iconBg="rgba(255,71,87,0.1)"
              iconColor="#FF4757"
              title="Eliminar Cuenta"
              subtitle="Acción irreversible"
            >
              <Typography style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', fontFamily: '"Inter"' }}>
                Ingresá tu email para confirmar. Esta acción no se puede deshacer.
              </Typography>
              <TextField
                className={classes.field}
                fullWidth
                value={deleteEmail}
                onChange={(e) => setDeleteEmail(e.target.value)}
                label="Confirmá tu email"
                error={deleteFailed}
                helperText={deleteFailed ? 'El email no coincide' : ''}
              />
              <Button
                className={classes.deleteBtn}
                variant="outlined"
                onClick={handleDelete}
                startIcon={<DeleteForeverIcon />}
              >
                Eliminar mi cuenta
              </Button>
            </Section>
          )}

          {/* ── Barra de acciones ── */}
          <div className={classes.actionBar}>
            <Button className={classes.cancelBtn} variant="outlined" onClick={() => navigate(-1)}>
              Cancelar
            </Button>
            <Button
              className={classes.saveBtn}
              variant="contained"
              onClick={handleSave}
              disabled={!validate()}
              startIcon={<SaveIcon />}
            >
              Guardar Cambios
            </Button>
          </div>
        </div>
      ) : (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'rgba(255,255,255,0.3)' }}>
          <Typography>Cargando perfil...</Typography>
        </Box>
      )}

      {/* ── Dialog de Revocar Token ── */}
      <Dialog
        open={revokeDialogOpen}
        onClose={closeRevokeDialog}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          style: {
            background: 'linear-gradient(135deg, #04152A 0%, #020818 100%)',
            border: '1px solid rgba(0,229,255,0.25)',
            borderRadius: '12px',
          },
        }}
      >
        <DialogContent>
          <Typography style={{ fontFamily: '"Rajdhani"', fontWeight: 700, color: '#00E5FF', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Revocar Token de Acceso
          </Typography>
          <TextField
            className={classes.field}
            value={revokeToken}
            onChange={(e) => setRevokeToken(e.target.value)}
            label="Token"
            autoFocus
            fullWidth
          />
        </DialogContent>
        <DialogActions sx={{ padding: '12px 20px' }}>
          <Button onClick={closeRevokeDialog} style={{ color: 'rgba(255,255,255,0.5)', fontFamily: '"Rajdhani"' }}>
            Cancelar
          </Button>
          <Button
            onClick={handleRevokeToken}
            disabled={!revokeToken}
            variant="contained"
            style={{ background: 'linear-gradient(135deg, #00B4D8, #0077B6)', fontFamily: '"Rajdhani"', fontWeight: 700 }}
          >
            Revocar
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default UserPage;
