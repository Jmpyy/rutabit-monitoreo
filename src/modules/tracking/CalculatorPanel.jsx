import React, { useState, useMemo } from 'react';
import { makeStyles } from 'tss-react/mui';
import {
  IconButton, Tooltip, TextField, InputAdornment, Box, Typography, Divider, Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CalculateIcon from '@mui/icons-material/Calculate';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import RouteIcon from '@mui/icons-material/Route';
import TollIcon from '@mui/icons-material/Toll';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SaveIcon from '@mui/icons-material/Save';
import PersonIcon from '@mui/icons-material/Person';

// ── Estilos Cyberpunk ────────────────────────────────────────────────
const useStyles = makeStyles()(() => ({
  root: {
    position: 'absolute',
    top: '90px', left: '16px',
    width: '380px',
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
    padding: '16px 20px',
    background: 'linear-gradient(90deg, rgba(0,229,255,0.08) 0%, transparent 100%)',
    borderBottom: '1px solid rgba(0,229,255,0.12)',
    flexShrink: 0,
  },
  titleIcon: {
    width: '36px', height: '36px', borderRadius: '10px',
    background: 'rgba(0,229,255,0.12)', border: '1px solid rgba(0,229,255,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00E5FF',
    boxShadow: '0 0 15px rgba(0,229,255,0.2)',
  },
  titleText: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700,
    fontSize: '1.05rem', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase',
  },
  subtitle: { fontSize: '0.65rem', color: 'rgba(0,229,255,0.6)', letterSpacing: '1.5px', fontFamily: '"Inter"' },
  scrollArea: {
    flexGrow: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex', flexDirection: 'column', gap: '20px',
    '&::-webkit-scrollbar': { width: '4px' },
    '&::-webkit-scrollbar-thumb': { background: 'rgba(0,229,255,0.2)', borderRadius: '2px' },
  },
  sectionTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.85rem', color: '#00E5FF',
    fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px',
    display: 'flex', alignItems: 'center', gap: '8px'
  },
  inputGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'
  },
  textField: {
    '& .MuiOutlinedInput-root': {
      color: '#fff', fontFamily: '"Inter", sans-serif', fontSize: '0.85rem',
      background: 'rgba(0,0,0,0.3)', borderRadius: '8px',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.4)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.5)', fontFamily: '"Rajdhani"' },
    '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
    '& .MuiInputAdornment-root .MuiTypography-root': { color: 'rgba(0,229,255,0.6)', fontFamily: '"Rajdhani"', fontWeight: 700 },
  },
  // Panel de Resultados
  resultsBox: {
    background: 'rgba(0,0,0,0.4)', borderRadius: '12px',
    border: '1px solid rgba(0,229,255,0.15)', padding: '16px',
    display: 'flex', flexDirection: 'column', gap: '10px'
  },
  resultRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    fontFamily: '"Inter", sans-serif', fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)',
  },
  resultLabel: { display: 'flex', alignItems: 'center', gap: '6px' },
  resultValue: { fontFamily: '"Fira Code", monospace', fontWeight: 600 },
  divider: { borderColor: 'rgba(255,255,255,0.1)', margin: '4px 0' },
  totalRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px',
    background: 'linear-gradient(90deg, rgba(0,229,255,0.1) 0%, transparent 100%)',
    padding: '10px 12px', borderRadius: '8px', borderLeft: '3px solid #00E5FF'
  },
  totalLabel: { fontFamily: '"Rajdhani", sans-serif', fontSize: '1.1rem', fontWeight: 700, color: '#fff', letterSpacing: '1px' },
  totalValue: { fontFamily: '"Rajdhani", sans-serif', fontSize: '1.4rem', fontWeight: 700, color: '#00E5FF', textShadow: '0 0 10px rgba(0,229,255,0.5)' },
  
  actionBtn: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '1px',
    background: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.3)',
    borderRadius: '8px', padding: '10px',
    '&:hover': { background: 'rgba(0,229,255,0.2)', borderColor: '#00E5FF' }
  }
}));

const CalculatorPanel = ({ onClose }) => {
  const { classes } = useStyles();

  // ── Estado de la Cotización ──
  const [params, setParams] = useState({
    origen: '',
    destino: '',
    distanciaKm: '',        // Distancia total
    costoPorKm: '1200',     // Promedio estándar de flete por KM
    peajesCosto: '',        // Peajes
    margenGananciaPct: '30' // % de ganancia
  });

  const handleChange = (field) => (event) => {
    setParams({ ...params, [field]: event.target.value });
  };

  // ── Cálculos Reactivos ──
  const calculations = useMemo(() => {
    const dKm = parseFloat(params.distanciaKm) || 0;
    const costoKm = parseFloat(params.costoPorKm) || 0;
    const pPeajes = parseFloat(params.peajesCosto) || 0;
    const margenPct = parseFloat(params.margenGananciaPct) || 0;

    // 1. Costo Base de Traslado (Distancia x Costo Promedio por KM)
    const costoOperativoKM = dKm * costoKm;
    // 2. Subtotal Operativo (Traslado + Peajes)
    const subtotal = costoOperativoKM + pPeajes;
    // 3. Ganancia
    const gananciaRequerida = subtotal * (margenPct / 100);
    // 4. Total Sugerido
    const precioSugerido = subtotal + gananciaRequerida;

    return {
      costoOperativoKM,
      subtotal,
      gananciaRequerida,
      precioSugerido
    };
  }, [params]);

  const formatCurrency = (val) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(val);

  return (
    <div className={classes.root}>
      {/* ── HEADER ── */}
      <div className={classes.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className={classes.titleIcon}>
            <CalculateIcon />
          </div>
          <div>
            <div className={classes.titleText}>Cotizador de Viajes</div>
            <div className={classes.subtitle}>PROYECCIÓN DE COSTOS</div>
          </div>
        </div>
        <Tooltip title="Cerrar">
          <IconButton size="small" onClick={onClose} style={{ color: 'rgba(255,255,255,0.4)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>

      <div className={classes.scrollArea}>
        
        {/* ── 1. RUTA ── */}
        <Box>
          <div className={classes.sectionTitle}><RouteIcon fontSize="small" /> Datos de la Ruta</div>
          <Box display="flex" flexDirection="column" gap="12px">
            <TextField 
              size="small" fullWidth className={classes.textField} label="Origen" 
              value={params.origen} onChange={handleChange('origen')} placeholder="Ej. Buenos Aires" 
            />
            <TextField 
              size="small" fullWidth className={classes.textField} label="Destino" 
              value={params.destino} onChange={handleChange('destino')} placeholder="Ej. Rosario" 
            />
            <TextField 
              size="small" fullWidth className={classes.textField} label="Distancia Total (Ida y Vuelta)" type="number"
              value={params.distanciaKm} onChange={handleChange('distanciaKm')} placeholder="Total en Kilómetros"
              InputProps={{ endAdornment: <InputAdornment position="end"><Typography>KM</Typography></InputAdornment> }}
            />
          </Box>
        </Box>

        {/* ── 2. LOGÍSTICA BÁSICA ── */}
        <Box>
          <div className={classes.sectionTitle}><LocalGasStationIcon fontSize="small" /> Costos Operativos</div>
          <div className={classes.inputGrid}>
            <TextField 
              size="small" className={classes.textField} label="Costo Base por KM" type="number"
              value={params.costoPorKm} onChange={handleChange('costoPorKm')}
              InputProps={{ startAdornment: <InputAdornment position="start"><Typography>$</Typography></InputAdornment> }}
            />
            <TextField 
              size="small" className={classes.textField} label="Peajes (Total)" type="number"
              value={params.peajesCosto} onChange={handleChange('peajesCosto')}
              InputProps={{ startAdornment: <InputAdornment position="start"><Typography>$</Typography></InputAdornment> }}
            />
          </div>
        </Box>

        {/* ── 3. RENTABILIDAD ── */}
        <Box>
          <div className={classes.sectionTitle}><AttachMoneyIcon fontSize="small" /> Negocio</div>
          <TextField 
            size="small" fullWidth className={classes.textField} label="Margen de Ganancia / Contingencia" type="number"
            value={params.margenGananciaPct} onChange={handleChange('margenGananciaPct')}
            InputProps={{ endAdornment: <InputAdornment position="end"><Typography>%</Typography></InputAdornment> }}
            helperText={<span style={{color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem'}}>*Se calcula sobre los costos operativos totales</span>}
          />
        </Box>

        {/* ── RESULTADOS (TICKET) ── */}
        <Box className={classes.resultsBox}>
          <div className={classes.sectionTitle} style={{ color: '#fff', marginBottom: '8px' }}>
            <AssignmentIcon fontSize="small" style={{ color: 'rgba(255,255,255,0.5)' }}/> Resumen de Cotización
          </div>
          
          <div className={classes.resultRow}>
            <span className={classes.resultLabel}>
              <RouteIcon sx={{ fontSize: '14px', color: 'rgba(0,229,255,0.5)' }}/> Distancia x Costo KM
            </span>
            <span className={classes.resultValue}>{formatCurrency(calculations.costoOperativoKM)}</span>
          </div>
          
          <div className={classes.resultRow}>
            <span className={classes.resultLabel}>
              <TollIcon sx={{ fontSize: '14px', color: 'rgba(0,229,255,0.5)' }}/> Peajes
            </span>
            <span className={classes.resultValue}>{formatCurrency(parseFloat(params.peajesCosto)||0)}</span>
          </div>

          <Divider className={classes.divider} />

          <div className={classes.resultRow}>
            <span className={classes.resultLabel}>Subtotal Operativo</span>
            <span className={classes.resultValue}>{formatCurrency(calculations.subtotal)}</span>
          </div>

          <div className={classes.resultRow}>
            <span className={classes.resultLabel} style={{ color: '#FF8C00' }}>Margen / Ganancia ({params.margenGananciaPct || 0}%)</span>
            <span className={classes.resultValue} style={{ color: '#FF8C00' }}>+{formatCurrency(calculations.gananciaRequerida)}</span>
          </div>

          <div className={classes.totalRow}>
            <span className={classes.totalLabel}>PRECIO FINAL</span>
            <span className={classes.totalValue}>{formatCurrency(calculations.precioSugerido)}</span>
          </div>

        </Box>

        {/* Actions */}
        <Button 
          className={classes.actionBtn} fullWidth 
          startIcon={<SaveIcon />}
          onClick={() => {
            // Lógica futura para guardar cotizaciones en DB
            alert("En la siguiente versión se habilitará el guardado histórico de cotizaciones generadas.");
          }}
        >
          Guardar Cotización
        </Button>

      </div>
    </div>
  );
};
export default CalculatorPanel;
