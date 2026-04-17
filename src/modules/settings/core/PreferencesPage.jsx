import { useState } from 'react';
import dayjs from 'dayjs';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Typography, FormControl, InputLabel, Select, MenuItem, Checkbox,
  FormControlLabel, FormGroup, InputAdornment, IconButton, OutlinedInput,
  Autocomplete, TextField, createFilterOptions, Button, Box, Chip,
  Divider,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CachedIcon from '@mui/icons-material/Cached';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import MapIcon from '@mui/icons-material/Map';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import KeyIcon from '@mui/icons-material/Key';
import SaveIcon from '@mui/icons-material/Save';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslation, useTranslationKeys } from '../../../common/ui/LocalizationProvider';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import usePositionAttributes from '../../../common/attributes/usePositionAttributes';
import { prefixString, unprefixString } from '../../../common/util/stringUtils';
import SelectField from '../../../common/ui/SelectField';
import { useCatch } from '../../../reactHelper';
import { sessionActions } from '../../../app/store';
import { useRestriction, useManager, useAdministrator } from '../../../common/util/permissions';
import fetchOrThrow from '../../../common/util/fetchOrThrow';

// ─── Campos de info de dispositivo ───────────────────────────────────
const deviceFields = [
  { id: 'name', name: 'Nombre' },
  { id: 'uniqueId', name: 'ID único' },
  { id: 'phone', name: 'Teléfono' },
  { id: 'model', name: 'Modelo' },
  { id: 'contact', name: 'Contacto' },
  { id: 'driverUniqueId', name: 'Conductor' },
];

// ─── Estilos ──────────────────────────────────────────────────────────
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
  pageHeader: {
    background: 'linear-gradient(135deg, rgba(0,229,255,0.06) 0%, rgba(0,10,30,0.6) 100%)',
    border: '1px solid rgba(0,229,255,0.15)',
    borderRadius: '14px',
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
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
  headerIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'rgba(0,229,255,0.1)',
    border: '1px solid rgba(0,229,255,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerTitle: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '1.3rem',
    color: '#fff',
    letterSpacing: '1px',
  },
  headerSub: {
    fontSize: '0.75rem',
    color: 'rgba(255,255,255,0.45)',
    fontFamily: '"Inter", sans-serif',
    marginTop: '2px',
  },
  section: {
    background: 'rgba(4,14,42,0.6)',
    border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'border-color 0.2s',
    '&:hover': { borderColor: 'rgba(0,229,255,0.22)' },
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
  sectionLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  sectionIcon: {
    width: '32px',
    height: '32px',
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
  sectionSub: {
    fontSize: '0.68rem',
    color: 'rgba(255,255,255,0.4)',
    fontFamily: '"Inter", sans-serif',
  },
  sectionBody: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    borderTop: '1px solid rgba(0,229,255,0.08)',
  },
  field: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.5)',
      borderRadius: '8px',
      color: '#fff',
      fontFamily: '"Inter", sans-serif',
      '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.45)' },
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
    '& .MuiAutocomplete-tag': {
      background: 'rgba(0,229,255,0.15)',
      color: '#00E5FF',
      border: '1px solid rgba(0,229,255,0.3)',
    },
    '& .MuiAutocomplete-popupIndicator': { color: 'rgba(255,255,255,0.4)' },
    '& .MuiAutocomplete-clearIndicator': { color: 'rgba(255,255,255,0.4)' },
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.4)' },
  },
  checkLabel: {
    '& .MuiFormControlLabel-label': {
      fontFamily: '"Rajdhani", sans-serif',
      fontSize: '0.9rem',
      color: 'rgba(255,255,255,0.75)',
    },
    '& .MuiCheckbox-root': {
      color: 'rgba(0,229,255,0.35)',
      '&.Mui-checked': { color: '#00E5FF' },
    },
  },
  checkGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '4px 20px',
  },
  tokenBox: {
    background: 'rgba(0,10,30,0.5)',
    border: '1px solid rgba(0,229,255,0.15)',
    borderRadius: '8px',
    padding: '12px',
    fontFamily: '"Courier New", monospace',
    fontSize: '0.75rem',
    color: '#00E5FF',
    wordBreak: 'break-all',
    minHeight: '60px',
    display: 'flex',
    alignItems: 'center',
  },
  tokenActions: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  genBtn: {
    background: 'rgba(0,229,255,0.08) !important',
    border: '1px solid rgba(0,229,255,0.3) !important',
    color: '#00E5FF !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important',
    letterSpacing: '1px !important',
    borderRadius: '8px !important',
    '&:hover': { background: 'rgba(0,229,255,0.16) !important' },
    '&:disabled': { opacity: '0.4 !important' },
  },
  copyBtn: {
    border: '1px solid rgba(255,255,255,0.15) !important',
    color: 'rgba(255,255,255,0.5) !important',
    borderRadius: '8px !important',
    '&:hover': { borderColor: 'rgba(255,255,255,0.3) !important' },
    '&:disabled': { opacity: '0.3 !important' },
  },
  actionBar: {
    display: 'flex',
    gap: '12px',
    paddingTop: '8px',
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
    '&:hover': { boxShadow: '0 4px 25px rgba(0,229,255,0.4) !important' },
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
  menuPaper: {
    background: '#040E2A',
    border: '1px solid rgba(0,229,255,0.25)',
    color: '#fff',
    '& .MuiMenuItem-root': {
      fontFamily: '"Rajdhani", sans-serif',
      '&:hover': { background: 'rgba(0,229,255,0.08)' },
    },
  },
  label: {
    fontSize: '0.72rem',
    color: 'rgba(255,255,255,0.4)',
    fontFamily: '"Inter", sans-serif',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '4px',
  },
}));

// ─── Sección colapsable ───────────────────────────────────────────────
const Section = ({ icon, iconBg, iconColor, title, subtitle, defaultOpen = false, children }) => {
  const { classes } = useStyles();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={classes.section}>
      <div className={classes.sectionHeader} onClick={() => setOpen((v) => !v)}>
        <div className={classes.sectionLeft}>
          <Box className={classes.sectionIcon} sx={{ background: iconBg }}>
            <Box sx={{ fontSize: '17px', color: iconColor, display: 'flex' }}>{icon}</Box>
          </Box>
          <div>
            <div className={classes.sectionTitle}>{title}</div>
            {subtitle && <div className={classes.sectionSub}>{subtitle}</div>}
          </div>
        </div>
        {open
          ? <ExpandLessIcon style={{ color: 'rgba(0,229,255,0.5)', fontSize: '20px' }} />
          : <ExpandMoreIcon style={{ color: 'rgba(255,255,255,0.3)', fontSize: '20px' }} />}
      </div>
      {open && <div className={classes.sectionBody}>{children}</div>}
    </div>
  );
};

// ─── Página ───────────────────────────────────────────────────────────
const PreferencesPage = () => {
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const t = useTranslation();
  const readonly = useRestriction('readonly');

  const user = useSelector((state) => state.session.user);
  const [attributes, setAttributes] = useState(user.attributes);

  const [token, setToken] = useState(null);
  const [tokenExpiration, setTokenExpiration] = useState(
    dayjs().add(1, 'week').locale('en').format('YYYY-MM-DD'),
  );

  const positionAttributes = usePositionAttributes(t);
  const filter = createFilterOptions();

  const alarms = useTranslationKeys((it) => it.startsWith('alarm')).map((it) => ({
    key: unprefixString('alarm', it),
    name: t(it),
  }));

  const generateToken = useCatch(async () => {
    const expiration = dayjs(tokenExpiration, 'YYYY-MM-DD').toISOString();
    const response = await fetchOrThrow('/api/session/token', {
      method: 'POST',
      body: new URLSearchParams(`expiration=${expiration}`),
    });
    setToken(await response.text());
  });

  const handleSave = useCatch(async () => {
    const response = await fetchOrThrow(`/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...user, attributes }),
    });
    dispatch(sessionActions.updateUser(await response.json()));
    navigate(-1);
  });

  const manager = useManager();
  const admin = useAdministrator();

  // ─── BLOQUEO DE ACCESO PARA SUB-USUARIOS ───
  if (!manager && !admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedPreferences']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#fff', fontFamily: '"Rajdhani"' }}>
          <Box sx={{ fontSize: '64px', color: '#FF4757', mb: 2 }}>
            <KeyIcon fontSize="inherit" />
          </Box>
          <Typography variant="h4" style={{ color: '#FF4757', fontWeight: 700, marginBottom: '8px', letterSpacing: '2px', textTransform: 'uppercase' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography style={{ color: 'rgba(255,255,255,0.6)', fontFamily: '"Inter"', marginBottom: '24px' }}>
            Tu perfil no tiene los privilegios necesarios para modificar preferencias.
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
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedPreferences']}>
      <div className={classes.root}>

        {/* ── Header ── */}
        <div className={classes.pageHeader}>
          <div className={classes.headerIcon}>
            <Box sx={{ fontSize: '22px', color: '#00E5FF', display: 'flex' }}><TuneIcon /></Box>
          </div>
          <div>
            <div className={classes.headerTitle}>Centro de Preferencias</div>
            <div className={classes.headerSub}>Personalización de la experiencia de monitoreo</div>
          </div>
        </div>

        {!readonly && (
          <>
            {/* ── Sección: Mapa ── */}
            <Section
              icon={<MapIcon />}
              iconBg="rgba(0,180,216,0.12)"
              iconColor="#00B4D8"
              title="Comportamiento del Mapa"
              subtitle="Popup de vehículos, rutas y visualización"
              defaultOpen
            >
              {/* Info popup de posición */}
              <div>
                <div className={classes.label}>Datos en el popup de vehículo</div>
                <Autocomplete
                  className={classes.field}
                  multiple
                  freeSolo
                  options={Object.keys(positionAttributes)}
                  getOptionLabel={(option) => {
                    if (typeof option === 'object' && option.inputValue) return option.inputValue;
                    return positionAttributes[option]?.name || option;
                  }}
                  value={attributes.positionItems?.split(',') || ['fixTime', 'address', 'speed', 'totalDistance']}
                  onChange={(_, newValue) => {
                    setAttributes({
                      ...attributes,
                      positionItems: newValue.map((x) => (typeof x === 'string' ? x : x.inputValue)).join(','),
                    });
                  }}
                  filterOptions={(options, params) => {
                    const filtered = filter(options, params);
                    if (params.inputValue && !options.includes(params.inputValue)) {
                      filtered.push({ inputValue: params.inputValue, name: `Agregar "${params.inputValue}"` });
                    }
                    return filtered;
                  }}
                  renderOption={(props, option) => (
                    <li
                      {...props}
                      style={{
                        fontFamily: '"Rajdhani", sans-serif',
                        color: '#fff',
                        fontSize: '0.9rem',
                      }}
                    >
                      {option.name ? option.name : (positionAttributes[option]?.name || option)}
                    </li>
                  )}
                  componentsProps={{
                    paper: {
                      sx: {
                        background: '#040E2A',
                        border: '1px solid rgba(0,229,255,0.25)',
                        borderRadius: '8px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                        '& .MuiAutocomplete-listbox': {
                          padding: '4px',
                          '& .MuiAutocomplete-option': {
                            borderRadius: '6px',
                            fontFamily: '"Rajdhani", sans-serif',
                            color: '#fff',
                            '&:hover': { background: 'rgba(0,229,255,0.08)' },
                            '&[aria-selected="true"]': { background: 'rgba(0,229,255,0.15)' },
                            '&.Mui-focused': { background: 'rgba(0,229,255,0.1)' },
                          },
                        },
                      },
                    },
                  }}
                  renderInput={(params) => (
                    <TextField {...params} label="Campos visibles en popup" />
                  )}
                />
              </div>

              <Divider sx={{ borderColor: 'rgba(0,229,255,0.08)' }} />

              {/* Rutas en vivo */}
              <FormControl className={classes.field} fullWidth size="small">
                <InputLabel>Rutas en tiempo real</InputLabel>
                <Select
                  label="Rutas en tiempo real"
                  value={attributes.mapLiveRoutes || 'none'}
                  onChange={(e) => setAttributes({ ...attributes, mapLiveRoutes: e.target.value })}
                  MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                >
                  <MenuItem value="none">Deshabilitado</MenuItem>
                  <MenuItem value="selected">Solo dispositivo seleccionado</MenuItem>
                  <MenuItem value="all">Todos los dispositivos</MenuItem>
                </Select>
              </FormControl>

              {/* Mostrar dirección */}
              <FormControl className={classes.field} fullWidth size="small">
                <InputLabel>Mostrar dirección de movimiento</InputLabel>
                <Select
                  label="Mostrar dirección de movimiento"
                  value={attributes.mapDirection || 'selected'}
                  onChange={(e) => setAttributes({ ...attributes, mapDirection: e.target.value })}
                  MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                >
                  <MenuItem value="none">Ninguno</MenuItem>
                  <MenuItem value="selected">Solo dispositivo seleccionado</MenuItem>
                  <MenuItem value="all">Todos los dispositivos</MenuItem>
                </Select>
              </FormControl>

              <Divider sx={{ borderColor: 'rgba(0,229,255,0.08)' }} />

              {/* Checkboxes */}
              <FormGroup className={classes.checkGrid}>
                <FormControlLabel
                  className={classes.checkLabel}
                  control={<Checkbox
                    checked={attributes.hasOwnProperty('mapGeofences') ? attributes.mapGeofences : true}
                    onChange={(e) => setAttributes({ ...attributes, mapGeofences: e.target.checked })}
                  />}
                  label="Mostrar Geo-Zonas"
                />
                <FormControlLabel
                  className={classes.checkLabel}
                  control={<Checkbox
                    checked={attributes.hasOwnProperty('mapFollow') ? attributes.mapFollow : false}
                    onChange={(e) => setAttributes({ ...attributes, mapFollow: e.target.checked })}
                  />}
                  label="Seguir vehículo seleccionado"
                />
                <FormControlLabel
                  className={classes.checkLabel}
                  control={<Checkbox
                    checked={attributes.hasOwnProperty('mapCluster') ? attributes.mapCluster : true}
                    onChange={(e) => setAttributes({ ...attributes, mapCluster: e.target.checked })}
                  />}
                  label="Agrupar marcadores cercanos"
                />
                <FormControlLabel
                  className={classes.checkLabel}
                  control={<Checkbox
                    checked={attributes.hasOwnProperty('mapOnSelect') ? attributes.mapOnSelect : true}
                    onChange={(e) => setAttributes({ ...attributes, mapOnSelect: e.target.checked })}
                  />}
                  label="Abrir popup al seleccionar"
                />
              </FormGroup>
            </Section>

            {/* ── Sección: Vehículos ── */}
            <Section
              icon={<DirectionsCarIcon />}
              iconBg="rgba(0,229,255,0.08)"
              iconColor="#00E5FF"
              title="Lista de Vehículos"
              subtitle="Qué datos mostrar en la lista del panel"
            >
              <FormControl className={classes.field} fullWidth size="small">
                <InputLabel>Dato principal del vehículo</InputLabel>
                <Select
                  label="Dato principal del vehículo"
                  value={attributes.devicePrimary || 'name'}
                  onChange={(e) => setAttributes({ ...attributes, devicePrimary: e.target.value })}
                  MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                >
                  {deviceFields.map((f) => <MenuItem key={f.id} value={f.id}>{f.name}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl className={classes.field} fullWidth size="small">
                <InputLabel>Dato secundario del vehículo</InputLabel>
                <Select
                  label="Dato secundario del vehículo"
                  value={attributes.deviceSecondary || ''}
                  onChange={(e) => setAttributes({ ...attributes, deviceSecondary: e.target.value })}
                  MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                >
                  <MenuItem value="">— Ninguno —</MenuItem>
                  {deviceFields.map((f) => <MenuItem key={f.id} value={f.id}>{f.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Section>

            {/* ── Sección: Alertas sonoras ── */}
            <Section
              icon={<VolumeUpIcon />}
              iconBg="rgba(255,107,53,0.1)"
              iconColor="#FF6B35"
              title="Alertas Sonoras"
              subtitle="Notificaciones con audio al ocurrir eventos"
            >
              <SelectField
                className={classes.field}
                multiple
                value={attributes.soundEvents?.split(',') || []}
                onChange={(e) => setAttributes({ ...attributes, soundEvents: e.target.value.join(',') })}
                endpoint="/api/notifications/types"
                keyGetter={(it) => it.type}
                titleGetter={(it) => t(prefixString('event', it.type))}
                label="Eventos con sonido"
              />
              <SelectField
                className={classes.field}
                multiple
                value={attributes.soundAlarms?.split(',') || ['sos']}
                onChange={(e) => setAttributes({ ...attributes, soundAlarms: e.target.value.join(',') })}
                data={alarms}
                keyGetter={(it) => it.key}
                titleGetter={(it) => it.name}
                label="Alarmas con sonido"
              />
            </Section>
          </>
        )}

        {/* ── Sección: Token de API (todos los rangos) ── */}
        <Section
          icon={<KeyIcon />}
          iconBg="rgba(224,64,251,0.1)"
          iconColor="#E040FB"
          title="Token de Acceso API"
          subtitle="Para integraciones externas o acceso programático"
        >
          <div>
            <div className={classes.label}>Fecha de vencimiento del token</div>
            <TextField
              className={classes.field}
              type="date"
              value={tokenExpiration}
              onChange={(e) => { setTokenExpiration(e.target.value); setToken(null); }}
              InputLabelProps={{ shrink: true }}
              size="small"
              fullWidth
            />
          </div>
          <div className={classes.tokenBox}>
            {token || <span style={{ color: 'rgba(255,255,255,0.2)', fontFamily: '"Inter"', fontSize: '0.8rem' }}>
              El token generado aparecerá aquí…
            </span>}
          </div>
          <div className={classes.tokenActions}>
            <Button
              className={classes.genBtn}
              variant="outlined"
              onClick={generateToken}
              disabled={!!token}
              startIcon={<CachedIcon />}
            >
              Generar Token
            </Button>
            <Button
              className={classes.copyBtn}
              variant="outlined"
              onClick={() => navigator.clipboard.writeText(token)}
              disabled={!token}
              startIcon={<ContentCopyIcon />}
            >
              Copiar
            </Button>
          </div>
        </Section>

        {/* ── Barra de acción ── */}
        {!readonly && (
          <div className={classes.actionBar}>
            <Button className={classes.cancelBtn} variant="outlined" onClick={() => navigate(-1)}>
              Cancelar
            </Button>
            <Button className={classes.saveBtn} variant="contained" onClick={handleSave} startIcon={<SaveIcon />}>
              Guardar Preferencias
            </Button>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default PreferencesPage;
