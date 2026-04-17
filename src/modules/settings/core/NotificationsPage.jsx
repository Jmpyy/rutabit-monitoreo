import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, TextField, InputAdornment,
  CircularProgress, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import BoltIcon from '@mui/icons-material/Bolt';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { useEffectAsync } from '../../../reactHelper';
import { prefixString } from '../../../common/util/stringUtils';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import { useSelector } from 'react-redux';
import { useAdministrator, useManager } from '../../../common/util/permissions';
import { Typography } from '@mui/material';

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
  // ── Barra superior ─────────────────────────────────────────────────
  topBar: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  searchField: {
    flex: 1,
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.5)',
      borderRadius: '10px',
      color: '#fff',
      fontFamily: '"Inter", sans-serif',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.4)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"' },
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { color: 'rgba(0,229,255,0.5)' },
  },
  addBtn: {
    background: 'linear-gradient(135deg, #FF4757 0%, #C0392B 100%) !important',
    color: '#fff !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important',
    letterSpacing: '1px !important',
    borderRadius: '10px !important',
    padding: '10px 20px !important',
    boxShadow: '0 4px 15px rgba(255,71,87,0.3) !important',
    whiteSpace: 'nowrap',
    '&:hover': { boxShadow: '0 4px 25px rgba(255,71,87,0.45) !important' },
  },
  // ── Stats bar ─────────────────────────────────────────────────────
  statsBar: {
    display: 'flex',
    gap: '12px',
  },
  statCard: {
    flex: 1,
    background: 'rgba(4,14,42,0.6)',
    border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '10px',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  statIcon: {
    width: '36px', height: '36px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  statNum: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700, fontSize: '1.5rem', color: '#fff', lineHeight: 1,
  },
  statLabel: {
    fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)',
    fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '1px',
  },
  // ── Cards de alerta ───────────────────────────────────────────────
  cardGrid: {
    display: 'flex', flexDirection: 'column', gap: '10px',
  },
  card: {
    background: 'rgba(4,14,42,0.65)',
    border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '12px',
    padding: '16px 18px',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    transition: 'border-color 0.2s, background 0.2s',
    '&:hover': {
      borderColor: 'rgba(0,229,255,0.25)',
      background: 'rgba(4,14,42,0.8)',
    },
  },
  cardIcon: {
    width: '40px', height: '40px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  cardBody: { flex: 1, minWidth: 0 },
  cardTitle: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700, fontSize: '1rem', color: '#fff', letterSpacing: '0.5px',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  cardMeta: {
    display: 'flex', gap: '8px', alignItems: 'center', marginTop: '5px', flexWrap: 'wrap',
  },
  cardActions: { display: 'flex', gap: '4px', flexShrink: 0 },
  actionBtn: {
    color: 'rgba(255,255,255,0.35) !important',
    '&:hover': { color: '#00E5FF !important', background: 'rgba(0,229,255,0.08) !important' },
  },
  deleteBtn: {
    color: 'rgba(255,71,87,0.5) !important',
    '&:hover': { color: '#FF4757 !important', background: 'rgba(255,71,87,0.08) !important' },
  },
  chip: {
    height: '20px !important',
    fontSize: '0.65rem !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '600 !important',
    letterSpacing: '0.5px !important',
  },
  // ── Estado vacío ──────────────────────────────────────────────────
  emptyState: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: '60px 20px', gap: '16px',
  },
  emptyIcon: {
    width: '80px', height: '80px', borderRadius: '20px',
    background: 'rgba(255,71,87,0.08)', border: '1px solid rgba(255,71,87,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
    fontSize: '1.2rem', color: 'rgba(255,255,255,0.7)', textAlign: 'center',
  },
  emptyText: {
    fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)',
    fontFamily: '"Inter"', textAlign: 'center', maxWidth: '350px',
  },
  createEmptyBtn: {
    background: 'linear-gradient(135deg, #FF4757 0%, #C0392B 100%) !important',
    color: '#fff !important', fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important',
    borderRadius: '10px !important', padding: '10px 24px !important',
    boxShadow: '0 4px 15px rgba(255,71,87,0.3) !important',
  },
}));

// ── Mapa de colores por tipo de evento ────────────────────────────────
const getEventStyle = (type) => {
  if (['deviceMoving', 'deviceStopped', 'deviceOverspeed', 'deviceFuelDrop'].includes(type)) {
    return { color: '#00E5FF', bg: 'rgba(0,229,255,0.1)' };
  }
  if (['geofenceEnter', 'geofenceExit'].includes(type)) {
    return { color: '#00B4D8', bg: 'rgba(0,180,216,0.1)' };
  }
  if (['deviceOnline', 'deviceOffline', 'deviceUnknown', 'deviceInactive'].includes(type)) {
    return { color: '#FF6B35', bg: 'rgba(255,107,53,0.1)' };
  }
  if (type === 'alarm') {
    return { color: '#FF4757', bg: 'rgba(255,71,87,0.1)' };
  }
  return { color: '#E040FB', bg: 'rgba(224,64,251,0.1)' };
};

const NotificationsPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const t = useTranslation();

  const user = useSelector((state) => state.session.user);
  const manager = useManager();
  const admin = useAdministrator();
  const isDueno = manager && !admin;
  const sidebarAccess = user?.attributes?.sidebarAccess || [];
  const hasAccess = (key) => !user?.attributes?.sidebarAccess || sidebarAccess.includes(key);

  if (!hasAccess('alerts')) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedNotifications']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            No tenés permiso para acceder a Alertas y Notificaciones.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }
  const [deleting, setDeleting] = useState(false);

  useEffectAsync(async () => {
    setLoading(true);
    try {
      const res = await fetchOrThrow('/api/notifications');
      setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await fetchOrThrow(`/api/notifications/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((i) => i.id !== id));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const filtered = items.filter((item) => {
    const kw = search.toLowerCase();
    return !kw
      || (item.description || '').toLowerCase().includes(kw)
      || (item.type || '').toLowerCase().includes(kw);
  });

  const formatChannels = (notificators) => {
    if (!notificators) return [];
    const labels = { web: '🌐 Web', mail: '📧 Email', sms: '💬 SMS', firebase: '🔔 Push', command: '⚡ Comando' };
    return notificators.split(/[, ]+/).filter(Boolean).map((n) => labels[n] || n);
  };

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedNotifications']}>
      <div className={classes.root}>

        {/* ── Barra superior ── */}
        <div className={classes.topBar}>
          <TextField
            className={classes.searchField}
            size="small"
            placeholder="Buscar alertas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
            }}
          />
          <Button
            className={classes.addBtn}
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/settings/notification')}
          >
            Nueva Alerta
          </Button>
        </div>

        {/* ── Stats ── */}
        <div className={classes.statsBar}>
          <div className={classes.statCard} style={{ borderColor: 'rgba(255,71,87,0.2)' }}>
            <div className={classes.statIcon} style={{ background: 'rgba(255,71,87,0.12)' }}>
              <NotificationsActiveIcon style={{ fontSize: '18px', color: '#FF4757' }} />
            </div>
            <div>
              <div className={classes.statNum}>{items.length}</div>
              <div className={classes.statLabel}>Total de alertas</div>
            </div>
          </div>
          <div className={classes.statCard} style={{ borderColor: 'rgba(0,229,255,0.15)' }}>
            <div className={classes.statIcon} style={{ background: 'rgba(0,229,255,0.1)' }}>
              <DirectionsCarIcon style={{ fontSize: '18px', color: '#00E5FF' }} />
            </div>
            <div>
              <div className={classes.statNum}>{items.filter((i) => i.always).length}</div>
              <div className={classes.statLabel}>Aplican a toda la flota</div>
            </div>
          </div>
          <div className={classes.statCard} style={{ borderColor: 'rgba(255,107,53,0.15)' }}>
            <div className={classes.statIcon} style={{ background: 'rgba(255,107,53,0.1)' }}>
              <BoltIcon style={{ fontSize: '18px', color: '#FF6B35' }} />
            </div>
            <div>
              <div className={classes.statNum}>{items.filter((i) => i.attributes?.priority === 'high').length}</div>
              <div className={classes.statLabel}>Alta prioridad</div>
            </div>
          </div>
        </div>

        {/* ── Lista de alertas ── */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress sx={{ color: '#00E5FF' }} />
          </Box>
        ) : filtered.length === 0 ? (
          <div className={classes.emptyState}>
            <div className={classes.emptyIcon}>
              <NotificationsNoneIcon style={{ fontSize: '36px', color: '#FF4757' }} />
            </div>
            <div className={classes.emptyTitle}>
              {search ? `Sin resultados para "${search}"` : 'Sin alertas configuradas'}
            </div>
            <div className={classes.emptyText}>
              {search
                ? 'Probá con otro término de búsqueda'
                : 'Creá tu primera alerta para recibir notificaciones sobre eventos de tu flota'}
            </div>
            {!search && (
              <Button
                className={classes.createEmptyBtn}
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/settings/notification')}
              >
                Crear primera alerta
              </Button>
            )}
          </div>
        ) : (
          <div className={classes.cardGrid}>
            {filtered.map((item) => {
              const style = getEventStyle(item.type);
              const channels = formatChannels(item.notificators);
              return (
                <div key={item.id} className={classes.card}>
                  {/* Ícono de tipo */}
                  <div className={classes.cardIcon} style={{ background: style.bg }}>
                    <BoltIcon style={{ fontSize: '18px', color: style.color }} />
                  </div>

                  {/* Cuerpo */}
                  <div className={classes.cardBody}>
                    <div className={classes.cardTitle}>
                      {item.description || t(prefixString('event', item.type))}
                    </div>
                    <div className={classes.cardMeta}>
                      {/* Tipo */}
                      <Chip
                        label={t(prefixString('event', item.type))}
                        className={classes.chip}
                        style={{
                          background: style.bg,
                          border: `1px solid ${style.color}44`,
                          color: style.color,
                        }}
                      />
                      {/* Alcance */}
                      <Chip
                        label={item.always ? '🚌 Toda la flota' : '📍 Dispositivos específ.'}
                        className={classes.chip}
                        style={{
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(255,255,255,0.12)',
                          color: 'rgba(255,255,255,0.55)',
                        }}
                      />
                      {/* Prioridad */}
                      {item.attributes?.priority && item.attributes.priority !== 'none' && (() => {
                        const p = item.attributes.priority;
                        const cfg = {
                          low:    { label: '🟢 Baja',  bg: 'rgba(0,200,83,0.1)',  border: 'rgba(0,200,83,0.3)',  color: '#00C853' },
                          medium: { label: '🟡 Media', bg: 'rgba(255,193,7,0.1)', border: 'rgba(255,193,7,0.3)', color: '#FFC107' },
                          high:   { label: '🔴 Alta',  bg: 'rgba(255,71,87,0.1)', border: 'rgba(255,71,87,0.3)', color: '#FF4757' },
                        }[p];
                        return cfg ? (
                          <Chip
                            label={cfg.label}
                            className={classes.chip}
                            style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}
                          />
                        ) : null;
                      })()}
                      {/* Canales */}
                      {channels.map((ch) => (
                        <Chip
                          key={ch}
                          label={ch}
                          className={classes.chip}
                          style={{
                            background: 'rgba(224,64,251,0.08)',
                            border: '1px solid rgba(224,64,251,0.2)',
                            color: 'rgba(224,64,251,0.8)',
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className={classes.cardActions}>
                    <Tooltip title="Editar">
                      <IconButton
                        size="small"
                        className={classes.actionBtn}
                        onClick={() => navigate(`/settings/notification/${item.id}`)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton
                        size="small"
                        className={classes.deleteBtn}
                        onClick={() => setDeleteTarget({ id: item.id, name: item.description || item.type })}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Dialog de confirmación de borrado ── */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        PaperProps={{
          sx: {
            background: 'rgba(4,10,30,0.98)',
            border: '1px solid rgba(255,71,87,0.3)',
            borderRadius: '14px',
            minWidth: '320px',
          }
        }}
      >
        <DialogTitle sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', fontSize: '1.1rem', pb: 1 }}>
          ⚠️ Eliminar alerta
        </DialogTitle>
        <DialogContent sx={{ color: 'rgba(255,255,255,0.7)', fontFamily: '"Inter", sans-serif', fontSize: '0.85rem', pb: 1 }}>
          ¿Eliminás la alerta <strong style={{ color: '#fff' }}>&quot;{deleteTarget?.name}&quot;</strong>? Esta acción no se puede deshacer.
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: 'rgba(255,255,255,0.5)', borderColor: 'rgba(255,255,255,0.15)', '&:hover': { borderColor: 'rgba(255,255,255,0.3)' } }}
            variant="outlined"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => handleDelete(deleteTarget?.id)}
            disabled={deleting}
            sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, background: 'linear-gradient(135deg, #FF4757, #C0392B)', color: '#fff', borderRadius: '8px', '&:hover': { background: 'linear-gradient(135deg, #FF6070, #E04040)' } }}
            variant="contained"
            startIcon={deleting && <CircularProgress size={14} sx={{ color: '#fff' }} />}
          >
            {deleting ? 'Eliminando...' : 'Sí, eliminar'}
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default NotificationsPage;
