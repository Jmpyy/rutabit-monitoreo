import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { makeStyles } from 'tss-react/mui';
import {
  IconButton, Tooltip, TextField, InputAdornment, Chip, CircularProgress, Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import SaveIcon from '@mui/icons-material/Save';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { useEffectAsync } from '../../reactHelper';
import fetchOrThrow from '../../common/util/fetchOrThrow';

// ── Helpers ───────────────────────────────────────────────────────────
const getDaysUntil = (dateStr) => {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
};

const getExpiryStatus = (dateStr, alertDays = 30) => {
  const d = getDaysUntil(dateStr);
  if (d === null) return null;
  if (d < 0) return 'expired';
  if (d <= alertDays) return 'warning';
  return 'ok';
};

const STATUS_COLOR = { expired: '#FF4757', warning: '#FF8C00', ok: '#00C853' };
const STATUS_BG = { expired: 'rgba(255,71,87,0.12)', warning: 'rgba(255,140,0,0.12)', ok: 'rgba(0,200,83,0.08)' };

const ExpiryTag = ({ label, dateStr, alertDays = 30 }) => {
  const status = getExpiryStatus(dateStr, alertDays);
  if (!status) return null;
  const color = STATUS_COLOR[status];
  const days = getDaysUntil(dateStr);
  const text = status === 'expired' ? `${label} VENCIDO` : `${label} ${days}d`;
  return (
    <Chip
      size="small"
      icon={status === 'ok'
        ? <CheckCircleIcon style={{ fontSize: '11px', color }} />
        : <WarningAmberIcon style={{ fontSize: '11px', color }} />}
      label={text}
      style={{
        height: '20px', fontSize: '0.62rem', fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 700, background: STATUS_BG[status],
        border: `1px solid ${color}44`, color,
      }}
    />
  );
};

// ── Estilos ───────────────────────────────────────────────────────────
const useStyles = makeStyles()(() => ({
  root: {
    position: 'absolute',
    top: '90px', left: '16px',
    width: '340px',
    maxHeight: 'calc(100vh - 110px)',
    display: 'flex', flexDirection: 'column',
    background: 'linear-gradient(145deg, rgba(4,14,42,0.97) 0%, rgba(8,25,65,0.97) 100%)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '16px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.7)',
    color: '#fff',
    overflow: 'hidden',
    zIndex: 50,
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '13px 16px',
    background: 'linear-gradient(90deg, rgba(0,229,255,0.08) 0%, transparent 100%)',
    borderBottom: '1px solid rgba(0,229,255,0.12)',
    flexShrink: 0,
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  titleIcon: {
    width: '30px', height: '30px', borderRadius: '8px',
    background: 'rgba(0,229,255,0.12)', border: '1px solid rgba(0,229,255,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00E5FF',
  },
  titleText: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
    fontSize: '0.93rem', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase',
  },
  subtitle: { fontSize: '0.6rem', color: 'rgba(0,229,255,0.6)', letterSpacing: '1.5px' },
  searchArea: {
    padding: '10px 14px', flexShrink: 0,
    borderBottom: '1px solid rgba(0,229,255,0.08)',
    display: 'flex', gap: '8px',
  },
  searchField: {
    flex: 1,
    '& .MuiOutlinedInput-root': {
      color: '#fff', fontFamily: '"Inter"', fontSize: '0.82rem',
      background: 'rgba(0,10,30,0.4)', borderRadius: '8px',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.4)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
    },
    '& .MuiInputAdornment-root .MuiSvgIcon-root': { color: 'rgba(0,229,255,0.5)', fontSize: '18px' },
  },
  addBtn: {
    minWidth: '36px !important', width: '36px', height: '36px',
    background: 'rgba(255,71,87,0.12) !important',
    border: '1px solid rgba(255,71,87,0.35) !important',
    borderRadius: '8px !important', color: '#FF4757 !important',
    '&:hover': { background: 'rgba(255,71,87,0.22) !important' },
  },
  list: {
    flexGrow: 1, overflowY: 'auto', padding: '10px 12px',
    display: 'flex', flexDirection: 'column', gap: '8px',
    '&::-webkit-scrollbar': { width: '4px' },
    '&::-webkit-scrollbar-thumb': { background: 'rgba(0,229,255,0.2)', borderRadius: '2px' },
  },
  card: {
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '10px', overflow: 'hidden',
    transition: 'border-color 0.2s',
  },
  cardTop: {
    display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px',
  },
  photo: {
    width: '44px', height: '58px', borderRadius: '7px',
    objectFit: 'cover', flexShrink: 0,
    border: '1px solid rgba(0,229,255,0.3)',
  },
  photoPlaceholder: {
    width: '44px', height: '58px', borderRadius: '7px', flexShrink: 0,
    background: 'rgba(0,229,255,0.07)', border: '1px solid rgba(0,229,255,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(0,229,255,0.4)',
  },
  cardInfo: { flex: 1, minWidth: 0 },
  cardName: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.92rem', color: '#fff',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  cardId: {
    fontFamily: '"Inter", sans-serif', fontSize: '0.68rem',
    color: 'rgba(255,255,255,0.35)', marginBottom: '5px',
  },
  cardTags: { display: 'flex', flexWrap: 'wrap', gap: '4px' },
  cardActions: { display: 'flex', gap: '4px', flexShrink: 0 },
  actionBtn: {
    padding: '4px !important', color: 'rgba(255,255,255,0.3) !important',
    '&:hover': { color: '#00E5FF !important', background: 'rgba(0,229,255,0.08) !important' },
  },
  // Notas
  notesArea: {
    padding: '8px 12px 10px',
    borderTop: '1px solid rgba(255,255,255,0.05)',
  },
  notesLabel: {
    fontFamily: '"Rajdhani"', fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)',
    letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '5px',
  },
  notesField: {
    '& .MuiOutlinedInput-root': {
      color: 'rgba(255,255,255,0.75)', fontFamily: '"Inter"', fontSize: '0.78rem',
      background: 'rgba(0,0,0,0.2)', borderRadius: '6px',
      '& fieldset': { borderColor: 'rgba(255,255,255,0.08)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.25)' },
      '&.Mui-focused fieldset': { borderColor: 'rgba(0,229,255,0.5)' },
    },
  },
  notesActions: { display: 'flex', justifyContent: 'flex-end', marginTop: '5px' },
  saveBtn: {
    fontFamily: '"Rajdhani", sans-serif !important', fontWeight: '700 !important',
    fontSize: '0.72rem !important', letterSpacing: '0.8px !important',
    color: '#00E5FF !important', borderColor: 'rgba(0,229,255,0.3) !important',
    borderRadius: '6px !important', padding: '2px 10px !important',
    '&:hover': { background: 'rgba(0,229,255,0.08) !important' },
  },
  emptyState: {
    textAlign: 'center', padding: '30px 16px',
    color: 'rgba(255,255,255,0.25)', fontFamily: '"Rajdhani"', lineHeight: 1.8,
  },
  alertBar: {
    background: 'rgba(255,71,87,0.05)',
    borderTop: '1px solid rgba(255,71,87,0.15)',
    padding: '5px 12px',
    display: 'flex', alignItems: 'center', gap: '6px',
    flexShrink: 0,
  },
}));

// ── Card de un conductor ──────────────────────────────────────────────
const DriverCard = ({ driver, onNotesSaved }) => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const attrs = driver.attributes || {};
  const alertDays = Number(attrs.alertDaysBefore || 30);

  const [notes, setNotes] = useState(attrs.notes || '');
  const [saving, setSaving] = useState(false);
  const [notesChanged, setNotesChanged] = useState(false);

  const expiryFields = [
    { key: 'licenseExpiry', label: 'Lic.' },
    { key: 'medicalExpiry', label: 'Psicofísico' },
    { key: 'vtvExpiry', label: 'VTV' },
  ];

  const hasAlerts = expiryFields.some(({ key }) => {
    const s = getExpiryStatus(attrs[key], alertDays);
    return s === 'expired' || s === 'warning';
  });

  const handleSaveNotes = useCallback(async () => {
    setSaving(true);
    try {
      await fetchOrThrow(`/api/drivers/${driver.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...driver, attributes: { ...attrs, notes } }),
      });
      setNotesChanged(false);
      if (onNotesSaved) onNotesSaved();
    } finally {
      setSaving(false);
    }
  }, [driver, attrs, notes, onNotesSaved]);

  return (
    <div
      className={classes.card}
      style={hasAlerts ? { borderColor: 'rgba(255,71,87,0.3)' } : {}}
    >
      <div className={classes.cardTop}>
        {/* Foto */}
        {attrs.photoUrl || attrs.photoBase64 ? (
          <img src={attrs.photoUrl || attrs.photoBase64} alt={driver.name} className={classes.photo} onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
        ) : (
          <div className={classes.photoPlaceholder}>
            <PersonIcon style={{ fontSize: '20px' }} />
          </div>
        )}

        {/* Info */}
        <div className={classes.cardInfo}>
          <div className={classes.cardName}>{driver.name}</div>
          <div className={classes.cardId}>
            {attrs.licenseCategory && <span style={{ color: '#00E5FF', fontWeight: 700 }}>{attrs.licenseCategory} · </span>}
            {attrs.dni || driver.uniqueId}
          </div>
          <div className={classes.cardTags}>
            {expiryFields.map(({ key, label }) => (
              attrs[key] && (
                <ExpiryTag key={key} label={label} dateStr={attrs[key]} alertDays={alertDays} />
              )
            ))}
            {!attrs.licenseExpiry && !attrs.medicalExpiry && !attrs.vtvExpiry && (
              <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.2)', fontFamily: '"Inter"' }}>Sin fechas registradas</span>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className={classes.cardActions}>
          <Tooltip title="Editar ficha">
            <IconButton
              size="small"
              className={classes.actionBtn}
              onClick={() => navigate(`/settings/driver/${driver.id}`)}
            >
              <EditIcon style={{ fontSize: '16px' }} />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      {/* Notas */}
      <div className={classes.notesArea}>
        <div className={classes.notesLabel}>📝 Notas internas</div>
        <TextField
          className={classes.notesField}
          fullWidth
          size="small"
          multiline
          minRows={2}
          maxRows={4}
          value={notes}
          onChange={(e) => { setNotes(e.target.value); setNotesChanged(true); }}
          placeholder="Agregá observaciones, incidentes, historial..."
        />
        {notesChanged && (
          <div className={classes.notesActions}>
            <Button
              className={classes.saveBtn}
              variant="outlined"
              size="small"
              onClick={handleSaveNotes}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={10} sx={{ color: '#00E5FF' }} /> : <SaveIcon style={{ fontSize: '13px' }} />}
            >
              {saving ? 'Guardando...' : 'Guardar nota'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Panel principal ───────────────────────────────────────────────────
const LegajoPanel = ({ onClose }) => {
  const { classes } = useStyles();
  const navigate = useNavigate();

  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [timestamp, setTimestamp] = useState(Date.now());

  useEffectAsync(async () => {
    setLoading(true);
    try {
      const res = await fetchOrThrow('/api/drivers');
      setDrivers(await res.json());
    } finally {
      setLoading(false);
    }
  }, [timestamp]);

  const filtered = drivers.filter((d) =>
    !search || d.name.toLowerCase().includes(search.toLowerCase())
    || (d.attributes?.dni || '').includes(search)
  );

  const alertCount = drivers.filter((d) => {
    const alertDays = Number(d.attributes?.alertDaysBefore || 30);
    return ['licenseExpiry', 'medicalExpiry', 'vtvExpiry'].some((k) => {
      const s = getExpiryStatus(d.attributes?.[k], alertDays);
      return s === 'expired' || s === 'warning';
    });
  }).length;

  return (
    <div className={classes.root}>
      {/* ── Header ── */}
      <div className={classes.header}>
        <div className={classes.headerLeft}>
          <div className={classes.titleIcon}>
            <PersonIcon style={{ fontSize: '16px' }} />
          </div>
          <div>
            <div className={classes.titleText}>
              Legajo de Choferes
              {drivers.length > 0 && (
                <span style={{
                  marginLeft: '8px', background: 'rgba(0,229,255,0.15)',
                  borderRadius: '10px', padding: '0 7px', fontSize: '0.62rem', color: '#00E5FF',
                  border: '1px solid rgba(0,229,255,0.3)',
                }}>
                  {drivers.length}
                </span>
              )}
            </div>
            <div className={classes.subtitle}>DOCUMENTACIÓN Y VENCIMIENTOS</div>
          </div>
        </div>
        <Tooltip title="Cerrar">
          <IconButton size="small" onClick={onClose} style={{ color: 'rgba(255,255,255,0.4)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>

      {/* Alert bar si hay choferes con docs por vencer */}
      {alertCount > 0 && (
        <div className={classes.alertBar}>
          <WarningAmberIcon style={{ fontSize: '13px', color: '#FF4757' }} />
          <span style={{ fontFamily: '"Rajdhani"', fontSize: '0.72rem', color: '#FF4757', fontWeight: 700 }}>
            {alertCount} conductor{alertCount > 1 ? 'es' : ''} con documentos por vencer o vencidos
          </span>
        </div>
      )}

      {/* ── Búsqueda + Agregar ── */}
      <div className={classes.searchArea}>
        <TextField
          className={classes.searchField}
          size="small"
          placeholder="Buscar por nombre o DNI..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <Tooltip title="Nuevo conductor">
          <Button
            className={classes.addBtn}
            variant="outlined"
            onClick={() => navigate('/settings/driver')}
          >
            <AddIcon style={{ fontSize: '18px' }} />
          </Button>
        </Tooltip>
      </div>

      {/* ── Lista ── */}
      <div className={classes.list}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '30px' }}>
            <CircularProgress size={24} sx={{ color: '#00E5FF' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className={classes.emptyState}>
            <PersonIcon style={{ fontSize: '36px', opacity: 0.15, display: 'block', margin: '0 auto 8px' }} />
            {search ? `Sin resultados para "${search}"` : 'No hay conductores registrados.'}<br />
            {!search && <span style={{ fontSize: '0.72rem' }}>Hacé clic en + para agregar el primero.</span>}
          </div>
        ) : (
          filtered.map((d) => (
            <DriverCard key={d.id} driver={d} onNotesSaved={() => setTimestamp(Date.now())} />
          ))
        )}
      </div>
    </div>
  );
};

export default LegajoPanel;
