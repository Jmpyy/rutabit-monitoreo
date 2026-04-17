// ==========================================
// 1. IMPORTACIONES
// ==========================================
import { useEffect, useState, useCallback } from 'react';
import dayjs from 'dayjs';
import {
  Accordion, AccordionSummary, AccordionDetails, Typography, TextField, FormControl, InputLabel, MenuItem, Select, Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EngineeringIcon from '@mui/icons-material/Engineering';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import { prefixString } from '../../../common/util/stringUtils';
import EditItemView from './components/EditItemView';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import { useAttributePreference } from '../../../common/util/preferences';
import { speedFromKnots, speedToKnots, distanceFromMeters, distanceToMeters } from '../../../common/util/converter';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import usePositionAttributes from '../../../common/attributes/usePositionAttributes';
import SettingsMenu from './components/SettingsMenu';
import { makeStyles } from 'tss-react/mui';
import { useAdministrator, useManager } from '../../../common/util/permissions';
import { useSelector } from 'react-redux';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import { Button } from '@mui/material';
import PageLayout from '../../../common/ui/PageLayout';

// ==========================================
// 2. ESTILOS GLOBALES (TSS React)
// ==========================================
const useCyberStyles = makeStyles()((theme) => ({
  cyberRoot: {
    padding: '24px', backgroundColor: '#020510', minHeight: '100%', position: 'relative',
    '&::before': {
      content: '""', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0,
    }
  },
  cyberContainer: { position: 'relative', zIndex: 1, maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' },
  headerBox: {
    background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.1) 0%, rgba(5, 17, 48, 0.8) 100%)',
    backdropFilter: 'blur(12px)', border: '1px solid rgba(0, 229, 255, 0.3)', borderRadius: '12px', padding: '24px',
    display: 'flex', alignItems: 'center', gap: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  headerIconGlow: {
    width: '60px', height: '60px', borderRadius: '12px', background: 'rgba(0, 229, 255, 0.15)',
    border: '1px solid rgba(0, 229, 255, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#00E5FF', boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)', flexShrink: 0,
  },
  titlePre: { fontFamily: '"Rajdhani", sans-serif', color: '#00E5FF', letterSpacing: '2px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' },
  titleMain: { fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '1px', textShadow: '0 2px 10px rgba(0,0,0,0.5)' },
  
  cyberAccordion: {
    background: 'rgba(5, 17, 48, 0.5) !important', backdropFilter: 'blur(12px) !important',
    border: '1px solid rgba(255, 255, 255, 0.08) !important', borderRadius: '12px !important',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5) !important', overflow: 'hidden', marginBottom: '20px',
    '&:before': { display: 'none' },
  },
  accordionSummary: {
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)', background: 'rgba(0, 229, 255, 0.03)', padding: '16px 24px !important',
    '& .MuiTypography-root': {
      fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1.1rem', fontWeight: 600, letterSpacing: '1px',
      display: 'flex', alignItems: 'center', gap: '12px',
    },
    '& .MuiSvgIcon-root': { color: '#00E5FF' }
  },
  accordionDetails: {
    padding: '24px !important', display: 'flex', flexDirection: 'column', gap: '20px',
    '& .MuiTextField-root, & .MuiFormControl-root': {
      width: '100%',
      '& .MuiInputBase-root': { background: 'rgba(0, 10, 30, 0.4)', borderRadius: '8px' },
      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.5)' },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { 
        borderColor: '#00E5FF', boxShadow: '0 0 10px rgba(0,229,255,0.2)' 
      },
      '& .MuiInputBase-input': { color: '#fff', fontFamily: '"Inter", sans-serif', fontSize: '0.95rem' },
      '& .MuiInputLabel-root': { color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '1px' },
      '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
      '& .MuiSelect-icon': { color: '#00E5FF' },
    }
  },
}));

// ==========================================
// 3. REGISTRO PRINCIPAL (MaintenancePage)
// ==========================================
const MaintenancePage = () => {
  // --- A. Hooks y Estado Global ---
  const { classes } = useCyberStyles();
  const t = useTranslation();

  const admin = useAdministrator();
  const manager = useManager();
  const user = useSelector((state) => state.session.user);
  const sidebarAccess = user?.attributes?.sidebarAccess || [];
  const hasAccess = (key) => !user?.attributes?.sidebarAccess || sidebarAccess.includes(key);

  // --- B. Bloqueo Transversal Antifraude (IDOR) ---
  if (!admin && !manager && !hasAccess('maintenances')) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedMaintenance']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            No tenés permiso para crear ni editar Mantenimientos e Intervalos.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  // --- C. Local States & Atributos ---
  const positionAttributes = usePositionAttributes(t);

  const [item, setItem] = useState();
  const [labels, setLabels] = useState({ start: '', period: '' });

  const speedUnit = useAttributePreference('speedUnit', 'kn');
  const distanceUnit = useAttributePreference('distanceUnit', 'km');

  // --- D. Handlers / Conversiones (useCallback) ---
  const convertToList = useCallback((attributes) => {
    // Tecla extra para mantenimiento y logística
    const validMaintenanceKeys = [
      'totalDistance', 'hours', 'expirationTime', // Básicas: Odómetro, Horas, Fecha
      'obdDistance', 'obdHours', // Básicas desde OBD-II de camiones
      'fuel', 'fuelTime', 'fuelConsumption', // Combustible y servicios vinculados a consumo
      'serviceDistance', 'serviceHours' // Odómetro y horímetro relativos de servicio (soportados por algunos tags/GPS)
    ];
    const otherList = [];
    
    Object.keys(attributes).forEach((key) => {
      // Filtrar estricto para mostrar opciones de uso real en control de flota
      if (validMaintenanceKeys.includes(key)) {
        const value = attributes[key];
        if (value) {
          otherList.push({ key, name: value.name, type: value.type });
        }
      }
    });

    // Añadir las Opciones Universales obligatorias si el array de "positionAttributes" local del GPS no las reporta directamente
    if (!otherList.find(i => i.key === 'totalDistance')) otherList.push({ key: 'totalDistance', name: t('positionDistance'), type: 'number' });
    if (!otherList.find(i => i.key === 'hours')) otherList.push({ key: 'hours', name: t('positionHours'), type: 'number' });
    if (!otherList.find(i => i.key === 'expirationTime')) otherList.push({ key: 'expirationTime', name: t('userExpirationTime'), type: 'number' });
    
    // Sort alfabético para encontrar fácil si crece
    otherList.sort((a,b) => a.name.localeCompare(b.name));
    return otherList;
  }, [t]);

  useEffect(() => {
    const attribute = positionAttributes[item?.type];
    if (item?.type?.endsWith('Time')) {
      setLabels({ ...labels, start: null, period: t('sharedDays') });
    } else if (attribute && attribute.dataType) {
      switch (attribute.dataType) {
        case 'speed': setLabels({ ...labels, start: t(prefixString('shared', speedUnit)), period: t(prefixString('shared', speedUnit)) }); break;
        case 'distance': setLabels({ ...labels, start: t(prefixString('shared', distanceUnit)), period: t(prefixString('shared', distanceUnit)) }); break;
        case 'hours': setLabels({ ...labels, start: t('sharedHours'), period: t('sharedHours') }); break;
        default: setLabels({ ...labels, start: null, period: null }); break;
      }
    } else {
      setLabels({ ...labels, start: null, period: null });
    }
  }, [item?.type]);

  const rawToValue = useCallback((start, value) => {
    const attribute = item?.type ? positionAttributes[item.type] : null;
    if (item?.type?.endsWith('Time')) {
      if (start) {
        return dayjs(value).locale('en').format('YYYY-MM-DD');
      }
      return value / 86400000;
    }
    if (attribute && attribute.dataType) {
      switch (attribute.dataType) {
        case 'speed': return speedFromKnots(value, speedUnit);
        case 'distance': return distanceFromMeters(value, distanceUnit);
        case 'hours': return value / 3600000;
        default: return value;
      }
    }
  }, [item?.type, positionAttributes, speedUnit, distanceUnit]);

  const valueToRaw = useCallback((start, value) => {
    const attribute = item?.type ? positionAttributes[item.type] : null;
    if (item?.type?.endsWith('Time')) {
      if (start) {
        return dayjs(value, 'YYYY-MM-DD').valueOf();
      }
      return value * 86400000;
    } if (attribute && attribute.dataType) {
      switch (attribute.dataType) {
        case 'speed': return speedToKnots(value, speedUnit);
        case 'distance': return distanceToMeters(value, distanceUnit);
        case 'hours': return value * 3600000;
        default: return value;
      }
    }
  }, [item?.type, positionAttributes, speedUnit, distanceUnit]);

  const validate = useCallback(() => item && item.name && item.type && item.start && item.period, [item]);

  // --- E. Renderizado Visual ---
  return (
    <EditItemView
      endpoint="maintenance"
      item={item}
      setItem={setItem}
      validate={validate}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedMaintenance']}
    >
      {item && (
        <Box className={classes.cyberRoot}>
          <div className={classes.cyberContainer}>
            
            <Box className={classes.headerBox}>
              <div className={classes.headerIconGlow}>
                <EngineeringIcon style={{ fontSize: '32px' }} />
              </div>
              <div>
                <Typography className={classes.titlePre}>CONFIGURACIÓN DE INTERVALOS</Typography>
                <Typography className={classes.titleMain}>{item.name ? item.name.toUpperCase() : 'NUEVO MANTENIMIENTO'}</Typography>
              </div>
            </Box>

            <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><BuildCircleIcon /> Parámetros ({t('sharedRequired')})</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                
                <Box display="grid" gridTemplateColumns={{xs: '1fr', sm: '1fr 1fr'}} gap={3}>
                  <TextField
                    value={item.name || ''}
                    onChange={(e) => setItem({ ...item, name: e.target.value })}
                    label={t('sharedName')}
                    required
                  />
                  <FormControl required>
                    <InputLabel>{t('sharedType')}</InputLabel>
                    <Select
                      label={t('sharedType')}
                      value={item.type || ''}
                      onChange={(e) => setItem({ ...item, type: e.target.value, start: 0, period: 0 })}
                    >
                      {convertToList(positionAttributes).map(({ key, name }) => (
                        <MenuItem key={key} value={key}>{name}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
                
                <Box display="grid" gridTemplateColumns={{xs: '1fr', sm: '1fr 1fr'}} gap={3}>
                  <TextField
                    type={item.type?.endsWith('Time') ? 'date' : 'number'}
                    value={rawToValue(true, item.start) || ''}
                    onChange={(e) => setItem({ ...item, start: valueToRaw(true, e.target.value) })}
                    label={labels.start ? `${t('maintenanceStart')} (${labels.start})` : t('maintenanceStart')}
                    required
                    InputLabelProps={item.type?.endsWith('Time') ? { shrink: true } : {}}
                  />
                  <TextField
                    type="number"
                    value={rawToValue(false, item.period) || ''}
                    onChange={(e) => setItem({ ...item, period: valueToRaw(false, e.target.value) })}
                    label={labels.period ? `${t('maintenancePeriod')} (${labels.period})` : t('maintenancePeriod')}
                    required
                  />
                </Box>

              </AccordionDetails>
            </Accordion>

            <div style={{ '& .MuiAccordion-root': { background: 'transparent' } }}>
              <EditAttributesAccordion
                attributes={item.attributes}
                setAttributes={(attributes) => setItem({ ...item, attributes })}
                definitions={{}}
              />
            </div>

          </div>
        </Box>
      )}
    </EditItemView>
  );
};

export default MaintenancePage;
