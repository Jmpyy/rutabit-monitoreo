import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, TextField, InputAdornment,
  CircularProgress, Tooltip, Switch, FormControlLabel,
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
    background: 'linear-gradient(135deg, #00C853 0%, #009624 100%) !important',
    color: '#fff !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important',
    borderRadius: '10px !important', padding: '10px 20px !important',
    boxShadow: '0 4px 15px rgba(0,200,83,0.3) !important', whiteSpace: 'nowrap',
    '&:hover': { boxShadow: '0 4px 25px rgba(0,200,83,0.4) !important' },
  },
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
    '& .MuiSwitch-switchBase.Mui-checked': { color: '#00C853' },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: 'rgba(0,200,83,0.4)' },
  },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '12px',
  },
  card: {
    background: 'linear-gradient(180deg, rgba(4,14,42,0.8) 0%, rgba(2,8,25,0.95) 100%)',
    border: '1px solid rgba(0,229,255,0.15)',
    borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px',
    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)', position: 'relative', overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
    '&:hover': { 
      borderColor: 'rgba(0,229,255,0.4)', 
      background: 'linear-gradient(180deg, rgba(4,14,42,0.9) 0%, rgba(2,8,25,1) 100%)',
      boxShadow: '0 8px 30px rgba(0,229,255,0.15)',
      transform: 'translateY(-3px)'
    },
    '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: '3px', opacity: 0.8 },
  },
  cardOnline: { '&::before': { background: 'linear-gradient(90deg, transparent, #00E5FF, transparent)' } },
  cardOffline: { '&::before': { background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)' } },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '10px' },
  vehicleIcon: {
    width: '42px', height: '42px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  cardTitle: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.05rem', color: '#fff', letterSpacing: '0.5px' },
  cardId: { fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Courier New", monospace', marginTop: '1px' },
  statusBadge: {
    marginLeft: 'auto', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '6px',
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.75rem', fontWeight: 600,
  },
  statusDot: { width: '8px', height: '8px', borderRadius: '50%' },
  metaGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  metaItem: { 
    background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '8px', padding: '8px 10px', 
    display: 'flex', flexDirection: 'column', gap: '2px' 
  },
  metaLabel: { fontSize: '0.62rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '1px' },
  metaValue: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600 },
  cardActions: { 
    display: 'flex', gap: '8px', alignItems: 'center',
    borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px', marginTop: 'auto' 
  },
  actionBtn: { 
    color: 'rgba(255,255,255,0.4) !important', 
    transition: 'all 0.2s !important',
    '&:hover': { color: '#00E5FF !important', background: 'rgba(0,229,255,0.1) !important', transform: 'scale(1.05)' } 
  },
  deleteBtn: { 
    color: 'rgba(255,71,87,0.5) !important', marginLeft: 'auto !important', 
    transition: 'all 0.2s !important',
    '&:hover': { color: '#FF4757 !important', background: 'rgba(255,71,87,0.1) !important', transform: 'scale(1.05)' } 
  },
  usersLabel: {
    fontSize: '0.72rem', color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani"',
    padding: '2px 8px', background: 'rgba(0,229,255,0.06)',
    border: '1px solid rgba(0,229,255,0.15)', borderRadius: '4px',
  },
  emptyState: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: '60px 20px', gap: '16px',
  },
  emptyIcon: {
    width: '80px', height: '80px', borderRadius: '20px',
    background: 'rgba(0,200,83,0.08)', border: '1px solid rgba(0,200,83,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.2rem', color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  emptyText: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', textAlign: 'center', maxWidth: '350px' },
}));

const categoryIcon = (cat, color) => {
  const props = { style: { fontSize: '20px', color } };
  switch (cat) {
    case 'bus': return <DirectionsBusIcon {...props} />;
    case 'truck': return <LocalShippingIcon {...props} />;
    case 'motorcycle': return <TwoWheelerIcon {...props} />;
    default: return <DirectionsCarIcon {...props} />;
  }
};

const FUEL_TYPES = [
  { id: 'diesel', name: 'Gasoil / Diesel' },
  { id: 'gasoline', name: 'Nafta' },
  { id: 'cng', name: 'GNC / Gas' },
  { id: 'electric', name: 'Eléctrico' },
  { id: 'hybrid', name: 'Híbrido' },
];

const statusConfig = {
  online: { label: 'Online', color: '#00E5FF', dotColor: '#00E5FF', icon: <WifiIcon style={{ fontSize: '13px' }} /> },
  offline: { label: 'Offline', color: 'rgba(255,255,255,0.35)', dotColor: 'rgba(255,255,255,0.3)', icon: <SignalWifiOffIcon style={{ fontSize: '13px' }} /> },
  unknown: { label: 'Desconocido', color: 'rgba(255,193,7,0.7)', dotColor: '#FFC107', icon: <HelpOutlineIcon style={{ fontSize: '13px' }} /> },
};

const VehiclesPage = () => {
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
  const positions = useSelector((state) => state.session.positions);

  const user = useSelector((state) => state.session.user);
  const isDueno = manager && (user.userLimit || 0) !== 0 && !admin;
  const canManage = admin || isDueno;

  const [timestamp, setTimestamp] = useState(Date.now());
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = usePersistedState('showAllDevices', false);
  const [loading, setLoading] = useState(true);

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
      'Patente / Nombre': item.name,
      'ID Localizador': item.uniqueId,
      'Grupo': item.groupId ? groups[item.groupId]?.name : null,
      'Modelo': item.model,
      'Vencimiento de Seguro': item.attributes?.insuranceExpiry ? formatTime(item.attributes.insuranceExpiry, 'date') : '-',
      'Vencimiento de VTV': item.attributes?.vtvExpiry ? formatTime(item.attributes.vtvExpiry, 'date') : '-',
    }));
    const sheets = new Map();
    sheets.set('Flota', data);
    await exportExcel('Flota', 'flota.xlsx', sheets, theme);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este vehículo de la flota?')) return;
    await fetchOrThrow(`/api/devices/${id}`, { method: 'DELETE' });
    setTimestamp(Date.now());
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
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'Gestión de Vehículos']}>
      <div className={classes.root}>
        {/* ── Barra superior ── */}
        <div className={classes.topBar}>
          <TextField
            className={classes.searchField}
            size="small"
            placeholder="Buscar patente, nombre, ID del rastreador..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
            }}
          />
        </div>

        {/* ── Stats ── */}
        <div className={classes.statsBar}>
          <div className={classes.statCard} style={{ borderColor: 'rgba(0,200,83,0.2)' }}>
            <div className={classes.statIcon} style={{ background: 'rgba(0,200,83,0.1)' }}>
              <DirectionsCarIcon style={{ fontSize: '18px', color: '#00C853' }} />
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
            Descargar Reporte (Excel)
          </Button>
          {canManage && (
            <FormControlLabel
              className={classes.showAllToggle}
              control={<Switch checked={showAll} onChange={(e) => setShowAll(e.target.checked)} size="small" />}
              label="Ver vehículos de sub-usuarios"
              labelPlacement="start"
            />
          )}
        </div>

        {/* ── Grid ── */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress sx={{ color: '#00E5FF' }} />
          </Box>
        ) : filtered.length === 0 ? (
          <div className={classes.emptyState}>
            <div className={classes.emptyIcon}>
              <DirectionsCarIcon style={{ fontSize: '36px', color: '#00C853' }} />
            </div>
            <div className={classes.emptyTitle}>{search ? `Sin resultados para "${search}"` : 'Tu flota está vacía'}</div>
            <div className={classes.emptyText}>
              {search ? 'Probá con otro término' : 'Registrá tu primer camión o auto para comenzar su gestión de alertas y monitoreo.'}
            </div>
            {!search && canManage && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/settings/vehicle')}
                sx={{
                  background: 'linear-gradient(135deg, #00C853 0%, #009624 100%)',
                  fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '1px',
                  borderRadius: '10px', px: 3,
                }}
              >
                REGISTRAR VEHÍCULO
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
                  <div className={classes.cardHeader}>
                    <div className={classes.vehicleIcon} style={{ background: iconBg }}>
                      {categoryIcon(cat, iconColor)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className={classes.cardTitle}>{item.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'rgba(0, 195, 255, 1)' }} className={classes.cardId}>{item.attributes?.brand || 'Sin Marca'} - {item.model || 'Sin Modelo'} - {item.attributes?.year || 'Sin Año'}</div>
                    </div>
                    <div className={classes.statusBadge} style={{ color: st.color }}>
                      {st.icon}
                      <span>{st.label}</span>
                      <div className={classes.statusDot} style={{ background: st.dotColor, boxShadow: isOnline ? '0 0 6px #00E5FF' : 'none' }} />
                    </div>
                  </div>

                  <div className={classes.metaGrid} style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className={classes.metaItem}>
                      <div className={classes.metaLabel}>Combustible</div>
                      <div className={classes.metaValue}>{FUEL_TYPES.find(f => f.id === item.attributes?.fuelType)?.name || '-'}</div>
                    </div>
                    {item.attributes?.nextServiceKm && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>Próximo Service</div>
                        <div className={classes.metaValue} style={{ color: '#E040FB' }}>
                          {item.attributes.nextServiceKm} KM
                        </div>
                      </div>
                    )}
                    {item.attributes?.vtvExpiry && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>VTV</div>
                        <div className={classes.metaValue} style={{ color: new Date(item.attributes.vtvExpiry) < new Date() ? '#FF4757' : '#00C853' }}>
                          {formatTime(item.attributes.vtvExpiry, 'date')}
                        </div>
                      </div>
                    )}
                    {item.attributes?.insuranceExpiry && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>Seguro</div>
                        <div className={classes.metaValue} style={{ color: new Date(item.attributes.insuranceExpiry) < new Date() ? '#FF4757' : '#00C853' }}>
                          {formatTime(item.attributes.insuranceExpiry, 'date')}
                        </div>
                      </div>
                    )}
                    {item.attributes?.rutaExpiry && (
                      <div className={classes.metaItem}>
                        <div className={classes.metaLabel}>RUTA</div>
                        <div className={classes.metaValue} style={{ color: new Date(item.attributes.rutaExpiry) < new Date() ? '#FF4757' : '#00C853' }}>
                          {formatTime(item.attributes.rutaExpiry, 'date')}
                        </div>
                      </div>
                    )}
                    {pos && (
                      <div className={classes.metaItem} style={{ gridColumn: '1 / -1', background: 'rgba(0,229,255,0.05)', borderColor: 'rgba(0,229,255,0.1)' }}>
                        <div className={classes.metaLabel} style={{ color: 'rgba(0,229,255,0.8)' }}>Ubicación Actual</div>
                        <div className={classes.metaValue} style={{ fontSize: '0.72rem', fontFamily: '"Inter"', fontWeight: 400, color: 'rgba(255,255,255,0.6)' }}>
                          <AddressValue
                            latitude={pos.latitude}
                            longitude={pos.longitude}
                            originalAddress={pos.address}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={classes.cardActions}>
                    {canManage && (
                      <>
                        <Tooltip title={canManage ? "Editar Vehículo" : "Ver Vehículo"}>
                          <Button 
                            variant="outlined" 
                            size="small" 
                            className={classes.actionBtn} 
                            onClick={() => navigate(`/settings/vehicle/${item.id}`)}
                            sx={{ 
                              borderColor: 'rgba(0,229,255,0.3)', color: '#00E5FF', 
                              fontSize: '0.75rem', fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
                              borderRadius: '6px', padding: '4px 14px', letterSpacing: '0.5px',
                              '&:hover': { borderColor: '#00E5FF', background: 'rgba(0,229,255,0.1)', boxShadow: '0 0 10px rgba(0,229,255,0.2)' }
                            }}
                          >
                            Mostrar / Editar
                          </Button>
                        </Tooltip>
                        <Tooltip title="Vincular a Sub-Usuarios">
                          <IconButton size="small" className={classes.actionBtn} onClick={() => navigate(`/settings/device/${item.id}/connections`)}>
                            <LinkIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    {!canManage && (
                      <Tooltip title="Ver Detalles del Vehículo">
                        <Button 
                          variant="outlined" 
                          size="small" 
                          onClick={() => navigate(`/settings/vehicle/${item.id}`)}
                          sx={{ 
                            borderColor: 'rgba(0,229,255,0.3)', color: '#00E5FF', 
                            fontSize: '0.75rem', fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
                            borderRadius: '6px', padding: '4px 14px', letterSpacing: '0.5px', marginLeft: 'auto',
                            '&:hover': { borderColor: '#00E5FF', background: 'rgba(0,229,255,0.1)', boxShadow: '0 0 10px rgba(0,229,255,0.2)' }
                          }}
                        >
                          Mostrar Info.
                        </Button>
                      </Tooltip>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default VehiclesPage;
