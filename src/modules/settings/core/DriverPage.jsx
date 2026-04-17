// ==========================================
// 1. IMPORTACIONES Y DEPENDENCIAS
// ==========================================
import { useState, useRef, useCallback, useMemo } from 'react';
import TextField from '@mui/material/TextField';
import {
  Accordion, AccordionSummary, AccordionDetails, Typography, Button, Box,
  FormControl, InputLabel, Select, MenuItem, Chip, Tooltip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import BadgeIcon from '@mui/icons-material/Badge';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import NotesIcon from '@mui/icons-material/Notes';
import { useNavigate } from 'react-router-dom';
import EditItemView from './components/EditItemView';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';
import useSettingsStyles from './common/useSettingsStyles';
import { makeStyles } from 'tss-react/mui';
import { useAdministrator, useManager } from '../../../common/util/permissions';
import { useSelector } from 'react-redux';
import LockPersonIcon from '@mui/icons-material/LockPerson';

// ==========================================
// 2. HELPERS Y COMPONENTES AUXILIARES
// ==========================================
// ── Analizador de vencimiento en días ────────────────────────────────
const getDaysUntil = (dateStr) => {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const ExpiryBadge = ({ dateStr, label, alertDays = 30 }) => {
  const days = getDaysUntil(dateStr);
  if (days === null) return null;
  const expired = days < 0;
  const warning = days >= 0 && days <= alertDays;
  const ok = days > alertDays;
  const color = expired ? '#FF4757' : warning ? '#FF8C00' : '#00C853';
  const bg = expired ? 'rgba(255,71,87,0.12)' : warning ? 'rgba(255,140,0,0.12)' : 'rgba(0,200,83,0.12)';
  const icon = expired
    ? <WarningAmberIcon style={{ fontSize: '13px' }} />
    : ok ? <CheckCircleIcon style={{ fontSize: '13px' }} /> : <WarningAmberIcon style={{ fontSize: '13px' }} />;
  const text = expired ? `${label}: VENCIDO (${Math.abs(days)}d)` : `${label}: ${days}d restantes`;
  return (
    <Chip
      icon={icon}
      label={text}
      size="small"
      style={{
        background: bg, border: `1px solid ${color}55`, color,
        fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.72rem',
      }}
    />
  );
};

// ==========================================
// 3. ESTILOS GLOBALES (TSS React)
// ==========================================
// ── Definición base ──────────────────────────────────────────────────
const useCyberStyles = makeStyles()(() => ({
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
    position: 'relative', zIndex: 1, maxWidth: '800px', margin: '0 auto',
    display: 'flex', flexDirection: 'column', gap: '20px',
  },
  headerBox: {
    background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.1) 0%, rgba(5, 17, 48, 0.8) 100%)',
    backdropFilter: 'blur(12px)', border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '12px', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  headerIconGlow: {
    width: '56px', height: '56px', borderRadius: '12px',
    background: 'rgba(0, 229, 255, 0.15)', border: '1px solid rgba(0, 229, 255, 0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00E5FF',
    boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)', flexShrink: 0,
  },
  titlePre: { fontFamily: '"Rajdhani", sans-serif', color: '#00E5FF', letterSpacing: '2px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' },
  titleMain: { fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1.6rem', fontWeight: 700, letterSpacing: '1px' },
  cyberAccordion: {
    background: 'rgba(5, 17, 48, 0.5) !important', backdropFilter: 'blur(12px) !important',
    border: '1px solid rgba(255,255,255,0.08) !important', borderRadius: '12px !important',
    boxShadow: '0 10px 30px rgba(0,0,0,0.4) !important', overflow: 'hidden', marginBottom: '0 !important',
    '&:before': { display: 'none' },
  },
  accordionSummary: {
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)', background: 'rgba(0, 229, 255, 0.03)',
    padding: '14px 20px !important',
    '& .MuiTypography-root': {
      fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1rem', fontWeight: 600,
      letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '10px',
    },
    '& .MuiSvgIcon-root': { color: '#00E5FF' },
  },
  accordionDetails: {
    padding: '20px !important', display: 'flex', flexDirection: 'column', gap: '16px',
    '& .MuiTextField-root, & .MuiFormControl-root': {
      width: '100%',
      '& .MuiInputBase-root': { background: 'rgba(0, 10, 30, 0.4)', borderRadius: '8px' },
      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.5)' },
      '& .MuiInputBase-input': { color: '#fff', fontFamily: '"Inter", sans-serif' },
      '& .MuiInputLabel-root': { color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600 },
      '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
      '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.4)' },
    },
    '& .MuiSelect-select': { color: '#fff' },
  },
  photoZone: {
    display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap',
  },
  photoPreview: {
    width: '120px', height: '160px', borderRadius: '10px',
    background: 'rgba(0,10,30,0.6)', border: '2px dashed rgba(0,229,255,0.3)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem', fontFamily: '"Inter"', textAlign: 'center',
    overflow: 'hidden', cursor: 'pointer', transition: 'border-color 0.2s',
    '&:hover': { borderColor: '#00E5FF' },
    flexShrink: 0,
  },
  photoInfo: {
    flex: 1,
    display: 'flex', flexDirection: 'column', gap: '8px',
    justifyContent: 'center',
  },
  menuPaper: {
    background: '#040E2A', border: '1px solid rgba(0,229,255,0.25)', color: '#fff',
    '& .MuiMenuItem-root': { fontFamily: '"Rajdhani"', '&:hover': { background: 'rgba(0,229,255,0.08)' } },
  },
  alertBar: {
    display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '10px 14px',
    background: 'rgba(0,0,0,0.2)', borderTop: '1px solid rgba(255,255,255,0.06)',
  },
}));

const LICENSE_CATEGORIES = ['A', 'A1', 'B1', 'B2', 'C', 'D1', 'D2', 'D3', 'E1', 'E2'];

// ==========================================
// 4. REGISTRO PRINCIPAL (DriverPage)
// ==========================================
const DriverPage = () => {
  // --- A. Hooks y Estado Global ---
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const t = useTranslation();
  const navigate = useNavigate();

  const admin = useAdministrator();
  const manager = useManager();
  const user = useSelector((state) => state.session.user);
  const sidebarAccess = user?.attributes?.sidebarAccess || [];
  const hasAccess = (key) => !user?.attributes?.sidebarAccess || sidebarAccess.includes(key);

  // --- B. Bloqueo Transversal Antifraude (IDOR) ---
  if (!admin && !manager && !hasAccess('drivers')) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedDriver']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            No tenés permiso para crear ni editar el Legajo de Choferes.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  // --- C. Local States & Referencias ---
  const [item, setItem] = useState();
  const photoInputRef = useRef(null);

  // --- D. Handlers y Validaciones (useCallback) ---
  const validate = useCallback(() => item && item.name && item.uniqueId, [item]);

  const setAttr = useCallback((key, value) => {
    setItem((prev) => ({ ...prev, attributes: { ...prev?.attributes, [key]: value } }));
  }, []);

  // Eliminamos lógica File API y dejamos solo URL
  // --- E. Alertas de Vencimiento ---
  const alertDays = Number(item?.attributes?.alertDaysBefore || 30);
  
  const expiryFields = useMemo(() => [
    { key: 'licenseExpiry', label: 'Licencia' },
    { key: 'medicalExpiry', label: 'Psicofísico' },
  ], []);

  const hasAlerts = useMemo(() => {
    if (!item) return false;
    return expiryFields.some(({ key }) => {
      const days = getDaysUntil(item.attributes?.[key]);
      return days !== null && days <= alertDays;
    });
  }, [item, expiryFields, alertDays]);

  // --- F. Renderizado Visual ---

  return (
    <EditItemView
      endpoint="drivers"
      item={item}
      setItem={setItem}
      validate={validate}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedDriver']}
    >
      {item && (
        <Box className={classes.cyberRoot}>
          <div className={classes.cyberContainer}>

            {/* ── Header ── */}
            <Box className={classes.headerBox}>
              {item.attributes?.photoUrl ? (
                <img
                  src={item.attributes.photoUrl}
                  alt="Foto"
                  style={{ width: '56px', height: '56px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0, border: '1px solid rgba(0,229,255,0.4)' }}
                  onError={(e) => { e.target.src = ''; e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                />
              ) : null}
              {(!item.attributes?.photoUrl) && (
                <div className={classes.headerIconGlow}>
                  <AssignmentIndIcon style={{ fontSize: '28px' }} />
                </div>
              )}
              <div style={{ flex: 1 }}>
                <Typography className={classes.titlePre}>FICHA DE CONDUCTOR</Typography>
                <Typography className={classes.titleMain}>{item.name ? item.name.toUpperCase() : 'NUEVO CONDUCTOR'}</Typography>
              </div>
              {hasAlerts && (
                <Chip
                  icon={<WarningAmberIcon style={{ fontSize: '14px', color: '#FF8C00' }} />}
                  label="Documentos por vencer"
                  style={{ background: 'rgba(255,140,0,0.12)', border: '1px solid rgba(255,140,0,0.35)', color: '#FF8C00', fontFamily: '"Rajdhani"', fontWeight: 700 }}
                />
              )}
            </Box>

            {/* ── 1. SISTEMA ── */}
            <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><BadgeIcon /> Credenciales del Sistema ({t('sharedRequired')})</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                  <TextField
                    value={item.name || ''}
                    onChange={(e) => setItem({ ...item, name: e.target.value })}
                    label={t('sharedName')}
                    required
                  />
                  <TextField
                    value={item.uniqueId || ''}
                    onChange={(e) => setItem({ ...item, uniqueId: e.target.value })}
                    label="Identificador (DNI o Tag iButton)"
                    required
                  />
                </Box>
              </AccordionDetails>
            </Accordion>

            {/* ── 2. FOTO DEL CHOFER ── */}
            <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><PhotoCameraIcon /> Foto del Conductor</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr' }} gap={2}>
                  <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
                    <div
                      className={classes.photoPreview}
                      style={item.attributes?.photoUrl ? { border: '2px solid rgba(0,229,255,0.5)' } : {}}
                    >
                      {item.attributes?.photoUrl ? (
                        <img
                          src={item.attributes.photoUrl}
                          alt="Foto del conductor"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                        />
                      ) : null}
                      <div style={{ display: item.attributes?.photoUrl ? 'none' : 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <PhotoCameraIcon style={{ fontSize: '28px', opacity: 0.3, marginBottom: '6px' }} />
                        <span>Sin foto</span>
                      </div>
                    </div>

                    <Box flex={1} minWidth="250px" display="flex" flexDirection="column" gap={2}>
                      <TextField
                        value={item.attributes?.photoUrl || ''}
                        onChange={(e) => setAttr('photoUrl', e.target.value)}
                        label="Enlace a la Foto (URL)"
                        placeholder="Ej: https://imgur.com/foto.jpg"
                        fullWidth
                        helperText={<span style={{ color: 'rgba(255,255,255,0.3)', fontFamily: '"Inter"' }}>Pegá un enlace directo a la imagen. Podes usar la pagina de Imgur para subir la foto y obtener el enlace.</span>}
                      />
                      
                      {item.attributes?.photoUrl && (
                        <Button
                          size="small"
                          onClick={() => setAttr('photoUrl', '')}
                          style={{ fontFamily: '"Rajdhani"', color: '#FF4757', borderColor: 'rgba(255,71,87,0.3)', alignSelf: 'flex-start', fontWeight: 700 }}
                          variant="outlined"
                        >
                          Quitar enlace
                        </Button>
                      )}
                    </Box>
                  </Box>
                </Box>
              </AccordionDetails>
            </Accordion>

            {/* ── 3. DATOS DE LICENCIA ── */}
            <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><CreditCardIcon /> Datos de Licencia de Conducir</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                  <TextField
                    value={item.attributes?.licenseNumber || ''}
                    onChange={(e) => setAttr('licenseNumber', e.target.value)}
                    label="Número de licencia"
                    placeholder="Ej: AB-1234567"
                  />
                  <FormControl size="small">
                    <InputLabel>Categoría</InputLabel>
                    <Select
                      value={item.attributes?.licenseCategory || ''}
                      label="Categoría"
                      onChange={(e) => setAttr('licenseCategory', e.target.value)}
                      MenuProps={{ PaperProps: { className: classes.menuPaper } }}
                    >
                      <MenuItem value=""><em>— Sin seleccionar —</em></MenuItem>
                      {LICENSE_CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </Select>
                  </FormControl>
                  <TextField
                    value={item.attributes?.licenseExpiry || ''}
                    onChange={(e) => setAttr('licenseExpiry', e.target.value)}
                    label="Fecha de vencimiento"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    value={item.attributes?.dni || ''}
                    onChange={(e) => setAttr('dni', e.target.value)}
                    label="DNI / CUIL"
                    placeholder="Ej: 30.123.456"
                  />
                </Box>
              </AccordionDetails>
            </Accordion>

            {/* ── 4. ALERTAS DE VENCIMIENTO ── */}
            <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><NotificationsActiveIcon /> Alertas de Vencimiento</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                  <TextField
                    value={item.attributes?.medicalExpiry || ''}
                    onChange={(e) => setAttr('medicalExpiry', e.target.value)}
                    label="Venc. Psicofísico"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    helperText={<span style={{ color: 'rgba(255,255,255,0.3)', fontFamily: '"Inter"' }}>Certificado médico habilitante</span>}
                  />
                  <TextField
                    value={item.attributes?.alertDaysBefore || 30}
                    onChange={(e) => setAttr('alertDaysBefore', Number(e.target.value))}
                    label="Alertar con (días de anticipación)"
                    type="number"
                    inputProps={{ min: 1, max: 180 }}
                    helperText={<span style={{ color: 'rgba(255,255,255,0.3)', fontFamily: '"Inter"' }}>Default: 30 días</span>}
                  />
                </Box>
                {/* Vista previa de los estados */}
                {expiryFields.some(({ key }) => item.attributes?.[key]) && (
                  <div className={classes.alertBar}>
                    <span style={{ fontFamily: '"Rajdhani"', fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', alignSelf: 'center' }}>ESTADO:</span>
                    {expiryFields.map(({ key, label }) => (
                      item.attributes?.[key] && (
                        <ExpiryBadge
                          key={key}
                          dateStr={item.attributes[key]}
                          label={label}
                          alertDays={alertDays}
                        />
                      )
                    ))}
                  </div>
                )}
              </AccordionDetails>
            </Accordion>

            {/* ── 5. DATOS PERSONALES Y CONTACTO ── */}
            <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><ContactPhoneIcon /> Datos Personales y Contacto</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                  <TextField
                    value={item.attributes?.phone || ''}
                    onChange={(e) => setAttr('phone', e.target.value)}
                    label={t('sharedPhone')}
                    type="tel"
                    placeholder="Ej: +54 9 11 1234-5678"
                  />
                  <TextField
                    value={item.attributes?.email || ''}
                    onChange={(e) => setAttr('email', e.target.value)}
                    label={t('userEmail')}
                    type="email"
                  />
                  <TextField
                    value={item.attributes?.birthDate || ''}
                    onChange={(e) => setAttr('birthDate', e.target.value)}
                    label="Fecha de nacimiento"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    value={item.attributes?.emergencyContact || ''}
                    onChange={(e) => setAttr('emergencyContact', e.target.value)}
                    label="Contacto de emergencia"
                    placeholder="Nombre y teléfono"
                  />
                  <TextField
                    value={item.attributes?.address || ''}
                    onChange={(e) => setAttr('address', e.target.value)}
                    label="Domicilio"
                    placeholder="Dirección completa"
                    style={{ gridColumn: '1 / -1' }}
                  />
                  <TextField
                    value={item.attributes?.company || ''}
                    onChange={(e) => setAttr('company', e.target.value)}
                    label="Empresa / Contratista"
                    placeholder="Dejar vacío si es propio"
                  />
                </Box>
              </AccordionDetails>
            </Accordion>

            {/* ── 6. VEHÍCULO ASIGNADO ── */}
            <Accordion elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><DirectionsCarIcon /> Vehículo y Asignación</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                  <TextField
                    value={item.attributes?.assignedVehicle || ''}
                    onChange={(e) => setAttr('assignedVehicle', e.target.value)}
                    label="Vehículo asignado"
                    placeholder="Patente o nombre del vehículo"
                  />
                  <TextField
                    value={item.attributes?.startDate || ''}
                    onChange={(e) => setAttr('startDate', e.target.value)}
                    label="Fecha de ingreso"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                  />
                </Box>
              </AccordionDetails>
            </Accordion>

            {/* ── 7. NOTAS INTERNAS ── */}
            <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><NotesIcon /> Notas Internas</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <TextField
                  value={item.attributes?.notes || ''}
                  onChange={(e) => setAttr('notes', e.target.value)}
                  label="Notas (infracciones, observaciones, historial)"
                  multiline
                  minRows={4}
                  placeholder="Ej: Multado el 15/03 por exceso de velocidad. Advertencia verbal emitida."
                />
              </AccordionDetails>
            </Accordion>

          </div>
        </Box>
      )}
    </EditItemView>
  );
};

export default DriverPage;
