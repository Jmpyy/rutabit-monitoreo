import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box, Button, TextField, MenuItem, Select, FormControl, InputLabel,
  Chip, IconButton, Tooltip, Divider, InputAdornment, CircularProgress,
  FormControlLabel, Checkbox, Typography, FormGroup
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import GroupIcon from '@mui/icons-material/Group';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import { useCatch, useEffectAsync } from '../../../reactHelper';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import { useAdministrator, useManager } from '../../../common/util/permissions';

// ── Módulos de acceso agrupados (Para display en lista) ───────────────
const MODULE_GROUPS = {
  MONITOREO: ['map', 'devices', 'events', 'history', 'reports'],
  LOGISTICA: ['geofences', 'corridor', 'calculator', 'drivers', 'maintenances', 'alerts'],
  CONFIG: ['subusers', 'users', 'settings'],
};

const useStyles = makeStyles()(() => ({
  cyberRoot: {
    padding: '24px',
    backgroundColor: '#020510',
    minHeight: '100%',
    position: 'relative',
    '&::before': {
      content: '""', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0,
    }
  },
  cyberContainer: {
    position: 'relative', zIndex: 1, maxWidth: '1200px', margin: '0 auto',
    display: 'flex', flexDirection: 'column', gap: '24px',
  },
  // ── Header Cyberpunk ────────────────────────────────────────────────
  cyberHeaderBox: {
    background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.1) 0%, rgba(5, 17, 48, 0.8) 100%)',
    backdropFilter: 'blur(12px)', border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '12px', padding: '24px', display: 'flex', alignItems: 'center', gap: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  headerIconGlow: {
    width: '60px', height: '60px', borderRadius: '12px',
    background: 'rgba(0, 229, 255, 0.15)', border: '1px solid rgba(0, 229, 255, 0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00E5FF',
    boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)', flexShrink: 0,
  },
  titlePre: { fontFamily: '"Rajdhani", sans-serif', color: '#00E5FF', letterSpacing: '2px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' },
  titleMain: { fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '1px', textShadow: '0 2px 10px rgba(0,0,0,0.5)' },
  
  // ── Layout ──────────────────────────────────────────────────────────
  twoCol: {
    display: 'grid', gridTemplateColumns: '1fr 420px', gap: '24px', alignItems: 'start',
  },
  // ── Paneles de Cristal (Create & List) ──────────────────────────────
  cyberCard: {
    background: 'rgba(5, 17, 48, 0.5)', backdropFilter: 'blur(12px)',
    border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '12px', overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column',
  },
  panelHeader: {
    display: 'flex', alignItems: 'center', gap: '10px', padding: '16px 20px',
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)', background: 'rgba(0, 229, 255, 0.03)',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1rem',
    color: '#00E5FF', letterSpacing: '1px', textTransform: 'uppercase', justifyContent: 'space-between'
  },
  panelBody: { padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' },
  
  // ── Formularios ──────────────────────────────────────────────────────
  field: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0, 10, 30, 0.4)', borderRadius: '8px', color: '#fff', fontFamily: '"Inter", sans-serif',
      '& fieldset': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&:hover fieldset': { borderColor: 'rgba(0, 229, 255, 0.5)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF', boxShadow: '0 0 10px rgba(0,229,255,0.2)' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600 },
    '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
    '& .MuiSelect-icon': { color: '#00E5FF' },
  },
  emailRow: { display: 'flex', gap: '0', alignItems: 'stretch' },
  emailUser: {
    flex: 1,
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0, 10, 30, 0.4)', borderRadius: '8px 0 0 8px', color: '#fff',
      '& fieldset': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
    },
  },
  emailDomain: {
    background: 'rgba(0, 229, 255, 0.05)', border: '1px solid rgba(0, 229, 255, 0.2)',
    borderLeft: 'none', borderRadius: '0 8px 8px 0', padding: '0 14px',
    display: 'flex', alignItems: 'center', fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700, fontSize: '0.9rem', color: '#00E5FF', whiteSpace: 'nowrap',
  },
  label: {
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontFamily: '"Rajdhani", sans-serif',
    textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px', fontWeight: 600
  },
  
  // ── Lista de Módulos (Create Panel) ─────────────────────────────────
  moduleGrid: { display: 'flex', flexDirection: 'column', gap: '8px' },
  moduleCard: {
    display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px',
    borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)',
    background: 'rgba(0, 10, 30, 0.3)', cursor: 'pointer', transition: 'all 0.2s',
    '&:hover': { background: 'rgba(0, 229, 255, 0.05)' },
  },
  moduleActive: {
    background: 'rgba(0, 229, 255, 0.08) !important',
    borderColor: 'rgba(0, 229, 255, 0.4) !important',
    boxShadow: '0 0 15px rgba(0,229,255,0.1)'
  },
  moduleIcon: { width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  moduleLabel: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.95rem', color: '#fff' },
  moduleDesc: { fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', fontFamily: '"Inter"', marginTop: '2px' },
  
  createBtn: {
    background: 'rgba(0, 229, 255, 0.1) !important', border: '1px solid rgba(0, 229, 255, 0.5) !important',
    color: '#00E5FF !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important', borderRadius: '8px !important',
    padding: '12px !important', boxShadow: '0 4px 15px rgba(0,229,255,0.15) !important',
    '&:hover': { background: 'rgba(0, 229, 255, 0.2) !important', boxShadow: '0 6px 25px rgba(0,229,255,0.3) !important' },
    '&:disabled': { opacity: '0.4 !important', borderColor: 'rgba(255,255,255,0.1)', color: '#aaa !important' }
  },
  
  // ── Lista de sub-usuarios ─────────────────────────────────────────────
  listPanel: {
    background: 'rgba(5, 17, 48, 0.5)', backdropFilter: 'blur(12px)',
    border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '12px', overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column',
  },
  listHeader: {
    display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'space-between',
    padding: '16px 20px', borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
    background: 'rgba(0, 229, 255, 0.03)',
  },
  listHeaderTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1rem',
    color: '#00E5FF', letterSpacing: '1px', textTransform: 'uppercase',
  },
  searchField: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0, 10, 30, 0.4)', borderRadius: '8px', color: '#fff',
      fontSize: '0.82rem', height: '34px',
      '& fieldset': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF', boxShadow: '0 0 10px rgba(0,229,255,0.2)' },
    },
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { fontSize: '16px', color: '#00E5FF' },
  },
  userCard: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '16px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    transition: 'background 0.15s',
    '&:hover': { background: 'rgba(0, 229, 255, 0.05)' },
    '&:last-child': { borderBottom: 'none' },
  },
  userAvatar: {
    width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.1rem',
    border: '1px solid rgba(255,255,255,0.1) !important'
  },
  userName: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1rem', color: '#fff', letterSpacing: '0.5px' },
  userEmail: { fontSize: '0.75rem', color: 'rgba(0,229,255,0.7)', fontFamily: '"Fira Code", monospace', marginTop: '2px' },
  userModules: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' },
  moduleBadge: {
    padding: '2px 8px', borderRadius: '4px', fontSize: '0.65rem', border: '1px solid rgba(255,255,255,0.1)',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '0.5px',
  },
  cardActions: { marginLeft: 'auto', display: 'flex', gap: '4px' },
  actionBtn: { color: 'rgba(255,255,255,0.4) !important', '&:hover': { color: '#00E5FF !important', background: 'rgba(0,229,255,0.1) !important' } },
  deleteBtn: { color: 'rgba(255,71,87,0.5) !important', '&:hover': { color: '#FF0055 !important', background: 'rgba(255,0,85,0.1) !important' } },
  emptyList: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
    padding: '50px 20px', color: 'rgba(255,255,255,0.3)',
    fontFamily: '"Rajdhani", sans-serif', fontSize: '1rem',
  },
  checkLabel: {
    '& .MuiFormControlLabel-label': { fontFamily: '"Rajdhani", sans-serif', fontSize: '0.9rem', color: '#fff', letterSpacing: '0.5px' },
    '& .MuiCheckbox-root': { color: 'rgba(0,229,255,0.4)', '&.Mui-checked': { color: '#00E5FF', textShadow: '0 0 10px #00E5FF' } },
  },
}));

// ── Iniciales del avatar ──────────────────────────────────────────────
const initials = (name) => (name || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const avatarColor = (str) => {
  const colors = ['#00B4D8', '#E040FB', '#FF6B35', '#00C853', '#FFC107', '#FF4757'];
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return colors[Math.abs(h) % colors.length];
};

const SubUsersPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();

  // Grupos disponibles del usuario actual (para generar el dominio del email)
  const groups = useSelector((state) => state.groups.items);
  const groupList = Object.values(groups);

  // ── Estado formulario ──────────────────────────────────────────────
  const [name, setName] = useState('');
  const [emailUser, setEmailUser] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sidebarAccess, setSidebarAccess] = useState([
    'map', 'devices', 'events', 'history', 'reports',
    'geofences', 'corridor', 'calculator', 'drivers', 'maintenances', 'alerts',
    'subusers', 'users', 'settings'
  ]);
  const [creating, setCreating] = useState(false);

  // ── Estado lista ───────────────────────────────────────────────────
  const [subUsers, setSubUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [search, setSearch] = useState('');
  const [ts, setTs] = useState(Date.now());

  // Dominio generado automáticamente del grupo seleccionado
  const groupName = groupList.find((g) => g.id === selectedGroup)?.name || '';
  const domain = groupName
    ? `@${groupName.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '')}.rutabit.com`
    : '@empresa.rutabit.com';
  const fullEmail = emailUser ? `${emailUser}${domain}` : '';

  // Carga sub-usuarios existentes
  useEffectAsync(async () => {
    setLoadingUsers(true);
    try {
      const res = await fetchOrThrow('/api/users');
      const all = await res.json();
      // Filtra solo los que tienen email con dominio rutabit.com
      setSubUsers(all.filter((u) => u.email?.endsWith('.rutabit.com')));
    } finally {
      setLoadingUsers(false);
    }
  }, [ts]);

  const handleCreate = useCatch(async () => {
    if (!name || !emailUser || !selectedGroup || !password) return;
    setCreating(true);
    try {
      const payload = {
        name,
        email: fullEmail,
        password,
        attributes: {
          sidebarAccess,
          groupId: selectedGroup,
        },
      };
      await fetchOrThrow('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      // Limpiar formulario
      setName('');
      setEmailUser('');
      setPassword('');
      setSidebarAccess([
        'map', 'devices', 'events', 'history', 'reports',
        'geofences', 'corridor', 'calculator', 'drivers', 'maintenances', 'alerts',
        'subusers', 'users', 'settings'
      ]);
      setTs(Date.now());
    } finally {
      setCreating(false);
    }
  });

  const handleDelete = useCatch(async (id) => {
    if (!window.confirm('¿Eliminar este sub-usuario?')) return;
    await fetchOrThrow(`/api/users/${id}`, { method: 'DELETE' });
    setTs(Date.now());
  });

  const filteredUsers = subUsers.filter((u) => {
    const kw = search.toLowerCase();
    return !kw || u.name?.toLowerCase().includes(kw) || u.email?.toLowerCase().includes(kw);
  });

  const canCreate = name && emailUser && selectedGroup && password && sidebarAccess.length > 0;

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'Sub-Usuarios']}>
      <div className={classes.cyberRoot}>

        {/* ── Header ── */}
        <div className={classes.cyberContainer}>
          <div className={classes.cyberHeaderBox}>
            <div className={classes.headerIconGlow}>
              <Box sx={{ fontSize: '32px', display: 'flex' }}><GroupIcon fontSize="inherit" /></Box>
            </div>
            <div>
              <div className={classes.titlePre}>GESTIÓN DE ACCESOS</div>
              <div className={classes.titleMain}>SUB-USUARIOS DE LA FLOTA</div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontFamily: '"Inter", sans-serif', fontSize: '0.85rem', marginTop: '4px' }}>
                Creá cuentas para tu equipo con acceso limitado a módulos específicos. El email se genera automáticamente según el grupo.
              </div>
            </div>
            <Box sx={{ ml: 'auto', textAlign: 'right', display: { xs: 'none', md: 'block' } }}>
              <Box sx={{ fontFamily: '"Rajdhani"', fontWeight: 700, fontSize: '1.8rem', color: '#00E5FF', lineHeight: 1 }}>{subUsers.length}</Box>
              <Box sx={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '1px' }}>Activos</Box>
            </Box>
          </div>

        {/* ── Dos columnas ── */}
        <div className={classes.twoCol}>

          {/* IZQUIERDA — Lista de sub-usuarios */}
          <div className={classes.listPanel}>
            <div className={classes.listHeader}>
              <span className={classes.listHeaderTitle}>👥 Equipo actual</span>
              <TextField
                className={classes.searchField}
                size="small"
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
              />
            </div>

            {loadingUsers ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress size={24} sx={{ color: '#00E5FF' }} /></Box>
            ) : filteredUsers.length === 0 ? (
              <div className={classes.emptyList}>
                <GroupIcon style={{ fontSize: '40px' }} />
                <span>{search ? `Sin resultados para "${search}"` : 'Aún no creaste sub-usuarios'}</span>
              </div>
            ) : (
              filteredUsers.map((user) => {
                const color = avatarColor(user.name || '');
                const userAccess = user.attributes?.sidebarAccess || [];
                
                // Determinar qué grandes categorías tiene asignadas para los badges visuales
                const hasMon = MODULE_GROUPS.MONITOREO.some(k => userAccess.includes(k));
                const hasLog = MODULE_GROUPS.LOGISTICA.some(k => userAccess.includes(k));
                const hasConf = MODULE_GROUPS.CONFIG.some(k => userAccess.includes(k));

                return (
                  <div key={user.id} className={classes.userCard}>
                    <div className={classes.userAvatar} style={{ background: `${color}22`, border: `1px solid ${color}44`, color }}>
                      {initials(user.name)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className={classes.userName}>{user.name}</div>
                      <div className={classes.userEmail}>{user.email}</div>
                      <div className={classes.userModules}>
                        {hasMon && <span className={classes.moduleBadge} style={{ background: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>Monitoreo</span>}
                        {hasLog && <span className={classes.moduleBadge} style={{ background: 'rgba(255,107,53,0.1)', color: '#FF6B35' }}>Logística</span>}
                        {hasConf && <span className={classes.moduleBadge} style={{ background: 'rgba(224,64,251,0.1)', color: '#E040FB' }}>Sistema</span>}
                        {userAccess.length > 0 && (
                          <span className={classes.moduleBadge} style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.7)', border: 'none' }}>
                            {userAccess.length} ítems
                          </span>
                        )}
                      </div>
                    </div>
                    <div className={classes.cardActions}>
                      <Tooltip title="Editar">
                        <IconButton size="small" className={classes.actionBtn} onClick={() => navigate(`/settings/user/${user.id}`)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar">
                        <IconButton size="small" className={classes.deleteBtn} onClick={() => handleDelete(user.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* DERECHA — Formulario de creación */}
          <div className={classes.cyberCard}>
            <div className={classes.panelHeader}>
              <Box display="flex" alignItems="center" gap="10px">
                <PersonAddIcon style={{ fontSize: '18px' }} />
                Crear nuevo sub-usuario
              </Box>
            </div>
            <div className={classes.panelBody}>

              {/* Nombre */}
              <TextField
                className={classes.field}
                fullWidth
                size="small"
                label="Nombre completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Juan García"
              />

              {/* Grupo — define el dominio del email */}
              <FormControl className={classes.field} fullWidth size="small">
                <InputLabel>Empresa / Grupo</InputLabel>
                <Select
                  label="Empresa / Grupo"
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                >
                  {groupList.map((g) => (
                    <MenuItem key={g.id} value={g.id}>{g.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Email con dominio automático */}
              <div>
                <div className={classes.label}>Email de acceso</div>
                <div className={classes.emailRow}>
                  <TextField
                    className={classes.emailUser}
                    size="small"
                    placeholder="nombre.apellido"
                    value={emailUser}
                    onChange={(e) => setEmailUser(e.target.value.toLowerCase().replace(/\s/g, '.'))}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><EmailIcon style={{ fontSize: '16px', color: 'rgba(0,229,255,0.4)' }} /></InputAdornment>,
                    }}
                  />
                  <div className={classes.emailDomain}>{domain}</div>
                </div>
                {fullEmail && (
                  <Box sx={{ mt: '6px', fontSize: '0.7rem', color: '#00C853', fontFamily: '"Courier New"', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircleIcon style={{ fontSize: '13px' }} />
                    {fullEmail}
                  </Box>
                )}
              </div>

              {/* Contraseña */}
              <TextField
                className={classes.field}
                fullWidth
                size="small"
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><LockIcon style={{ fontSize: '16px', color: 'rgba(255,255,255,0.3)' }} /></InputAdornment>,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowPassword((v) => !v)} edge="end" style={{ color: 'rgba(255,255,255,0.3)' }}>
                        {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Divider sx={{ borderColor: 'rgba(0,229,255,0.06)' }} />

              {/* Módulos de acceso */}
              <div>
                <div className={classes.label}>Accesos del Sidebar (Módulos)</div>
                <Box sx={{ width: '100%', mt: 1 }}>
                  {(() => {
                    const toggleAccess = (key) => {
                      const newAccess = sidebarAccess.includes(key) 
                        ? sidebarAccess.filter(k => k !== key) 
                        : [...sidebarAccess, key];
                      setSidebarAccess(newAccess);
                    };

                    const toggleGroup = (keys) => {
                      const allSelected = keys.every(k => sidebarAccess.includes(k));
                      let newAccess = [...sidebarAccess];
                      if (allSelected) {
                        newAccess = newAccess.filter(k => !keys.includes(k));
                      } else {
                        keys.forEach(k => { if (!newAccess.includes(k)) newAccess.push(k); });
                      }
                      setSidebarAccess(newAccess);
                    };

                    const renderGroup = (title, keysMap) => {
                      const keys = Object.keys(keysMap);
                      const allSelected = keys.every(k => sidebarAccess.includes(k));
                      const someSelected = keys.some(k => sidebarAccess.includes(k)) && !allSelected;

                      return (
                        <Box sx={{ mb: 1.5, background: 'rgba(0, 10, 30, 0.4)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                          <Box sx={{ px: 2, py: 1, background: 'rgba(0, 229, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography variant="subtitle2" sx={{ fontFamily: '"Rajdhani", sans-serif', color: '#00E5FF', fontWeight: 700, letterSpacing: '1px' }}>
                              {title}
                            </Typography>
                            <FormControlLabel
                              control={<Checkbox checked={allSelected} indeterminate={someSelected} onChange={() => toggleGroup(keys)} size="small" />}
                              label={<Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', fontFamily: '"Inter"' }}>Todo</Typography>}
                              sx={{ mr: 0, '& .MuiCheckbox-root': { color: 'rgba(0,229,255,0.4)', p: '4px', '&.Mui-checked': { color: '#00E5FF' } } }}
                            />
                          </Box>
                          <FormGroup sx={{ px: 2, py: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0px 8px' }}>
                            {Object.entries(keysMap).map(([k, label]) => (
                              <FormControlLabel
                                key={k}
                                control={<Checkbox checked={sidebarAccess.includes(k)} onChange={() => toggleAccess(k)} size="small" />}
                                label={<Typography sx={{ fontSize: '0.75rem', color: '#fff', fontFamily: '"Inter"' }}>{label}</Typography>}
                                sx={{ '& .MuiCheckbox-root': { color: 'rgba(0,229,255,0.3)', p: '4px', '&.Mui-checked': { color: '#00E5FF' } } }}
                              />
                            ))}
                          </FormGroup>
                        </Box>
                      );
                    };

                    return (
                      <>
                        {renderGroup('MONITOREO', { map: 'Mapa en Vivo', devices: 'Panel de Estado', events: 'Eventos', history: 'Historial', reports: 'Reportes' })}
                        {renderGroup('LOGÍSTICA', { geofences: 'Geocercas', corridor: 'Rutas', calculator: 'Cotizador', drivers: 'Choferes', maintenances: 'Mantenimiento', alerts: 'Alertas/Notif.' })}
                        {renderGroup('CONFIGURACIÓN', { subusers: 'Sub-Usuarios', users: 'Usuarios', settings: 'Ajustes' })}
                      </>
                    );
                  })()}
                </Box>
              </div>

              <Button
                className={classes.createBtn}
                fullWidth
                variant="contained"
                startIcon={creating ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : <PersonAddIcon />}
                onClick={handleCreate}
                disabled={!canCreate || creating}
              >
                {creating ? 'Creando...' : 'Crear Sub-Usuario'}
              </Button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </PageLayout>
  );
};

export default SubUsersPage;
