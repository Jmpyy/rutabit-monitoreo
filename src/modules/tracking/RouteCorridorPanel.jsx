import React, { useState, useRef, useCallback } from 'react';
import { makeStyles } from 'tss-react/mui';
import { useSelector } from 'react-redux';
import {
  Typography, IconButton, Button, Tooltip, Divider,
  LinearProgress, Select, MenuItem, FormControl,
  Chip, Collapse, Badge,
} from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import RouteIcon from '@mui/icons-material/Route';
import CloseIcon from '@mui/icons-material/Close';
import StraightenIcon from '@mui/icons-material/Straighten';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import AddRoadIcon from '@mui/icons-material/AddRoad';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { kml as kmlToGeoJson } from '@tmcw/togeojson';
import length from '@turf/length';
import CyberDialog from '../../common/ui/CyberDialog';

// ─── Paleta cyberpunk (nunca verde ni amarillo tipo tráfico) ──────────
const DEVICE_PALETTE = [
  '#00E5FF', '#E040FB', '#FF6B35', '#7B61FF',
  '#FF0099', '#00B4D8', '#FF4757', '#1E90FF',
  '#FF8C42', '#DA77F2', '#F72585', '#4CC9F0',
];

export const getDeviceColor = (deviceId, allDeviceIds) => {
  if (!deviceId) return DEVICE_PALETTE[0];
  const idx = allDeviceIds.indexOf(String(deviceId));
  return DEVICE_PALETTE[Math.abs(idx) % DEVICE_PALETTE.length];
};

const genId = () => `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const useStyles = makeStyles()(() => ({
  root: {
    position: 'absolute',
    top: '90px',
    left: '16px',
    width: '330px',
    maxHeight: 'calc(100vh - 110px)',
    display: 'flex',
    flexDirection: 'column',
    background: 'linear-gradient(145deg, rgba(4,14,42,0.97) 0%, rgba(8,25,65,0.97) 100%)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '16px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.7), inset 0 1px 0 rgba(0,229,255,0.08)',
    color: '#fff',
    fontFamily: 'Rajdhani, sans-serif',
    overflow: 'hidden',
    zIndex: 50,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '13px 16px',
    background: 'linear-gradient(90deg, rgba(0,229,255,0.08) 0%, transparent 100%)',
    borderBottom: '1px solid rgba(0,229,255,0.12)',
    flexShrink: 0,
  },
  titleArea: { display: 'flex', alignItems: 'center', gap: '10px' },
  titleIcon: {
    width: '30px', height: '30px', borderRadius: '8px',
    background: 'rgba(0,229,255,0.12)',
    border: '1px solid rgba(0,229,255,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#00E5FF',
  },
  titleText: {
    fontFamily: 'Rajdhani, sans-serif', fontWeight: 700,
    fontSize: '0.95rem', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase',
  },
  subtitle: { fontSize: '0.62rem', color: 'rgba(0,229,255,0.65)', letterSpacing: '1.5px' },
  body: { padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px', flexShrink: 0 },
  // Selector
  selectorLabel: {
    fontSize: '0.68rem', color: 'rgba(255,255,255,0.45)',
    letterSpacing: '1.5px', textTransform: 'uppercase',
    marginBottom: '5px', fontFamily: 'Rajdhani, sans-serif',
  },
  selectControl: {
    '& .MuiOutlinedInput-root': {
      color: '#fff', fontFamily: 'Rajdhani, sans-serif', fontSize: '0.88rem',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.25)' },
      '&:hover fieldset': { borderColor: '#00E5FF' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
    },
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.4)' },
  },
  colorBar: { height: '3px', borderRadius: '2px', transition: 'all 0.3s' },
  uploadBtn: {
    border: '1px dashed rgba(0,229,255,0.35) !important',
    fontFamily: 'Rajdhani, sans-serif !important', fontWeight: '700 !important',
    letterSpacing: '1px !important', borderRadius: '10px !important',
    padding: '9px !important', transition: 'all 0.25s !important',
    '&:hover': {
      background: 'rgba(0,229,255,0.07) !important',
      boxShadow: '0 0 12px rgba(0,229,255,0.15) !important',
    },
  },
  // Lista de corredores
  listContainer: {
    overflowY: 'auto', flexGrow: 1,
    padding: '0 16px 14px',
    display: 'flex', flexDirection: 'column', gap: '8px',
    '&::-webkit-scrollbar': { width: '4px' },
    '&::-webkit-scrollbar-track': { background: 'transparent' },
    '&::-webkit-scrollbar-thumb': { background: 'rgba(0,229,255,0.25)', borderRadius: '2px' },
  },
  // Tarjeta de corredor
  corridorCard: {
    background: 'rgba(0,0,0,0.25)',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.07)',
    overflow: 'hidden',
    transition: 'all 0.2s',
  },
  cardHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '8px 12px',
    cursor: 'pointer',
    transition: 'background 0.2s',
    '&:hover': { background: 'rgba(255,255,255,0.03)' },
  },
  cardHeaderLeft: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
  cardName: {
    fontFamily: 'Rajdhani', fontWeight: 600, fontSize: '0.82rem',
    color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
    maxWidth: '140px',
  },
  cardBody: { padding: '8px 12px 10px', borderTop: '1px solid rgba(255,255,255,0.06)' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '10px' },
  infoItem: { display: 'flex', flexDirection: 'column', gap: '2px' },
  infoLabel: {
    fontSize: '0.62rem', color: 'rgba(255,255,255,0.4)',
    fontFamily: 'Rajdhani', letterSpacing: '0.8px', textTransform: 'uppercase',
  },
  infoValue: { fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '0.82rem' },
  deleteBtn: {
    background: 'transparent !important',
    border: '1px solid rgba(255,71,87,0.3) !important',
    color: '#FF4757 !important',
    fontFamily: 'Rajdhani, sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '0.8px !important',
    borderRadius: '8px !important', padding: '4px 12px !important',
    fontSize: '0.75rem !important',
    '&:hover': { background: 'rgba(255,71,87,0.1) !important' },
  },
  clearAllBtn: {
    background: 'transparent !important',
    border: '1px solid rgba(255,71,87,0.2) !important',
    color: 'rgba(255,71,87,0.7) !important',
    fontFamily: 'Rajdhani, sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important',
    borderRadius: '8px !important', fontSize: '0.72rem !important',
    '&:hover': { background: 'rgba(255,71,87,0.08) !important' },
  },
  hint: {
    fontSize: '0.66rem', color: 'rgba(255,255,255,0.28)',
    fontFamily: 'Rajdhani', textAlign: 'center',
  },
  emptyState: {
    textAlign: 'center', padding: '20px 10px',
    color: 'rgba(255,255,255,0.25)',
    fontFamily: 'Rajdhani', fontSize: '0.82rem', lineHeight: 1.8,
  },
  menuPaper: {
    background: '#040E2A', border: '1px solid rgba(0,229,255,0.3)', color: '#fff',
    '& .MuiMenuItem-root': {
      fontFamily: 'Rajdhani',
      '&:hover': { background: 'rgba(0,229,255,0.08)' },
      '&.Mui-selected': { background: 'rgba(0,229,255,0.13)' },
    },
  },
  dotSm: {
    width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
  },
}));

// ── Componente tarjeta de un corredor ────────────────────────────────
const CorridorCard = ({ corridor, deviceName, onRemove }) => {
  const { classes } = useStyles();
  const [expanded, setExpanded] = useState(true);
  const isDeviated = corridor.status === 'deviated';

  const statusColor = isDeviated ? '#FF4757' : '#00B4D8';

  return (
    <div className={classes.corridorCard} style={{
      borderLeft: `3px solid ${corridor.color}`,
      boxShadow: isDeviated ? `0 0 10px rgba(255,71,87,0.2)` : 'none',
    }}>
      {/* Card Header (siempre visible) */}
      <div className={classes.cardHeader} onClick={() => setExpanded((v) => !v)}>
        <div className={classes.cardHeaderLeft}>
          <span className={classes.dotSm} style={{
            backgroundColor: corridor.color,
            boxShadow: `0 0 5px ${corridor.color}`,
          }} />
          <span className={classes.cardName}>{corridor.name}</span>
          {/* Badge de estado */}
          <Chip
            label={isDeviated ? 'DESVÍO' : 'OK'}
            size="small"
            icon={isDeviated
              ? <WarningAmberIcon style={{ fontSize: '10px', color: statusColor }} />
              : <CheckCircleIcon style={{ fontSize: '10px', color: statusColor }} />
            }
            style={{
              height: '18px', fontSize: '0.6rem', fontFamily: 'Rajdhani', fontWeight: 700,
              letterSpacing: '0.5px',
              backgroundColor: `${statusColor}18`,
              border: `1px solid ${statusColor}40`,
              color: statusColor,
            }}
          />
        </div>
        <IconButton size="small" style={{ color: 'rgba(255,255,255,0.3)', padding: '2px' }}>
          {expanded ? <ExpandLessIcon sx={{ fontSize: '16px' }} /> : <ExpandMoreIcon sx={{ fontSize: '16px' }} />}
        </IconButton>
      </div>

      {/* Card Body (colapsable) */}
      <Collapse in={expanded}>
        <div className={classes.cardBody}>
          <div className={classes.infoGrid}>
            <div className={classes.infoItem}>
              <span className={classes.infoLabel}>Longitud</span>
              <span className={classes.infoValue} style={{ color: corridor.color }}>
                <StraightenIcon sx={{ fontSize: '0.8rem', mr: 0.3, verticalAlign: 'middle' }} />
                {corridor.lengthKm} km
              </span>
            </div>
            <div className={classes.infoItem}>
              <span className={classes.infoLabel}>Tolerancia</span>
              <span className={classes.infoValue} style={{ color: 'rgba(255,255,255,0.6)' }}>50 m</span>
            </div>
            <div className={classes.infoItem} style={{ gridColumn: '1 / -1' }}>
              <span className={classes.infoLabel}>Vehículo asignado</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                <LocalShippingIcon style={{ fontSize: '13px', color: corridor.color }} />
                <span className={classes.infoValue} style={{ color: '#fff', fontSize: '0.8rem' }}>
                  {deviceName || <span style={{ color: 'rgba(255,255,255,0.3)' }}>Sin asignar</span>}
                </span>
              </div>
            </div>
          </div>

          <Button
            className={classes.deleteBtn}
            fullWidth
            variant="outlined"
            startIcon={<DeleteForeverIcon style={{ fontSize: '14px' }} />}
            onClick={() => onRemove(corridor.id)}
          >
            Eliminar corredor
          </Button>
        </div>
      </Collapse>
    </div>
  );
};

// ── Panel Principal ──────────────────────────────────────────────────
const RouteCorridorPanel = ({ onClose }) => {
  const { classes } = useStyles();
  const inputRef = useRef(null);

  const devicesMap = useSelector((state) => state.devices.items);
  const devices = Object.values(devicesMap);
  const deviceIds = devices.map((d) => String(d.id));

  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [loading, setLoading] = useState(false);
  // { [id]: { id, name, lengthKm, color, deviceId, status } }
  const [corridors, setCorridors] = useState({});
  const [dialog, setDialog] = useState({ open: false, title: '', message: '' });

  const activeColor = getDeviceColor(selectedDeviceId, deviceIds);
  const corridorCount = Object.keys(corridors).length;

  const showError = (msg) => setDialog({ open: true, title: 'ERROR', message: msg });

  const extractLineString = (geojson) => {
    const walk = (obj) => {
      if (!obj) return null;
      if (obj.type === 'LineString') return { type: 'Feature', geometry: obj, properties: {} };
      if (obj.type === 'Feature' && obj.geometry?.type === 'LineString') return obj;
      if (obj.type === 'FeatureCollection') {
        for (const f of (obj.features || [])) { const r = walk(f); if (r) return r; }
      }
      return null;
    };
    return walk(geojson);
  };

  // Escuchar desvíos desde el motor del mapa
  React.useEffect(() => {
    const onDeviation = (e) => {
      const { id, distMeters } = e.detail;
      setCorridors((prev) => {
        if (!prev[id]) return prev;
        return { ...prev, [id]: { ...prev[id], status: 'deviated' } };
      });
      // Alerta de desvío
      const corr = corridors[id];
      if (corr) {
        setDialog({
          open: true,
          title: `⚠ DESVÍO — ${corr.name}`,
          message: `El vehículo "${devicesMap[corr.deviceId]?.name || 'asignado'}" se salió del corredor "${corr.name}". Distancia: ${distMeters} metros.`,
        });
      }
    };
    const onTrack = (e) => {
      const { id } = e.detail;
      setCorridors((prev) => {
        if (!prev[id]) return prev;
        return { ...prev, [id]: { ...prev[id], status: 'ok' } };
      });
    };
    window.addEventListener('routeCorridor:deviated', onDeviation);
    window.addEventListener('routeCorridor:ontrack', onTrack);
    return () => {
      window.removeEventListener('routeCorridor:deviated', onDeviation);
      window.removeEventListener('routeCorridor:ontrack', onTrack);
    };
  }, [corridors, devicesMap]);

  const handleFile = async (file) => {
    if (!file) return;
    setLoading(true);
    try {
      const ext = file.name.split('.').pop().toLowerCase();
      let geojson;
      if (ext === 'geojson' || ext === 'json') {
        geojson = JSON.parse(await file.text());
      } else if (ext === 'kml') {
        const doc = new DOMParser().parseFromString(await file.text(), 'application/xml');
        if (doc.querySelector('parsererror')) throw new Error('KML mal formado');
        geojson = kmlToGeoJson(doc);
      } else {
        showError('Solo se aceptan archivos .geojson o .kml'); return;
      }

      const lineFeature = extractLineString(geojson);
      if (!lineFeature) {
        showError('No se encontró un LineString en el archivo.'); return;
      }

      const id = genId();
      const len = length(lineFeature, { units: 'kilometers' });
      const color = activeColor;

      const newCorridor = {
        id,
        name: file.name.replace(/\.(geojson|json|kml)$/i, ''),
        lengthKm: len.toFixed(2),
        color,
        deviceId: selectedDeviceId || null,
        status: 'ok',
      };

      setCorridors((prev) => ({ ...prev, [id]: newCorridor }));

      window.dispatchEvent(new CustomEvent('routeCorridor:add', {
        detail: { id, lineString: lineFeature, color, deviceId: selectedDeviceId || null },
      }));
    } catch (err) {
      showError(`Error procesando el archivo: ${err.message}`);
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = useCallback((id) => {
    window.dispatchEvent(new CustomEvent('routeCorridor:remove', { detail: { id } }));
    setCorridors((prev) => { const c = { ...prev }; delete c[id]; return c; });
  }, []);

  const handleClearAll = () => {
    window.dispatchEvent(new CustomEvent('routeCorridor:clearAll'));
    setCorridors({});
  };

  return (
    <div className={classes.root}>
      {/* ── Header ── */}
      <div className={classes.header}>
        <div className={classes.titleArea}>
          <div className={classes.titleIcon}><RouteIcon style={{ fontSize: '16px' }} /></div>
          <div>
            <div className={classes.titleText}>
              Hoja de Ruta
              {corridorCount > 0 && (
                <span style={{
                  marginLeft: '8px', background: 'rgba(0,229,255,0.2)',
                  border: '1px solid rgba(0,229,255,0.4)', borderRadius: '10px',
                  padding: '0 7px', fontSize: '0.65rem', color: '#00E5FF',
                }}>
                  {corridorCount}
                </span>
              )}
            </div>
            <div className={classes.subtitle}>Corredor & Desvío en Tiempo Real</div>
          </div>
        </div>
        <Tooltip title="Cerrar">
          <IconButton size="small" onClick={onClose} style={{ color: 'rgba(255,255,255,0.4)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>

      {loading && (
        <LinearProgress sx={{
          height: 2, flexShrink: 0,
          '& .MuiLinearProgress-bar': { backgroundColor: activeColor },
          backgroundColor: 'rgba(255,255,255,0.04)',
        }} />
      )}

      {/* ── Controles de carga ── */}
      <div className={classes.body}>
        {/* Selector de camión */}
        <div>
          <div className={classes.selectorLabel}>Asignar vehículo a nueva ruta</div>
          <FormControl fullWidth size="small" className={classes.selectControl}>
            <Select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              displayEmpty
              renderValue={(val) => {
                if (!val) return <span style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'Rajdhani' }}>— Sin asignar —</span>;
                const col = getDeviceColor(val, deviceIds);
                return (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: col, boxShadow: `0 0 4px ${col}`, flexShrink: 0 }} />
                    <LocalShippingIcon style={{ fontSize: '14px', color: col }} />
                    <span style={{ color: '#fff', fontFamily: 'Rajdhani', fontWeight: 600 }}>{devicesMap[val]?.name || val}</span>
                  </span>
                );
              }}
              MenuProps={{ PaperProps: { className: classes.menuPaper } }}
            >
              <MenuItem value="">
                <span style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'Rajdhani' }}>— Sin asignar —</span>
              </MenuItem>
              {devices.map((d) => {
                const col = getDeviceColor(d.id, deviceIds);
                return (
                  <MenuItem key={d.id} value={d.id}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: col, boxShadow: `0 0 4px ${col}`, flexShrink: 0 }} />
                      <LocalShippingIcon style={{ fontSize: '13px', color: col }} />
                      <span style={{ fontFamily: 'Rajdhani', fontWeight: 600, color: '#fff' }}>{d.name}</span>
                    </span>
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          {/* Barra de color dinámica */}
          <div className={classes.colorBar} style={{
            marginTop: '6px',
            background: `linear-gradient(90deg, ${activeColor}, ${activeColor}44)`,
            boxShadow: `0 0 6px ${activeColor}55`,
          }} />
        </div>

        {/* Botón de subida */}
        <input
          ref={inputRef} type="file" accept=".geojson,.json,.kml"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <Button
          className={classes.uploadBtn}
          fullWidth variant="outlined"
          startIcon={<AddRoadIcon />}
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          style={{ borderColor: `${activeColor}55`, color: activeColor }}
        >
          + Agregar corredor (.geojson / .kml)
        </Button>

        <Typography className={classes.hint}>Tolerancia de desvío: 50 metros por corredor</Typography>
      </div>

      {/* ── Lista de corredores activos ── */}
      {corridorCount > 0 ? (
        <>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', flexShrink: 0 }} />
          <div className={classes.listContainer}>
            {Object.values(corridors).map((c) => (
              <CorridorCard
                key={c.id}
                corridor={c}
                deviceName={c.deviceId ? devicesMap[c.deviceId]?.name : null}
                onRemove={handleRemove}
              />
            ))}
          </div>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', flexShrink: 0 }} />
          <div style={{ padding: '10px 16px', flexShrink: 0 }}>
            <Button
              className={classes.clearAllBtn}
              fullWidth variant="outlined"
              startIcon={<DeleteSweepIcon style={{ fontSize: '14px' }} />}
              onClick={handleClearAll}
            >
              Eliminar todos los corredores
            </Button>
          </div>
        </>
      ) : (
        <div className={classes.emptyState}>
          <RouteIcon style={{ fontSize: '32px', opacity: 0.15, display: 'block', margin: '0 auto 8px' }} />
          No hay corredores activos.<br />Subí un archivo para comenzar.
        </div>
      )}

      <CyberDialog
        open={dialog.open}
        title={dialog.title}
        message={dialog.message}
        type="error"
        onClose={() => setDialog((d) => ({ ...d, open: false }))}
      />
    </div>
  );
};

export default RouteCorridorPanel;
