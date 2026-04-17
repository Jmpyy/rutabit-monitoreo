import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box, TextField, InputAdornment, Button, IconButton, Tooltip,
  Chip, Divider, CircularProgress, Menu, MenuItem, Select,
  FormControl, InputLabel, Badge, Typography,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LinkIcon from '@mui/icons-material/Link';
import PublishIcon from '@mui/icons-material/Publish';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PeopleIcon from '@mui/icons-material/People';
import SortIcon from '@mui/icons-material/Sort';
import BusinessIcon from '@mui/icons-material/Business';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DashboardIcon from '@mui/icons-material/Dashboard';
import FilterListIcon from '@mui/icons-material/FilterList';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import { useEffectAsync, useCatch } from '../../../reactHelper';
import { useDispatch } from 'react-redux';
import { groupsActions } from '../../../app/store';
import { useAdministrator, useRestriction } from '../../../common/util/permissions';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import LockPersonIcon from '@mui/icons-material/LockPerson';

// ── Colores de avatar por inicial ─────────────────────────────────────
const AVATAR_PALETTE = [
  '#00B4D8', '#E040FB', '#FF6B35', '#00C853',
  '#FFC107', '#FF4757', '#0091EA', '#00BFA5',
  '#AA00FF', '#FF6D00', '#2979FF', '#00E676',
];
const avatarColor = (name = '') => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
};
const initials = (name = '') => name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';

const useStyles = makeStyles()(() => ({
  root: {
    width: '100%',
    padding: '0',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  // ── Top bar compacta ─────────────────────────────────────────────────
  topBar: {
    background: 'rgba(4,14,42,0.95)',
    borderBottom: '1px solid rgba(0,229,255,0.1)',
    padding: '12px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: 0,
    flexWrap: 'wrap',
  },
  titleBox: {
    display: 'flex', alignItems: 'center', gap: '10px', marginRight: '8px',
  },
  titleText: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 800, fontSize: '1.1rem',
    color: '#fff', letterSpacing: '1.5px', whiteSpace: 'nowrap',
  },
  countBadge: {
    background: 'rgba(0,180,216,0.15)', border: '1px solid rgba(0,180,216,0.3)',
    color: '#00B4D8', borderRadius: '20px', padding: '1px 10px',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.8rem',
  },
  searchField: {
    flex: 1, minWidth: '180px', maxWidth: '360px',
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.7)', borderRadius: '8px', color: '#fff', height: '36px',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.15)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.35)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
    },
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { fontSize: '18px', color: 'rgba(0,229,255,0.45)' },
    '& input': { fontFamily: '"Inter"', fontSize: '0.83rem', padding: '0 8px' },
  },
  sortSelect: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.7)', borderRadius: '8px', color: '#fff', height: '36px',
      fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, fontSize: '0.82rem',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.15)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.35)' },
    },
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.4)' },
  },
  addBtn: {
    background: 'linear-gradient(135deg, #00B4D8 0%, #0077B6 100%) !important',
    color: '#fff !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important',
    borderRadius: '8px !important', height: '36px !important', whiteSpace: 'nowrap',
    boxShadow: '0 2px 10px rgba(0,180,216,0.25) !important',
    '&:hover': { boxShadow: '0 2px 18px rgba(0,229,255,0.35) !important' },
  },
  // ── Stats bar ────────────────────────────────────────────────────────
  statsBar: {
    display: 'flex', gap: '1px',
    borderBottom: '1px solid rgba(0,229,255,0.08)',
    flexShrink: 0,
  },
  statItem: {
    flex: 1, padding: '8px 20px',
    background: 'rgba(4,14,42,0.8)',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    borderRight: '1px solid rgba(0,229,255,0.06)',
    '&:last-child': { borderRight: 'none' },
  },
  statNum: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 800, fontSize: '1.3rem', lineHeight: 1,
    background: 'linear-gradient(135deg, #00E5FF, #00B4D8)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  statLabel: { fontSize: '0.6rem', color: 'rgba(255,255,255,0.35)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '2px' },
  // ── Lista virtual de empresas ─────────────────────────────────────────
  listArea: {
    flex: 1, overflow: 'auto',
    // scrollbar cyberpunk
    '&::-webkit-scrollbar': { width: '6px' },
    '&::-webkit-scrollbar-track': { background: 'rgba(0,0,0,0.2)' },
    '&::-webkit-scrollbar-thumb': { background: 'rgba(0,229,255,0.2)', borderRadius: '3px' },
    '&::-webkit-scrollbar-thumb:hover': { background: 'rgba(0,229,255,0.4)' },
  },
  // ── Fila de empresa ───────────────────────────────────────────────────
  row: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '10px 24px', borderBottom: '1px solid rgba(0,229,255,0.05)',
    transition: 'all 0.15s', cursor: 'default',
    '&:hover': { background: 'rgba(0,229,255,0.035)' },
  },
  avatar: {
    width: '42px', height: '42px', borderRadius: '10px', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 800, fontSize: '1rem',
    letterSpacing: '0.5px',
  },
  rowName: {
    flex: 1, minWidth: 0,
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.97rem',
    color: '#fff', letterSpacing: '0.3px',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  rowMeta: {
    display: 'flex', gap: '16px', alignItems: 'center', flexShrink: 0,
  },
  editBtn: {
    background: 'rgba(0,180,216,0.06) !important',
    border: '1px solid rgba(0,180,216,0.25) !important',
    color: '#00B4D8 !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', fontSize: '0.72rem !important',
    letterSpacing: '0.8px !important', padding: '3px 12px !important',
    borderRadius: '6px !important', flexShrink: 0,
    '&:hover': {
      background: 'rgba(0,180,216,0.14) !important',
      borderColor: '#00B4D8 !important',
      boxShadow: '0 0 10px rgba(0,180,216,0.15) !important',
    },
  },
  metaItem: {
    display: 'flex', alignItems: 'center', gap: '4px',
    fontSize: '0.72rem', color: 'rgba(255,255,255,0.38)',
    fontFamily: '"Rajdhani"', fontWeight: 600,
  },
  rowId: {
    fontSize: '0.62rem', color: 'rgba(255,255,255,0.2)',
    fontFamily: '"Courier New", monospace',
    minWidth: '40px', textAlign: 'right',
  },
  rowActions: {
    display: 'flex', gap: '2px',
    opacity: 0.7,
    transition: 'opacity 0.15s',
    flexShrink: 0,
    '&:hover': { opacity: 1 },
  },
  actionBtn: {
    color: 'rgba(0,229,255,0.4) !important', width: '30px !important', height: '30px !important',
    '&:hover': { color: '#00E5FF !important', background: 'rgba(0,229,255,0.08) !important' },
  },
  deleteBtn: {
    color: 'rgba(255,71,87,0.3) !important', width: '30px !important', height: '30px !important',
    '&:hover': { color: '#FF4757 !important', background: 'rgba(255,71,87,0.08) !important' },
  },
  // ── Estado vacío ──────────────────────────────────────────────────────
  emptyState: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
    padding: '60px 20px', color: 'rgba(255,255,255,0.2)',
    fontFamily: '"Rajdhani", sans-serif', fontSize: '1rem',
  },
  // ── Loading skeleton ──────────────────────────────────────────────────
  shimmerRow: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '10px 24px', borderBottom: '1px solid rgba(0,229,255,0.05)',
    animation: '$shimmer 1.4s infinite',
  },
  '@keyframes shimmer': {
    '0%': { opacity: 0.6 }, '50%': { opacity: 0.3 }, '100%': { opacity: 0.6 },
  },
  shimmerAvatar: { width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(0,229,255,0.06)' },
  shimmerName: { height: '14px', borderRadius: '4px', background: 'rgba(0,229,255,0.05)' },
  // ── Menú contextual ───────────────────────────────────────────────────
  contextMenu: {
    '& .MuiPaper-root': {
      background: '#040E2A !important', border: '1px solid rgba(0,229,255,0.2) !important',
      borderRadius: '10px !important', minWidth: '160px',
    },
    '& .MuiMenuItem-root': {
      fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, fontSize: '0.88rem',
      color: 'rgba(255,255,255,0.75)', gap: '8px',
      '&:hover': { background: 'rgba(0,229,255,0.08)', color: '#fff' },
    },
  },
}));

// ── Skeleton de carga ─────────────────────────────────────────────────
const ShimmerRows = ({ n = 12 }) => {
  const { classes } = useStyles();
  const widths = [220, 180, 260, 140, 200, 240, 170, 210, 190, 150, 230, 165];
  return Array.from({ length: n }).map((_, i) => (
    <div key={i} className={classes.shimmerRow}>
      <div className={classes.shimmerAvatar} />
      <div className={classes.shimmerName} style={{ width: widths[i % widths.length] }} />
    </div>
  ));
};

// ── Fila de empresa ───────────────────────────────────────────────────
const GroupRow = ({ group, devices, users, limitCommands, onEdit, onDelete, onConnections, onCommand }) => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const color = avatarColor(group.name);
  const deviceCount = devices.filter((d) => d.groupId === group.id).length;
  const userCount = users.filter((u) => u.attributes?.groupId === group.id).length;

  return (
    <div className={classes.row} onClick={() => navigate(`/settings/group/${group.id}/dashboard`)} style={{ cursor: 'pointer' }}>
      {/* Avatar */}
      <div className={classes.avatar} style={{ background: `${color}18`, border: `1px solid ${color}35`, color }}>
        {initials(group.name)}
      </div>

      {/* Nombre */}
      <div className={classes.rowName}>{group.name}</div>

      {/* Meta */}
      <div className={classes.rowMeta}>
        <Tooltip title="Vehículos">
          <div className={classes.metaItem}>
            <DirectionsCarIcon style={{ fontSize: '14px' }} />
            {deviceCount}
          </div>
        </Tooltip>
        <Tooltip title="Usuarios">
          <div className={classes.metaItem}>
            <PeopleIcon style={{ fontSize: '14px' }} />
            {userCount}
          </div>
        </Tooltip>
        {deviceCount > 0 && (
          <Chip
            label="Activo"
            size="small"
            icon={<CheckCircleIcon style={{ fontSize: '11px', color: '#00C853' }} />}
            sx={{
              height: '20px', background: 'rgba(0,200,83,0.08)', border: '1px solid rgba(0,200,83,0.2)',
              color: '#00C853', fontFamily: '"Rajdhani"', fontWeight: 700, fontSize: '0.65rem',
              '& .MuiChip-icon': { ml: '4px' },
            }}
          />
        )}
      </div>

      {/* Acciones y ID */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
        <div className={classes.rowActions}>
          <Tooltip title="Editar">
            <IconButton className={classes.actionBtn} onClick={(e) => { e.stopPropagation(); onEdit(group.id); }}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton className={classes.deleteBtn} onClick={(e) => { e.stopPropagation(); onDelete(group.id); }}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </div>
        <div className={classes.rowId}>#{group.id}</div>
      </div>

    </div>
  );
};

// ── Página principal ──────────────────────────────────────────────────
const GroupsPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const limitCommands = useRestriction('limitCommands');
  const admin = useAdministrator();

  if (!admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'Grupos de Empresas']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            La gestión de Empresas / Grupos es exclusiva del Administrador del Sistema.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  const [timestamp, setTimestamp] = useState(Date.now());
  const [items, setItems] = useState([]);
  const [devices, setDevices] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [deleteId, setDeleteId] = useState(null);

  useEffectAsync(async () => {
    setLoading(true);
    try {
      const [g, d, u] = await Promise.all([
        fetchOrThrow('/api/groups').then((r) => r.json()),
        fetchOrThrow('/api/devices').then((r) => r.json()),
        fetchOrThrow('/api/users').then((r) => r.json()),
      ]);
      setItems(g);
      setDevices(d);
      setUsers(u);
    } finally {
      setLoading(false);
    }
  }, [timestamp]);

  const handleDelete = (id) => {
    setDeleteId(id);
  };

  const confirmDelete = useCatch(async () => {
    if (!deleteId) return;
    await fetchOrThrow(`/api/groups/${deleteId}`, { method: 'DELETE' });
    // Actualizamos el estado global (Redux) para que desaparezca visualmente en todos los menús
    const response = await fetch('/api/groups');
    if (response.ok) {
      dispatch(groupsActions.refresh(await response.json()));
    }
    setTimestamp(Date.now());
    setDeleteId(null);
  });

  // Filtro + orden
  const filtered = useMemo(() => {
    const kw = search.toLowerCase().trim();
    const arr = kw
      ? items.filter((g) => g.name?.toLowerCase().includes(kw) || String(g.id).includes(kw))
      : [...items];

    arr.sort((a, b) => {
      if (sortBy === 'vehicles') return devices.filter((d) => d.groupId === b.id).length - devices.filter((d) => d.groupId === a.id).length;
      if (sortBy === 'id') return a.id - b.id;
      return (a.name || '').localeCompare(b.name || '', 'es', { sensitivity: 'base' });
    });
    return arr;
  }, [items, devices, search, sortBy]);

  const totalVehicles = devices.length;
  const activeGroups = items.filter((g) => devices.some((d) => d.groupId === g.id)).length;

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'Grupos de Empresas']}>
      <div className={classes.root}>

        {/* ── Top bar ── */}
        <div className={classes.topBar}>
          <div className={classes.titleBox}>
            <BusinessIcon style={{ fontSize: '22px', color: '#00B4D8' }} />
            <span className={classes.titleText}>EMPRESAS</span>
            <span className={classes.countBadge}>{items.length}</span>
          </div>

          <TextField
            className={classes.searchField}
            placeholder="Buscar empresa o ID..."
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
            }}
          />

          {/* Ordenar */}
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              className={classes.sortSelect}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              displayEmpty
              startAdornment={<SortIcon style={{ fontSize: '16px', color: 'rgba(0,229,255,0.5)', marginLeft: '4px' }} />}
              MenuProps={{ PaperProps: { sx: { background: '#040E2A', border: '1px solid rgba(0,229,255,0.2)', '& .MuiMenuItem-root': { fontFamily: '"Rajdhani"', fontWeight: 600, '&:hover': { background: 'rgba(0,229,255,0.08)' } } } } }}
            >
              <MenuItem value="name">A → Z</MenuItem>
              <MenuItem value="vehicles">Por vehículos</MenuItem>
              <MenuItem value="id">Por ID</MenuItem>
            </Select>
          </FormControl>

          <Button
            className={classes.addBtn}
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/settings/group')}
          >
            Nueva Empresa
          </Button>
        </div>

        {/* ── Stats bar ── */}
        <div className={classes.statsBar}>
          {[
            { num: items.length, label: 'Total empresas' },
            { num: activeGroups, label: 'Con vehículos' },
            { num: items.length - activeGroups, label: 'Sin vehículos' },
            { num: totalVehicles, label: 'Vehículos totales' },
            { num: users.filter((u) => u.email?.endsWith('.rutabit.com')).length, label: 'Sub-usuarios' },
          ].map(({ num, label }) => (
            <div key={label} className={classes.statItem}>
              <div className={classes.statNum}>{loading ? '—' : num}</div>
              <div className={classes.statLabel}>{label}</div>
            </div>
          ))}
        </div>

        {/* ── Lista ── */}
        <div className={classes.listArea}>
          {loading ? (
            <ShimmerRows n={14} />
          ) : filtered.length === 0 ? (
            <div className={classes.emptyState}>
              <BusinessIcon style={{ fontSize: '48px' }} />
              {search ? `Sin resultados para "${search}"` : 'No hay empresas registradas'}
              {!search && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => navigate('/settings/group')}
                  sx={{ color: '#00B4D8', borderColor: 'rgba(0,180,216,0.3)', fontFamily: '"Rajdhani"', fontWeight: 700 }}
                >
                  Registrar primera empresa
                </Button>
              )}
            </div>
          ) : (
            filtered.map((group) => (
              <GroupRow
                key={group.id}
                group={group}
                devices={devices}
                users={users}
                limitCommands={limitCommands}
                onEdit={(id) => navigate(`/settings/group/${id}`)}
                onDelete={handleDelete}
                onConnections={(id) => navigate(`/settings/group/${id}/connections`)}
                onCommand={(id) => navigate(`/settings/group/${id}/command`)}
              />
            ))
          )}
        </div>
      </div>

      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        PaperProps={{
          style: {
            background: 'rgba(5, 17, 48, 0.95)',
            border: '1px solid rgba(255, 71, 87, 0.4)',
            borderRadius: '12px',
            color: '#fff',
            boxShadow: '0 8px 32px rgba(255, 71, 87, 0.2)'
          }
        }}
        BackdropProps={{
          style: { backgroundColor: 'rgba(0,0,0,0.8)' }
        }}
      >
        <DialogTitle style={{ fontFamily: '"Rajdhani", sans-serif', color: '#FF4757', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.4rem', borderBottom: '1px solid rgba(255, 71, 87, 0.1)', background: 'rgba(255, 71, 87, 0.03)' }}>
          <DeleteIcon /> ¡ADVERTENCIA CRÍTICA!
        </DialogTitle>
        <DialogContent style={{ marginTop: '20px' }}>
          <Typography style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.95rem', color: 'rgba(255,255,255,0.85)' }}>
            Estás a punto de eliminar esta <strong>Empresa o Flota</strong> de forma irreversible.
            <br /><br />
            <strong>Impacto en el Sistema:</strong>
            <ul style={{ color: 'rgba(255,255,255,0.6)', marginTop: '8px' }}>
              <li>Los vehículos leales a esta empresa se "desvincularán" y quedarán libres en la vista de administrador.</li>
              <li>Todos los Sub-Usuarios dependientes perderán los permisos a la empresa cortándoles el acceso al sistema.</li>
            </ul>
          </Typography>
        </DialogContent>
        <DialogActions style={{ padding: '24px' }}>
          <Button onClick={() => setDeleteId(null)} style={{ color: 'rgba(255,255,255,0.6)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 'bold' }}>
            CANCELAR Y VOLVER
          </Button>
          <Button onClick={confirmDelete} variant="contained" style={{ background: '#FF4757', color: '#fff', fontFamily: '"Rajdhani", sans-serif', fontWeight: 'bold', boxShadow: '0 0 10px rgba(255,71,87,0.3)' }}>
            PROCEDER CON LA ELIMINACIÓN
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default GroupsPage;
