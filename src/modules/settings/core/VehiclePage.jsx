import { useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  FormControlLabel, Checkbox, TextField, Button,
  Box, Divider, InputAdornment, Chip, Tooltip, Switch, MenuItem,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { MuiFileInput } from 'mui-file-input';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import TwoWheelerIcon from '@mui/icons-material/TwoWheeler';
import AgriculturalIcon from '@mui/icons-material/Agriculture';
import ConstructionIcon from '@mui/icons-material/Construction';
import LocalPoliceIcon from '@mui/icons-material/LocalPolice';
import BoatIcon from '@mui/icons-material/DirectionsBoat';
import BadgeIcon from '@mui/icons-material/Badge';
import SettingsIcon from '@mui/icons-material/Settings';
import QrCodeIcon from '@mui/icons-material/QrCode';
import CategoryIcon from '@mui/icons-material/Category';
import ImageIcon from '@mui/icons-material/Image';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import PhoneIcon from '@mui/icons-material/Phone';
import PersonIcon from '@mui/icons-material/Person';
import BuildIcon from '@mui/icons-material/Build';
import WifiIcon from '@mui/icons-material/Wifi';
import FireExtinguisherIcon from '@mui/icons-material/FireExtinguisher';
import GppGoodIcon from '@mui/icons-material/GppGood';
import TireRepairIcon from '@mui/icons-material/TireRepair';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import ScaleIcon from '@mui/icons-material/Scale';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import MapIcon from '@mui/icons-material/Map';

import EditItemView from './components/EditItemView';
import SelectField from '../../../common/ui/SelectField';
import LinkSwitchList from '../../../common/ui/LinkSwitchList';
import { formatNotificationTitle } from '../../../common/util/formatter';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import { useAdministrator, useManager, useDeviceReadonly } from '../../../common/util/permissions';
import { useDispatch, useSelector } from 'react-redux';
import { errorsActions } from '../../../app/store';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import SettingsMenu from './components/SettingsMenu';
import PageLayout from '../../../common/ui/PageLayout';
import { useCatch } from '../../../reactHelper';
import fetchOrThrow from '../../../common/util/fetchOrThrow';

const CAT_MAP = {
  default:      { label: 'Automóvil',   Icon: DirectionsCarIcon,   color: '#00E5FF', bg: 'rgba(0,229,255,0.12)' },
  truck:        { label: 'Camión',      Icon: LocalShippingIcon,   color: '#FF6B35', bg: 'rgba(255,107,53,0.12)' },
  truck_chasis: { label: 'Camión Chasis', Icon: LocalShippingIcon,   color: '#FF6B35', bg: 'rgba(255,107,53,0.12)' },
  trailer:      { label: 'Acoplado/Semi', Icon: LocalShippingIcon, color: '#FF9100', bg: 'rgba(255,145,0,0.12)' },
  van:          { label: 'Furgón',      Icon: DirectionsBusIcon,   color: '#E040FB', bg: 'rgba(224,64,251,0.12)' },
  tractor:      { label: 'Tractor',     Icon: AgriculturalIcon,    color: '#00C853', bg: 'rgba(0,200,83,0.12)' },
  bus:          { label: 'Colectivo',   Icon: DirectionsBusIcon,   color: '#FFC107', bg: 'rgba(255,193,7,0.12)' },
  motorcycle:   { label: 'Moto',        Icon: TwoWheelerIcon,      color: '#E040FB', bg: 'rgba(224,64,251,0.12)' },
};

const FUEL_TYPES = [
  { id: 'diesel', name: 'Diesel / Gasoil' },
  { id: 'nafta', name: 'Nafta' },
  { id: 'gnc', name: 'GNC / Gas' },
  { id: 'electric', name: 'Eléctrico' },
];

const useStyles = makeStyles()(() => ({
  pageWrap: { width: '100%', maxWidth: '100%', margin: '0 auto', padding: '20px 24px 80px', display: 'flex', flexDirection: 'column', gap: '16px' },
  header: {
    background: 'linear-gradient(135deg, rgba(0,200,83,0.1) 0%, rgba(0,10,30,0.85) 100%)', border: '1px solid rgba(0,200,83,0.25)',
    borderRadius: '16px', padding: '24px 28px', display: 'flex', alignItems: 'center', gap: '20px', position: 'relative', overflow: 'hidden',
    '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg, transparent 0%, #00C853 30%, #69F0AE 50%, #00C853 70%, transparent 100%)' },
  },
  headerIconWrap: {
    width: '60px', height: '60px', borderRadius: '16px', flexShrink: 0,
    background: 'linear-gradient(135deg, rgba(0,200,83,0.25), rgba(0,200,83,0.08))', border: '1px solid rgba(0,200,83,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(0,200,83,0.15)',
  },
  headerTitle: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 800, fontSize: '1.6rem', color: '#fff', letterSpacing: '2px',
    background: 'linear-gradient(135deg, #fff 30%, #00C853)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  headerSub: { fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', fontFamily: '"Inter"', marginTop: '4px' },
  idChip: {
    background: 'rgba(0,200,83,0.1)', border: '1px solid rgba(0,200,83,0.2)', color: '#00C853',
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '1px',
    padding: '2px 10px', borderRadius: '20px', alignSelf: 'flex-start', marginTop: '6px',
  },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: '18px', alignItems: 'start', '@media (max-width:900px)': { gridTemplateColumns: '1fr' } },
  leftCol: { display: 'flex', flexDirection: 'column', gap: '14px' },
  previewCard: { background: 'rgba(4,14,42,0.8)', border: '1px solid rgba(0,200,83,0.2)', borderRadius: '14px', overflow: 'hidden', position: 'sticky', top: '20px' },
  previewLabel: {
    background: 'rgba(0,200,83,0.05)', borderBottom: '1px solid rgba(0,200,83,0.1)', padding: '10px 16px',
    fontFamily: '"Rajdhani", sans-serif', fontSize: '0.72rem', fontWeight: 700, color: 'rgba(0,200,83,0.7)', letterSpacing: '2px', textTransform: 'uppercase',
  },
  previewBody: { padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' },
  previewVehicle: { display: 'flex', alignItems: 'center', gap: '12px' },
  previewIcon: { width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 15px rgba(0,200,83,0.12)' },
  previewName: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#fff', letterSpacing: '0.5px' },
  previewId: { fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Courier New", monospace', marginTop: '2px' },
  previewMeta: { display: 'flex', flexDirection: 'column', gap: '8px' },
  previewRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' },
  previewRowLabel: { fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '0.8px' },
  previewRowValue: { fontSize: '0.77rem', color: 'rgba(255,255,255,0.7)', fontFamily: '"Rajdhani"', fontWeight: 600 },
  section: { background: 'rgba(4,14,42,0.6)', border: '1px solid rgba(0,200,83,0.12)', borderRadius: '12px', overflow: 'hidden', transition: 'border-color 0.2s', '&:hover': { borderColor: 'rgba(0,200,83,0.22)' } },
  sectionHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', cursor: 'pointer', background: 'rgba(0,200,83,0.025)', transition: 'background 0.2s', '&:hover': { background: 'rgba(0,200,83,0.05)' } },
  sectionLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  sectionIconBox: { width: '34px', height: '34px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sectionTitle: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.88rem', color: '#fff', letterSpacing: '1.5px', textTransform: 'uppercase' },
  sectionSub: { fontSize: '0.65rem', color: 'rgba(255,255,255,0.38)', fontFamily: '"Inter"', marginTop: '1px' },
  sectionBody: { padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '1px solid rgba(0,200,83,0.07)' },
  field: {
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.6)', borderRadius: '10px', color: '#fff', fontFamily: '"Inter"',
      '& fieldset': { borderColor: 'rgba(0,200,83,0.18)' },
      '&:hover fieldset': { borderColor: 'rgba(0,200,83,0.4)' },
      '&.Mui-focused fieldset': { borderColor: '#00C853', boxShadow: '0 0 12px rgba(0,200,83,0.1)' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', fontSize: '0.85rem', '&.Mui-focused': { color: '#00C853' } },
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.35)' },
    '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.3)', fontFamily: '"Inter"', fontSize: '0.72rem' },
  },
  fieldRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  catGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', '@media (min-width: 600px)': { gridTemplateColumns: 'repeat(8, 1fr)' } },
  catCard: {
    padding: '10px 4px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
    cursor: 'pointer', transition: 'all 0.2s', '&:hover': { background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.18)' },
  },
  catCardSelected: { background: 'rgba(0,200,83,0.08) !important', borderColor: 'rgba(0,200,83,0.4) !important', transform: 'translateY(-1px)', boxShadow: '0 4px 12px rgba(0,200,83,0.1)' },
  catIconBox: { width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  catLabel: { fontSize: '0.66rem', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.5px', textAlign: 'center' },
  fileField: { '& .MuiOutlinedInput-root': { background: 'rgba(0,10,30,0.6)', borderRadius: '10px', color: '#fff', '& fieldset': { borderColor: 'rgba(0,200,83,0.18)' }, '&:hover fieldset': { borderColor: 'rgba(0,200,83,0.4)' } } },
  imgPreview: { background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(0,200,83,0.15)', borderRadius: '10px', padding: '10px', textAlign: 'center' },
  gpsHintBox: { background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.2)', padding: '12px', borderRadius: '8px', marginTop: '10px', display: 'flex', gap: '10px' },
  gpsHintText: { fontSize: '0.75rem', color: 'rgba(0,229,255,0.8)', fontFamily: '"Inter"' },
}));

const Section = ({ icon, iconBg, iconColor, title, subtitle, defaultOpen = true, children, required }) => {
  const { classes } = useStyles();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={classes.section}>
      <div className={classes.sectionHeader} onClick={() => setOpen((v) => !v)}>
        <div className={classes.sectionLeft}>
          <Box className={classes.sectionIconBox} sx={{ background: iconBg }}>
            <Box sx={{ fontSize: '18px', color: iconColor, display: 'flex' }}>{icon}</Box>
          </Box>
          <div>
            <div className={classes.sectionTitle}>{title}{required && <span style={{ color: '#FF4757', marginLeft: '4px' }}>*</span>}</div>
            {subtitle && <div className={classes.sectionSub}>{subtitle}</div>}
          </div>
        </div>
        {open ? <ExpandLessIcon style={{ color: 'rgba(0,200,83,0.5)', fontSize: '20px' }} /> : <ExpandMoreIcon style={{ color: 'rgba(255,255,255,0.25)', fontSize: '20px' }} />}
      </div>
      {open && <div className={classes.sectionBody}>{children}</div>}
    </div>
  );
};

const FieldOrText = ({ readOnly, label, value, ...props }) => {
  if (readOnly) {
    const cleanLabel = label.replace(' *', '').replace(' (Opcional)', '');
    return (
      <div style={{ background: 'rgba(0,10,30,0.4)', borderRadius: '10px', padding: '12px 14px', border: '1px dashed rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: '4px', height: '100%', minHeight: '56px', boxSizing: 'border-box' }}>
        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter"', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{cleanLabel}</div>
        <div style={{ fontSize: '1rem', color: '#fff', fontFamily: '"Rajdhani"', fontWeight: 600 }}>{value || '-'}</div>
      </div>
    );
  }
  return <TextField label={label} value={value} {...props} />;
};

const AlertDateField = ({ readOnly, label, valueKey, alertKey, item, setItem, classes }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', background: !readOnly ? 'rgba(0,0,0,0.15)' : 'transparent', padding: !readOnly ? '8px' : '0', borderRadius: '12px', border: !readOnly ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
      <FieldOrText readOnly={readOnly} className={classes.field} fullWidth type="date" label={label} value={item.attributes?.[valueKey] || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, [valueKey]: e.target.value } })} InputLabelProps={{ shrink: true }} />
      {!readOnly && (
        <FormControlLabel
          control={<Switch size="small" checked={!!item.attributes?.[alertKey]} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, [alertKey]: e.target.checked } })} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#FF4757' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#FF4757' } }} />}
          label={<span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.7rem', color: !!item.attributes?.[alertKey] ? '#FF4757' : 'rgba(255,255,255,0.4)', fontWeight: !!item.attributes?.[alertKey] ? 'bold' : 'normal', transition: 'color 0.2s' }}>Alarma Programada</span>}
          sx={{ margin: 0, marginTop: '2px', alignSelf: 'flex-end', mr: 1 }}
        />
      )}
      {readOnly && item.attributes?.[alertKey] && (
        <div style={{ fontSize: '0.62rem', color: '#FF4757', fontFamily: '"Rajdhani"', fontWeight: 'bold', alignSelf: 'flex-end', marginTop: '-3px' }}>[ ALARMA ON ]</div>
      )}
    </div>
  );
};

const VehiclePage = () => {
  const { classes } = useStyles();
  const t = useTranslation();
  const manager = useManager();
  const admin = useAdministrator();
  const deviceReadonly = useDeviceReadonly();
  const user = useSelector((state) => state.session.user);
  const dispatch = useDispatch();
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();
  
  // En Rutabit, un subusuario es aquel que tiene la propiedad sidebarAccess configurada para el menú lateral granular.
  // Si tiene sidebarAccess, significa que es una cuenta delegada y no debe administrar la ficha maestra de vehículos.
  const isSubuser = !!user.attributes?.sidebarAccess;
  const isDueno = manager && !admin && !isSubuser && (user.userLimit || 0) !== 0;
  
  const canManage = admin || isDueno;
  const readOnly = !canManage || deviceReadonly;

  const [searchParams] = useSearchParams();
  const id = searchParams.get('id'); // Para diferenciar del raw device
  const groupId = searchParams.get('groupId');

  const [item, setItem] = useState(
    id || groupId ? { ...(id ? { id } : {}), ...(groupId ? { groupId: Number(groupId) } : {}) } : null
  );
  const [imageFile, setImageFile] = useState(null);
  
  const validate = useCallback(() => item && item.name, [item]);

  const handleFileInput = useCatch(useCallback(async (newFile) => {
    setImageFile(newFile);
    if (newFile && item?.id) {
      const response = await fetchOrThrow(`/api/devices/${item.id}/image`, { method: 'POST', body: newFile });
      const text = await response.text();
      setItem((prev) => ({ ...prev, attributes: { ...prev?.attributes, deviceImage: text } }));
    }
  }, [item?.id]));

  // -------------------------------------------------------------------------------- //
  //  LÓGICA ORQUESTADA DE GUARDADO (DEVICE + ATRIBUTOS + MANTENIMIENTOS INVISIBLES)
  // -------------------------------------------------------------------------------- //
  const handleSaveAtomics = async () => {
    setIsSaving(true);
    try {
      // 1. Guardar la entidad maestra (Vehículo)
      const deviceMethod = item.id ? 'PUT' : 'POST';
      const deviceUrl = item.id ? `/api/devices/${item.id}` : '/api/devices';
      
      const deviceResponse = await fetchOrThrow(deviceUrl, {
        method: deviceMethod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      
      const savedDevice = await deviceResponse.json();
      const targetDeviceId = savedDevice.id; 

      // 2. Obtener Mantenimientos Actuales del Vehículo
      let existingMaintenances = [];
      try {
        const maintResponse = await fetchOrThrow(`/api/maintenance?deviceId=${targetDeviceId}`);
        existingMaintenances = await maintResponse.json();
      } catch (e) {
        // Traccar lanza 404 si no hay items vinculados en lugar de devolver []
        console.warn('El vehículo no tiene mantenimientos previos o endpoint dio 404, se asume array vacío.', e);
      }

      // Función Helper para crear/actualizar mantenimientos de forma limpia
      const syncMaintenance = async (name, type, periodValue, startValue) => {
        try {
          const existing = existingMaintenances.find(m => m.name === name || m.type === type);
          if (existing) {
            await fetchOrThrow(`/api/maintenance/${existing.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...existing, period: periodValue, start: startValue })
            });
          } else {
            const createMaintRes = await fetchOrThrow('/api/maintenance', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, type, period: periodValue, start: startValue, attributes: {} })
            });
            const newService = await createMaintRes.json();
            // Vincular Device > Maintenance
            await fetchOrThrow('/api/permissions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ deviceId: targetDeviceId, maintenanceId: newService.id })
            });
          }
        } catch (syncError) {
          throw new Error(`Fallo sincronizando mantenimiento '${name}': ` + (syncError.message || syncError));
        }
      };

      // 3. Orquestar el Service de Kilometraje
      if (item.attributes?.nextServiceKm) {
        const periodInMeters = Number(item.attributes.nextServiceKm) * 1000;
        await syncMaintenance('Próximo Service', 'totalDistance', periodInMeters, 0);
      }

      // Las fechas (VTV, Seguro, Matafuegos) ya se guardaron en el paso 1 dentro de item.attributes.
      // Traccar no soporta validación de Mantenimiento nativa para fechas absolutas por fuera del engine de eventos,
      // por ende las dejaremos solo referenciadas en la base de datos para lectura visual o cálculos front-end.

      // Éxito
      navigate(-1); 
    } catch (error) {
      console.error('Error guardando vehículo:', error);
      dispatch(errorsActions.push(error.message || 'Error desconocido al guardar la unidad'));
    } finally {
      setIsSaving(false);
    }
  };

  // Live preview logic
  const cat = item?.category || 'default';
  const cfg = CAT_MAP[cat] || CAT_MAP.default;

  return (
    <EditItemView
      endpoint="devices"
      item={item}
      setItem={setItem}
      validate={validate}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'Vehículos']}
      readOnly={readOnly}
      allowSave={false} // Deshabilitamos el Save nativo para usar nuestro botón abajo
    >
      {item && (
        <div className={classes.pageWrap}>
          <div className={classes.header}>
            <div className={classes.headerIconWrap}>
              <Box sx={{ fontSize: '28px', color: '#00C853', display: 'flex' }}><DirectionsCarIcon fontSize="inherit" /></Box>
            </div>
            <div style={{ flex: 1 }}>
              <div className={classes.headerTitle}>
                {item.id ? `Editando: ${item.name}` : 'Registrar Nuevo Vehículo'}
              </div>
              <div className={classes.headerSub}>
                {!admin && item.id
                  ? `${item.attributes?.brand || 'Sin Marca'} - ${item.model || 'Sin Modelo'} - ${item.attributes?.year || 'Sin Año'}`
                  : 'Ficha completa de la unidad, documentación y mantenimientos.'}
              </div>
              {item.id && <div className={classes.idChip}>Vehículo #{item.id}</div>}
            </div>
          </div>

          <div className={classes.twoCol}>
            <div className={classes.leftCol}>
              
              {/* ── 1. Identificación y Datos Técnicos ── */}
              <Section icon={<BadgeIcon />} iconBg="rgba(0,200,83,0.15)" iconColor="#00C853" title="1. Identificación y Datos Técnicos" subtitle={!admin ? "Completar Chasis y Motor" : "Dominio, Marca, Modelo y Tipo"} required={admin}>
                {admin && (
                  <div style={{ pointerEvents: 'auto', opacity: 1 }}>
                    <div className={classes.fieldRow}>
                      <FieldOrText readOnly={false} className={classes.field} fullWidth value={item.name || ''} onChange={(e) => setItem({ ...item, name: e.target.value })} label="Patente (Dominio) / Resumen *" placeholder="Ej: AB123CD" />
                      <FieldOrText readOnly={false} className={classes.field} fullWidth value={item.attributes?.brand || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, brand: e.target.value } })} label="Marca" placeholder="Ej: Mercedes-Benz" />
                    </div>
                    <div className={classes.fieldRow}>
                      <FieldOrText readOnly={false} className={classes.field} fullWidth value={item.model || ''} onChange={(e) => setItem({ ...item, model: e.target.value })} label="Modelo" placeholder="Ej: Actros 2548" />
                      <FieldOrText readOnly={false} className={classes.field} fullWidth value={item.attributes?.year || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, year: e.target.value } })} label="Año" placeholder="Ej: 2023" />
                    </div>
                    
                    <div style={{ margin: '10px 0', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontFamily: '"Rajdhani"' }}>TIPO DE VEHÍCULO / RODADO</div>
                    <div className={classes.catGrid}>
                      {Object.entries(CAT_MAP).map(([key, c]) => {
                        const selected = (item.category || 'default') === key;
                        return (
                          <div key={key} className={`${classes.catCard} ${selected ? classes.catCardSelected : ''}`} onClick={() => setItem({ ...item, category: key })}>
                            <div className={classes.catIconBox} style={{ background: selected ? c.bg : 'rgba(255,255,255,0.03)' }}><c.Icon style={{ fontSize: '20px', color: selected ? c.color : 'rgba(255,255,255,0.3)' }} /></div>
                            <div className={classes.catLabel} style={{ color: selected ? c.color : undefined }}>{c.label}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className={classes.fieldRow} style={{ marginTop: admin ? '10px' : '0px' }}>
                  <TextField className={classes.field} fullWidth value={item.attributes?.vin || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, vin: e.target.value } })} label="Número de Chasis (VIN)" />
                  <TextField className={classes.field} fullWidth value={item.attributes?.engine || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, engine: e.target.value } })} label="Número de Motor" />
                </div>
              </Section>

              {/* ── 2. Alertas Legales y Documentación ── */}
              <Section icon={<GppGoodIcon />} iconBg="rgba(255,107,53,0.15)" iconColor="#FF6B35" title="2. Alertas Legales y Documentación" subtitle="Papeles vehiculares y permisos">
                <div className={classes.fieldRow}>
                  <AlertDateField readOnly={readOnly} classes={classes} item={item} setItem={setItem} label="Vencimiento VTV / Revisión Técnica" valueKey="vtvExpiry" alertKey="vtvAlert" />
                  <AlertDateField readOnly={readOnly} classes={classes} item={item} setItem={setItem} label="Vencimiento Póliza Seguro" valueKey="insuranceExpiry" alertKey="insuranceAlert" />
                </div>
                <div className={classes.fieldRow}>
                  <AlertDateField readOnly={readOnly} classes={classes} item={item} setItem={setItem} label="Vencimiento RUTA" valueKey="rutaExpiry" alertKey="rutaAlert" />
                  <AlertDateField readOnly={readOnly} classes={classes} item={item} setItem={setItem} label="Vencimiento Matafuegos" valueKey="extinguisherExpiry" alertKey="extinguisherAlert" />
                </div>
                <div className={classes.fieldRow}>
                  <AlertDateField readOnly={readOnly} classes={classes} item={item} setItem={setItem} label="Vencimiento Oblea GNC (Opcional)" valueKey="obleaExpiry" alertKey="obleaAlert" />
                  <AlertDateField readOnly={readOnly} classes={classes} item={item} setItem={setItem} label="Permisos (Carga Peligrosa, Senasa)" valueKey="specialPermitsExpiry" alertKey="specialPermitsAlert" />
                </div>
                
                <Box sx={{ mt: 1, p: 2, borderRadius: '8px', background: 'rgba(255,71,87,0.05)', border: '1px solid rgba(255,71,87,0.2)' }}>
                  <FieldOrText readOnly={readOnly} className={classes.field} fullWidth type="number" label="Días de Anticipación para Alertar" value={item.attributes?.alertDaysBefore || 30} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, alertDaysBefore: Number(e.target.value) } })} helperText="Cuántos días antes de la fecha límite el sistema generará una advertencia visual roja para los documentos que tengan la campana activada." />
                </Box>
              </Section>

              {/* ── 3. Mantenimiento Preventivo ── */}
              <Section icon={<TireRepairIcon />} iconBg="rgba(0,180,216,0.15)" iconColor="#00B4D8" title="3. Mantenimiento Preventivo" subtitle="Cuidados de motor y desgaste">
                <div className={classes.fieldRow}>
                  <FieldOrText readOnly={readOnly} className={classes.field} fullWidth type="number" label="Kilometraje para Proximo Service" value={item.attributes?.nextServiceKm || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, nextServiceKm: Number(e.target.value) } })} placeholder="Ej: 120000" />
                  <FieldOrText readOnly={readOnly} className={classes.field} fullWidth type="number" label="Cambio Correa Distrib. (KM)" value={item.attributes?.timingBeltKm || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, timingBeltKm: Number(e.target.value) } })} placeholder="Ej: 80000" />
                </div>
                <FieldOrText readOnly={readOnly} className={classes.field} fullWidth type="number" label="Rotación / Cambio Neumáticos (KM)" value={item.attributes?.tiresKm || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, tiresKm: Number(e.target.value) } })} placeholder="Ej: 60000" />
              </Section>

              {/* ── 4. Operación y Rentabilidad ── */}
              <Section icon={<ScaleIcon />} iconBg="rgba(255,193,7,0.15)" iconColor="#FFC107" title="4. Operación Logística" subtitle="Datos para cálculos en Cotizador">
                <div className={classes.fieldRow}>
                  <FieldOrText readOnly={readOnly} className={classes.field} fullWidth type="number" label="Consumo (Litros c/ 100km)" value={item.attributes?.fuelConsumption || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, fuelConsumption: Number(e.target.value) } })} placeholder="Ej: 35" />
                  {readOnly ? (
                     <FieldOrText readOnly={true} className={classes.field} fullWidth type="text" label="Tipo de Combustible" value={FUEL_TYPES.find(f => f.id === item.attributes?.fuelType)?.name || '-'} />
                  ) : (
                    <TextField
                      className={classes.field} select fullWidth label="Tipo de Combustible"
                      value={item.attributes?.fuelType || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, fuelType: e.target.value } })}
                      SelectProps={{ MenuProps: { classes: { paper: classes.menuPaper } } }}
                    >
                      <MenuItem value=""><em>(Seleccionar)</em></MenuItem>
                      {FUEL_TYPES.map(f => <MenuItem key={f.id} value={f.id}>{f.name}</MenuItem>)}
                    </TextField>
                  )}
                </div>
                <div className={classes.fieldRow}>
                  <FieldOrText readOnly={readOnly} className={classes.field} fullWidth type="number" label="Carga Máxima (KG)" value={item.attributes?.maxLoad || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, maxLoad: Number(e.target.value) } })} placeholder="Ej: 28000" />
                  <FieldOrText readOnly={readOnly} className={classes.field} fullWidth type="number" label="Volumen de Carga (m³)" value={item.attributes?.maxVolume || ''} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, maxVolume: Number(e.target.value) } })} placeholder="Ej: 80" />
                </div>
              </Section>

              {/* ── 5. Asignación ── */}
              <Section icon={<PersonIcon />} iconBg="rgba(224,64,251,0.15)" iconColor="#E040FB" title="5. Asignación" subtitle="Choferes y Grupos">
                <SelectField disabled={readOnly}
                  className={classes.field} value={item.attributes?.driverUniqueId || ''}
                  onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, driverUniqueId: e.target.value } })}
                  endpoint="/api/drivers" label="Chofer Habitual" keyGetter={(d) => d.uniqueId} titleGetter={(d) => d.name}
                />
                <SelectField disabled={readOnly} className={classes.field} value={item.groupId} onChange={(e) => setItem({ ...item, groupId: Number(e.target.value) })} endpoint="/api/groups" label="Grupo Logístico de Flota" />
              </Section>

            </div>

            {/* ── Columna Derecha: Vista Previa y Conexiones ── */}
            <div className={classes.rightCol} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              <div className={classes.previewCard}>
                <div className={classes.previewLabel}>Fila en Flota (Vista Previa)</div>
                <div className={classes.previewBody}>
                  <div className={classes.previewVehicle}>
                    <div className={classes.previewIcon} style={{ background: cfg.bg, border: `1px solid ${cfg.color}40` }}><cfg.Icon style={{ fontSize: '24px', color: cfg.color }} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className={classes.previewName}>{item.name || <span style={{ opacity: 0.3, fontStyle: 'italic' }}>Patente/Alias</span>}</div>
                      <div className={classes.previewId}>VIN: {item.attributes?.vin || '-'}</div>
                    </div>
                  </div>
                  <Divider sx={{ borderColor: 'rgba(0,229,255,0.06)' }} />
                  <div className={classes.previewMeta}>
                    <div className={classes.previewRow}><div className={classes.previewRowLabel}>Categoría</div><div className={classes.previewRowValue} style={{ color: cfg.color }}>{cfg.label}</div></div>
                    <div className={classes.previewRow}><div className={classes.previewRowLabel}>Modelo</div><div className={classes.previewRowValue}>{item.model || '-'}</div></div>
                    <div className={classes.previewRow}><div className={classes.previewRowLabel}>GPS ASOCIADO</div><div className={classes.previewRowValue} style={{ color: '#00E5FF' }}>{item.uniqueId ? 'SÍ' : 'NO'}</div></div>
                  </div>
                </div>
              </div>

              {item.id && (
                <>
                  {/* ── 6. Gestión Rápida de Alarmas ── */}
                  <Section icon={<NotificationsActiveIcon />} iconBg="rgba(255,71,87,0.15)" iconColor="#FF4757" title="Alarmas & Avisos Push" subtitle="Activa excesos de vel. y desconexiones">
                    <LinkSwitchList
                      endpointAll="/api/notifications"
                      endpointLinked={`/api/notifications?deviceId=${item.id}`}
                      baseId={item.id} keyBase="deviceId" keyLink="notificationId"
                      titleGetter={(it) => formatNotificationTitle(t, it)}
                    />
                  </Section>

                  {/* ── 7. Gestión Rápida de Geo-Zonas ── */}
                  <Section icon={<MapIcon />} iconBg="rgba(0,229,255,0.15)" iconColor="#00E5FF" title="Geo-Zonas Registradas" subtitle="Control de desvíos y llegadas a bases">
                    <LinkSwitchList
                      endpointAll="/api/geofences"
                      endpointLinked={`/api/geofences?deviceId=${item.id}`}
                      baseId={item.id} keyBase="deviceId" keyLink="geofenceId"
                      titleGetter={(it) => it.name}
                      subtitleGetter={(it) => it.description}
                    />
                  </Section>
                </>
              )}

            </div>

          </div>
          
          {/* ── BOTONERA PERSONALIZADA DE GUARDADO ── */}
          {(!readOnly) && (
            <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
              <Button variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)', '&:hover': { borderColor: '#fff' } }} onClick={() => navigate(-1)} disabled={isSaving}>
                Descartar
              </Button>
              <Button variant="contained" sx={{ background: '#00E5FF', color: '#000', '&:hover': { background: '#00B8D4' }, fontWeight: 600, px: 4 }} onClick={handleSaveAtomics} disabled={isSaving || !validate()}>
                {isSaving ? 'Guardando...' : 'Guardar Ficha del Vehículo'}
              </Button>
            </div>
          )}
        </div>
      )}
    </EditItemView>
  );
};

export default VehiclePage;
