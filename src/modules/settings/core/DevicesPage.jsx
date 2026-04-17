import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, TextField, InputAdornment,
  CircularProgress, Tooltip, Switch, FormControlLabel,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LinkIcon from '@mui/icons-material/Link';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import TwoWheelerIcon from '@mui/icons-material/TwoWheeler';
import FmdBadIcon from '@mui/icons-material/FmdBad';
import SignalWifiOffIcon from '@mui/icons-material/SignalWifiOff';
import WifiIcon from '@mui/icons-material/Wifi';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { useEffectAsync } from '../../../reactHelper';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import { formatAddress, formatTime } from '../../../common/util/formatter';
import { useDeviceReadonly, useManager, useAdministrator } from '../../../common/util/permissions';
import { usePreference } from '../../../common/util/preferences';
import DeviceUsersValue from './components/DeviceUsersValue';
import usePersistedState from '../../../common/util/usePersistedState';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import AddressValue from '../../../common/ui/AddressValue';
import exportExcel from '../../../common/util/exportExcel';
import { useTheme } from '@mui/material/styles';
import LockPersonIcon from '@mui/icons-material/LockPerson';

const useStyles = makeStyles()(() => ({
  root: {
    width: '100%',
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '28px 32px 80px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  // ── Barra superior ──────────────────────────────────────────────────
  topBar: { display: 'flex', gap: '12px', alignItems: 'center' },
  searchField: {
    flex: 1,
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.5)', borderRadius: '10px', color: '#fff',
      fontFamily: '"Inter", sans-serif',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.4)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
    },
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { color: 'rgba(0,229,255,0.5)' },
  },
  addBtn: {
    background: 'linear-gradient(135deg, #00B4D8 0%, #0077B6 100%) !important',
    color: '#fff !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important',
    borderRadius: '10px !important', padding: '10px 20px !important',
    boxShadow: '0 4px 15px rgba(0,180,216,0.3) !important', whiteSpace: 'nowrap',
    '&:hover': { boxShadow: '0 4px 25px rgba(0,229,255,0.4) !important' },
  },
  // ── Stats ────────────────────────────────────────────────────────────
  statsBar: { display: 'flex', gap: '12px' },
  statCard: {
    flex: 1, background: 'rgba(4,14,42,0.6)',
    border: '1px solid rgba(0,229,255,0.12)', borderRadius: '10px',
    padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px',
  },
  statIcon: {
    width: '36px', height: '36px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  statNum: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.5rem', color: '#fff', lineHeight: 1 },
  statLabel: { fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '1px' },
  // ── Toolbar secundaria ───────────────────────────────────────────────
  toolbar2: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '4px 0',
  },
  exportBtn: {
    border: '1px solid rgba(255,255,255,0.15) !important',
    color: 'rgba(255,255,255,0.55) !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '600 !important', fontSize: '0.8rem !important',
    borderRadius: '8px !important',
    '&:hover': { borderColor: 'rgba(255,255,255,0.3) !important', background: 'rgba(255,255,255,0.04) !important' },
  },
  showAllToggle: {
    '& .MuiFormControlLabel-label': { fontFamily: '"Rajdhani", sans-serif', fontSize: '0.85rem', color: 'rgba(255,255,255,0.55)' },
    '& .MuiSwitch-switchBase.Mui-checked': { color: '#00E5FF' },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: 'rgba(0,229,255,0.4)' },
  },
  // ── Tarjetas de vehículo ─────────────────────────────────────────────
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '12px',
  },
  card: {
    background: 'rgba(4,14,42,0.65)',
    border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '12px', padding: '16px',
    display: 'flex', flexDirection: 'column', gap: '12px',
    transition: 'border-color 0.2s, background 0.2s',
    position: 'relative', overflow: 'hidden',
    '&:hover': { borderColor: 'rgba(0,229,255,0.28)', background: 'rgba(4,14,42,0.82)' },
    '&::before': {
      content: '""', position: 'absolute', top: 0, left: 0, right: 0,
      height: '2px', opacity: 0.6,
    },
  },
  cardOnline: { '&::before': { background: 'linear-gradient(90deg, transparent, #00E5FF, transparent)' } },
  cardOffline: { '&::before': { background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)' } },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '10px' },
  vehicleIcon: {
    width: '42px', height: '42px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  cardTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.05rem',
    color: '#fff', letterSpacing: '0.5px',
  },
  cardId: { fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Courier New", monospace', marginTop: '1px' },
  statusBadge: {
    marginLeft: 'auto', flexShrink: 0,
    display: 'flex', alignItems: 'center', gap: '6px',
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.75rem', fontWeight: 600,
  },
  statusDot: { width: '8px', height: '8px', borderRadius: '50%' },
  metaGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px',
  },
  metaItem: {
    background: 'rgba(255,255,255,0.03)', borderRadius: '6px',
    padding: '6px 8px',
  },
  metaLabel: { fontSize: '0.6rem', color: 'rgba(255,255,255,0.35)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '0.8px' },
  metaValue: { fontSize: '0.78rem', color: 'rgba(255,255,255,0.75)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, marginTop: '1px' },
  cardActions: { display: 'flex', gap: '6px', borderTop: '1px solid rgba(0,229,255,0.07)', paddingTop: '10px' },
  actionBtn: {
    color: 'rgba(255,255,255,0.35) !important',
    '&:hover': { color: '#00E5FF !important', background: 'rgba(0,229,255,0.08) !important' },
  },
  deleteBtn: {
    color: 'rgba(255,71,87,0.45) !important',
    marginLeft: 'auto !important',
    '&:hover': { color: '#FF4757 !important', background: 'rgba(255,71,87,0.08) !important' },
  },
  usersLabel: {
    fontSize: '0.72rem', color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani"',
    padding: '2px 8px', background: 'rgba(0,229,255,0.06)',
    border: '1px solid rgba(0,229,255,0.15)', borderRadius: '4px',
  },
  // ── Estado vacío ───────────────────────────────────────────────────
  emptyState: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: '60px 20px', gap: '16px',
  },
  emptyIcon: {
    width: '80px', height: '80px', borderRadius: '20px',
    background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.2rem', color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  emptyText: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', textAlign: 'center', maxWidth: '350px' },
}));

// ── Íconos por categoría ──────────────────────────────────────────────
const categoryIcon = (cat, color) => {
  const props = { style: { fontSize: '20px', color } };
  switch (cat) {
    case 'bus': return <DirectionsBusIcon {...props} />;
    case 'truck': return <LocalShippingIcon {...props} />;
    case 'motorcycle': return <TwoWheelerIcon {...props} />;
    default: return <DirectionsCarIcon {...props} />;
  }
};

// ── Status config ──────────────────────────────────────────────────────
const statusConfig = {
  online: { label: 'Online', color: '#00E5FF', dotColor: '#00E5FF', icon: <WifiIcon style={{ fontSize: '13px' }} /> },
  offline: { label: 'Offline', color: 'rgba(255,255,255,0.35)', dotColor: 'rgba(255,255,255,0.3)', icon: <SignalWifiOffIcon style={{ fontSize: '13px' }} /> },
  unknown: { label: 'Desconocido', color: 'rgba(255,193,7,0.7)', dotColor: '#FFC107', icon: <HelpOutlineIcon style={{ fontSize: '13px' }} /> },
};

const DevicesPage = () => {
  const { classes } = useStyles();
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const queryGroupId = new URLSearchParams(location.search).get('groupId');
  const initialGroup = queryGroupId ? Number(queryGroupId) : '';
  const t = useTranslation();

  const groups = useSelector((state) => state.groups.items);
  const manager = useManager();
  const admin = useAdministrator();
  const deviceReadonly = useDeviceReadonly();
  const coordinateFormat = usePreference('coordinateFormat');
  const positions = useSelector((state) => state.session.positions);

  if (!admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'Dispositivos GPS (Técnico)']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2 }} />
          <h2 style={{ fontFamily: '"Rajdhani", sans-serif', color: '#FF4757' }}>ACCESO DENEGADO</h2>
        </div>
      </PageLayout>
    );
  }

  const [timestamp, setTimestamp] = useState(Date.now());
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = usePersistedState('showAllDevices', false);
  const [loading, setLoading] = useState(true);
  const [itemToDelete, setItemToDelete] = useState(null);

  useEffectAsync(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ all: showAll });
      const res = await fetchOrThrow(`/api/devices?${query.toString()}`);
      setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, [timestamp, showAll]);

  const handleExport = async () => {
    const data = filtered.map((item) => ({
      [t('sharedName')]: item.name,
      [t('deviceIdentifier')]: item.uniqueId,
      [t('groupParent')]: item.groupId ? groups[item.groupId]?.name : null,
      [t('sharedPhone')]: item.phone,
      [t('deviceModel')]: item.model,
      [t('deviceContact')]: item.contact,
      [t('userExpirationTime')]: formatTime(item.expirationTime, 'date'),
    }));
    const sheets = new Map();
    sheets.set(t('deviceTitle'), data);
    await exportExcel(t('deviceTitle'), 'devices.xlsx', sheets, theme);
  };

  const handleDelete = (id) => {
    setItemToDelete(id);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    await fetchOrThrow(`/api/devices/${itemToDelete}`, { method: 'DELETE' });
    setTimestamp(Date.now());
    setItemToDelete(null);
  };

  const filtered = items.filter((item) => {
    if (initialGroup && item.groupId !== initialGroup) return false;
    const kw = search.toLowerCase();
    return !kw
      || (item.name || '').toLowerCase().includes(kw)
      || (item.uniqueId || '').toLowerCase().includes(kw)
      || (item.model || '').toLowerCase().includes(kw)
      || (item.phone || '').toLowerCase().includes(kw);
  });

  const onlineCount = items.filter((i) => i.status === 'online').length;
  const offlineCount = items.filter((i) => i.status !== 'online').length;

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'deviceTitle']}>
      <div className={classes.root}>

        {/* ── Barra superior ── */}
        <div className={classes.topBar}>
          <TextField
            className={classes.searchField}
            size="small"
            placeholder="Buscar por nombre, ID, modelo, teléfono..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
            }}
          />
          {admin && (
            <Button
              className={classes.addBtn}
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate(initialGroup ? `/settings/device?groupId=${initialGroup}` : '/settings/device')}
            >
              Nuevo Vehículo
            </Button>
          )}
        </div>

        {/* ── Stats ── */}
        <div className={classes.statsBar}>
          <div className={classes.statCard} style={{ borderColor: 'rgba(0,229,255,0.2)' }}>
            <div className={classes.statIcon} style={{ background: 'rgba(0,229,255,0.1)' }}>
              <DirectionsCarIcon style={{ fontSize: '18px', color: '#00E5FF' }} />
            </div>
            <div><div className={classes.statNum}>{items.length}</div><div className={classes.statLabel}>Vehículos totales</div></div>
          </div>
          <div className={classes.statCard} style={{ borderColor: 'rgba(0,229,255,0.15)' }}>
            <div className={classes.statIcon} style={{ background: 'rgba(0,229,255,0.08)' }}>
              <WifiIcon style={{ fontSize: '18px', color: '#00E5FF' }} />
            </div>
            <div><div className={classes.statNum} style={{ color: '#00E5FF' }}>{onlineCount}</div><div className={classes.statLabel}>En línea ahora</div></div>
          </div>
          <div className={classes.statCard} style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
            <div className={classes.statIcon} style={{ background: 'rgba(255,255,255,0.04)' }}>
              <SignalWifiOffIcon style={{ fontSize: '18px', color: 'rgba(255,255,255,0.35)' }} />
            </div>
            <div><div className={classes.statNum} style={{ color: 'rgba(255,255,255,0.5)' }}>{offlineCount}</div><div className={classes.statLabel}>Fuera de línea</div></div>
          </div>
        </div>

        {/* ── Toolbar 2 ── */}
        <div className={classes.toolbar2}>
          <Button
            className={classes.exportBtn}
            variant="outlined"
            startIcon={<FileDownloadIcon fontSize="small" />}
            onClick={handleExport}
            size="small"
          >
            Exportar Excel
          </Button>
          {manager && (
            <FormControlLabel
              className={classes.showAllToggle}
              control={<Switch checked={showAll} onChange={(e) => setShowAll(e.target.checked)} size="small" />}
              label="Todos los dispositivos"
              labelPlacement="start"
            />
          )}
        </div>

        {/* ── Grid de tarjetas ── */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress sx={{ color: '#00E5FF' }} />
          </Box>
        ) : filtered.length === 0 ? (
          <div className={classes.emptyState}>
            <div className={classes.emptyIcon}>
              <DirectionsCarIcon style={{ fontSize: '36px', color: '#00B4D8' }} />
            </div>
            <div className={classes.emptyTitle}>{search ? `Sin resultados para "${search}"` : 'Sin vehículos registrados'}</div>
            <div className={classes.emptyText}>
              {search ? 'Probá con otro término' : 'Registrá tu primer vehículo para comenzar el monitoreo'}
            </div>
            {!search && !deviceReadonly && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/settings/device')}
                sx={{
                  background: 'linear-gradient(135deg, #00B4D8 0%, #0077B6 100%)',
                  fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '1px',
                  borderRadius: '10px', px: 3,
                }}
              >
                Registrar vehículo
              </Button>
            )}
          </div>
        ) : (
          <div className={classes.grid}>
            {filtered.map((item) => {
              const st = statusConfig[item.status] || statusConfig.unknown;
              const isOnline = item.status === 'online';
              const cat = item.category || 'default';
              const cardBorderColor = isOnline ? 'rgba(0,229,255,0.2)' : undefined;
              const iconColor = isOnline ? '#00E5FF' : 'rgba(255,255,255,0.3)';
              const iconBg = isOnline ? 'rgba(0,229,255,0.12)' : 'rgba(255,255,255,0.05)';
              const pos = positions[item.id];

              return (
                <div
                  key={item.id}
                  className={`${classes.card} ${isOnline ? classes.cardOnline : classes.cardOffline}`}
                  style={{ borderColor: cardBorderColor }}
                >
                  {/* Header */}
                  <div className={classes.cardHeader}>
                    <div className={classes.vehicleIcon} style={{ background: iconBg }}>
                      {categoryIcon(cat, iconColor)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className={classes.cardTitle}>{item.name}</div>
                      <div className={classes.cardId}>{item.uniqueId}</div>
                    </div>
                    <div className={classes.statusBadge} style={{ color: st.color }}>
                      {st.icon}
                      <span>{st.label}</span>
                      <div className={classes.statusDot} style={{ background: st.dotColor, boxShadow: isOnline ? '0 0 6px #00E5FF' : 'none' }} />
                    </div>
                  </div>

                  {/* Meta datos en grid */}
                  <div className={classes.metaGrid}>
                    {item.groupId && groups[item.groupId] && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>Grupo</div>
                        <div className={classes.metaValue}>{groups[item.groupId].name}</div>
                      </div>
                    )}
                    {item.model && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>Modelo</div>
                        <div className={classes.metaValue}>{item.model}</div>
                      </div>
                    )}
                    {item.phone && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>Teléfono</div>
                        <div className={classes.metaValue}>{item.phone}</div>
                      </div>
                    )}
                    {item.contact && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>Contacto</div>
                        <div className={classes.metaValue}>{item.contact}</div>
                      </div>
                    )}
                    {item.expirationTime && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>Vence</div>
                        <div className={classes.metaValue}>{formatTime(item.expirationTime, 'date')}</div>
                      </div>
                    )}
                    {pos && (
                      <div className={classes.metaItem} style={{ gridColumn: '1 / -1' }}>
                        <div className={classes.metaLabel}>Última posición</div>
                        <div className={classes.metaValue} style={{ fontSize: '0.72rem', fontFamily: '"Inter"', fontWeight: 400 }}>
                          <AddressValue
                            latitude={pos.latitude}
                            longitude={pos.longitude}
                            originalAddress={pos.address}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className={classes.cardActions}>
                    {manager && (
                      <span className={classes.usersLabel}>
                        <DeviceUsersValue deviceId={item.id} />
                      </span>
                    )}
                    <Tooltip title="Conexiones">
                      <IconButton size="small" className={classes.actionBtn} onClick={() => navigate(`/settings/device/${item.id}/connections`)}>
                        <LinkIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {admin && (
                      <Tooltip title="Editar">
                        <IconButton size="small" className={classes.actionBtn} onClick={() => navigate(`/settings/device/${item.id}`)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {admin && (
                      <Tooltip title="Eliminar">
                        <IconButton size="small" className={classes.deleteBtn} onClick={() => handleDelete(item.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Modal de Confirmación de Eliminación ── */}
        <Dialog 
          open={Boolean(itemToDelete)} 
          onClose={() => setItemToDelete(null)}
          PaperProps={{
            style: {
              background: '#040E2A',
              border: '1px solid rgba(255,71,87,0.3)',
              borderRadius: '12px',
              color: '#fff',
              boxShadow: '0 0 20px rgba(255,71,87,0.1)'
            }
          }}
        >
          <DialogTitle style={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            Confirmar Eliminación
          </DialogTitle>
          <DialogContent style={{ paddingTop: '20px', fontFamily: '"Inter", sans-serif', fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)' }}>
            ¿Estás seguro que querés eliminar este vehículo? Se perderán todos sus datos y su asociación con el rastreador GPS.
          </DialogContent>
          <DialogActions style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <Button onClick={() => setItemToDelete(null)} style={{ color: 'rgba(255,255,255,0.5)', fontFamily: '"Rajdhani", sans-serif' }}>
              Cancelar
            </Button>
            <Button onClick={confirmDelete} style={{ background: 'rgba(255,71,87,0.15)', color: '#FF4757', border: '1px solid rgba(255,71,87,0.3)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, borderRadius: '8px', padding: '6px 16px' }}>
              Eliminar Vehículo
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    </PageLayout>
  );
};

export default DevicesPage;
