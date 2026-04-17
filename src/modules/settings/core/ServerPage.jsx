import { useState } from 'react';
import TextField from '@mui/material/TextField';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Button,
  FormControl,
  Container,
  Checkbox,
  FormControlLabel,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  Box,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import StorageIcon from '@mui/icons-material/Storage';
import DisplaySettingsIcon from '@mui/icons-material/DisplaySettings';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import SecurityIcon from '@mui/icons-material/Security';
import MemoryIcon from '@mui/icons-material/Memory';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MuiFileInput } from 'mui-file-input';
import { sessionActions } from '../../../app/store';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import SelectField from '../../../common/ui/SelectField';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import useCommonDeviceAttributes from '../../../common/attributes/useCommonDeviceAttributes';
import useCommonUserAttributes from '../../../common/attributes/useCommonUserAttributes';
import { useCatch } from '../../../reactHelper';
import useServerAttributes from '../../../common/attributes/useServerAttributes';
import useMapStyles from '../../tracking/map/core/useMapStyles';
import { map } from '../../tracking/map/core/MapView';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import { makeStyles } from 'tss-react/mui';
import { useAdministrator } from '../../../common/util/permissions';
import LockPersonIcon from '@mui/icons-material/LockPerson';

const useCyberStyles = makeStyles()((theme) => ({
  cyberRoot: {
    padding: '24px',
    backgroundColor: '#020510',
    minHeight: '100%',
    position: 'relative',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none',
      zIndex: 0,
    }
  },
  cyberContainer: {
    position: 'relative',
    zIndex: 1,
    maxWidth: '800px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  headerBox: {
    background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.1) 0%, rgba(5, 17, 48, 0.8) 100%)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '12px',
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  headerIconGlow: {
    width: '60px', height: '60px', borderRadius: '12px',
    background: 'rgba(0, 229, 255, 0.15)', border: '1px solid rgba(0, 229, 255, 0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00E5FF',
    boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)', flexShrink: 0,
  },
  titlePre: { fontFamily: '"Rajdhani", sans-serif', color: '#00E5FF', letterSpacing: '2px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' },
  titleMain: { fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '1px', textShadow: '0 2px 10px rgba(0,0,0,0.5)' },
  
  cyberAccordion: {
    background: 'rgba(5, 17, 48, 0.5) !important',
    backdropFilter: 'blur(12px) !important',
    border: '1px solid rgba(255, 255, 255, 0.08) !important',
    borderRadius: '12px !important',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5) !important',
    overflow: 'hidden',
    marginBottom: '20px',
    '&:before': { display: 'none' },
  },
  accordionSummary: {
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
    background: 'rgba(0, 229, 255, 0.03)',
    padding: '16px 24px !important',
    '& .MuiTypography-root': {
      fontFamily: '"Rajdhani", sans-serif',
      color: '#fff',
      fontSize: '1.2rem',
      fontWeight: 600,
      letterSpacing: '1px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    '& .MuiSvgIcon-root': { color: '#00E5FF' }
  },
  accordionDetails: {
    padding: '24px !important',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    '& .MuiTextField-root, & .MuiFormControl-root': {
      width: '100%',
      '& .MuiInputBase-root': {
        background: 'rgba(0, 10, 30, 0.4)',
        borderRadius: '8px',
      },
      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.5)' },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { 
        borderColor: '#00E5FF', boxShadow: '0 0 10px rgba(0,229,255,0.2)' 
      },
      '& .MuiInputBase-input': { color: '#fff', fontFamily: '"Inter", sans-serif', fontSize: '0.95rem' },
      '& .MuiInputLabel-root': { color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '1px' },
      '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
      '& .MuiSelect-icon': { color: '#00E5FF' },
      '& .MuiTypography-root': { color: '#fff' }
    },
    '& .MuiFormControlLabel-root': {
      marginLeft: 0,
      marginBottom: '8px',
      padding: '8px 12px',
      background: 'rgba(0, 10, 30, 0.3)',
      borderRadius: '8px',
      border: '1px solid rgba(0, 229, 255, 0.1)',
      transition: 'all 0.2s ease',
      '&:hover': {
        background: 'rgba(0, 229, 255, 0.05)',
        border: '1px solid rgba(0, 229, 255, 0.3)',
      },
      '& .MuiTypography-root': {
        fontFamily: '"Rajdhani", sans-serif',
        color: '#fff',
        letterSpacing: '0.5px',
        fontSize: '1rem',
      },
      '& .MuiCheckbox-root': {
        color: 'rgba(0, 229, 255, 0.4)',
        '&.Mui-checked': { color: '#00E5FF', textShadow: '0 0 10px #00E5FF' }
      }
    }
  },
  cyberButtons: {
    display: 'flex',
    padding: '24px 0',
    gap: '16px',
    '& .MuiButton-root': {
      fontFamily: '"Rajdhani", sans-serif',
      fontWeight: 600,
      letterSpacing: '1px',
      padding: '10px 24px',
      borderRadius: '8px',
    },
    '& .MuiButton-outlined': {
      borderColor: 'rgba(255,255,255,0.2)',
      color: '#fff',
      '&:hover': { borderColor: '#fff', background: 'rgba(255,255,255,0.05)' }
    },
    '& .MuiButton-contained': {
      background: 'linear-gradient(45deg, #00E5FF 0%, #007BFF 100%)',
      color: '#fff',
      boxShadow: '0 4px 15px rgba(0,229,255,0.3)',
      '&:hover': {
        background: 'linear-gradient(45deg, #007BFF 0%, #00E5FF 100%)',
        boxShadow: '0 6px 20px rgba(0,229,255,0.5)',
      }
    }
  },
  btnLocation: {
    background: 'rgba(0, 229, 255, 0.1) !important',
    border: '1px solid rgba(0, 229, 255, 0.4) !important',
    color: '#00E5FF !important',
    '&:hover': { background: 'rgba(0, 229, 255, 0.2) !important' }
  }
}));

const ServerPage = () => {
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const t = useTranslation();

  const admin = useAdministrator();

  if (!admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'settingsServer']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            El Panel Maestro del Servidor es de acceso exclusivo para el Administrador Mayor.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  const mapStyles = useMapStyles();
  const commonUserAttributes = useCommonUserAttributes(t);
  const commonDeviceAttributes = useCommonDeviceAttributes(t);
  const serverAttributes = useServerAttributes(t);

  const original = useSelector((state) => state.session.server);
  const [item, setItem] = useState({ ...original });

  const handleFileChange = useCatch(async (newFile) => {
    if (newFile) {
      await fetchOrThrow(`/api/server/file/${newFile.name}`, {
        method: 'POST',
        body: newFile,
      });
    }
  });

  const handleSave = useCatch(async () => {
    const response = await fetchOrThrow('/api/server', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    dispatch(sessionActions.updateServer(await response.json()));
    navigate(-1);
  });

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'settingsServer']}>
      <Box className={classes.cyberRoot}>
        <div className={classes.cyberContainer}>
          
          <Box className={classes.headerBox}>
            <div className={classes.headerIconGlow}>
              <StorageIcon style={{ fontSize: '32px' }} />
            </div>
            <div>
              <Typography className={classes.titlePre}>PANEL MAESTRO</Typography>
              <Typography className={classes.titleMain}>CONFIGURACIÓN DEL SERVIDOR</Typography>
            </div>
          </Box>

          {item && (
            <>
              {/* Preferencias */}
              <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                  <Typography><DisplaySettingsIcon /> {t('sharedPreferences')}</Typography>
                </AccordionSummary>
                <AccordionDetails className={classes.accordionDetails}>
                  <TextField value={item.mapUrl || ''} onChange={(event) => setItem({ ...item, mapUrl: event.target.value })} label={t('mapCustomLabel')} />
                  <TextField value={item.overlayUrl || ''} onChange={(event) => setItem({ ...item, overlayUrl: event.target.value })} label={t('mapOverlayCustom')} />
                  
                  <FormControl>
                    <InputLabel>{t('mapDefault')}</InputLabel>
                    <Select label={t('mapDefault')} value={item.map || 'locationIqStreets'} onChange={(e) => setItem({ ...item, map: e.target.value })}>
                      {mapStyles.filter((style) => style.available).map((style) => (
                        <MenuItem key={style.id} value={style.id}><Typography component="span">{style.title}</Typography></MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl>
                    <InputLabel>{t('settingsCoordinateFormat')}</InputLabel>
                    <Select label={t('settingsCoordinateFormat')} value={item.coordinateFormat || 'dd'} onChange={(event) => setItem({ ...item, coordinateFormat: event.target.value })}>
                      <MenuItem value="dd">{t('sharedDecimalDegrees')}</MenuItem>
                      <MenuItem value="ddm">{t('sharedDegreesDecimalMinutes')}</MenuItem>
                      <MenuItem value="dms">{t('sharedDegreesMinutesSeconds')}</MenuItem>
                    </Select>
                  </FormControl>

                  <Box display="grid" gridTemplateColumns={{xs: '1fr', sm: '1fr 1fr'}} gap={2}>
                    <FormControl>
                      <InputLabel>{t('settingsSpeedUnit')}</InputLabel>
                      <Select label={t('settingsSpeedUnit')} value={item.attributes.speedUnit || 'kn'} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, speedUnit: e.target.value } })}>
                        <MenuItem value="kn">{t('sharedKn')}</MenuItem>
                        <MenuItem value="kmh">{t('sharedKmh')}</MenuItem>
                        <MenuItem value="mph">{t('sharedMph')}</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl>
                      <InputLabel>{t('settingsDistanceUnit')}</InputLabel>
                      <Select label={t('settingsDistanceUnit')} value={item.attributes.distanceUnit || 'km'} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, distanceUnit: e.target.value } })}>
                        <MenuItem value="km">{t('sharedKm')}</MenuItem>
                        <MenuItem value="mi">{t('sharedMi')}</MenuItem>
                        <MenuItem value="nmi">{t('sharedNmi')}</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl>
                      <InputLabel>{t('settingsAltitudeUnit')}</InputLabel>
                      <Select label={t('settingsAltitudeUnit')} value={item.attributes.altitudeUnit || 'm'} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, altitudeUnit: e.target.value } })}>
                        <MenuItem value="m">{t('sharedMeters')}</MenuItem>
                        <MenuItem value="ft">{t('sharedFeet')}</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl>
                      <InputLabel>{t('settingsVolumeUnit')}</InputLabel>
                      <Select label={t('settingsVolumeUnit')} value={item.attributes.volumeUnit || 'ltr'} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, volumeUnit: e.target.value } })}>
                        <MenuItem value="ltr">{t('sharedLiter')}</MenuItem>
                        <MenuItem value="usGal">{t('sharedUsGallon')}</MenuItem>
                        <MenuItem value="impGal">{t('sharedImpGallon')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  <SelectField
                    value={item.attributes.timezone}
                    onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, timezone: e.target.value } })}
                    endpoint="/api/server/timezones" keyGetter={(it) => it} titleGetter={(it) => it} label={t('sharedTimezone')}
                  />
                  <TextField value={item.poiLayer || ''} onChange={(event) => setItem({ ...item, poiLayer: event.target.value })} label={t('mapPoiLayer')} />
                  <TextField value={item.announcement || ''} onChange={(event) => setItem({ ...item, announcement: event.target.value })} label={t('serverAnnouncement')} />
                  
                  <FormGroup>
                    <FormControlLabel control={<Checkbox checked={item.forceSettings} onChange={(event) => setItem({ ...item, forceSettings: event.target.checked })} />} label={t('serverForceSettings')} />
                  </FormGroup>
                </AccordionDetails>
              </Accordion>

              {/* Ubicación */}
              <Accordion elevation={0} className={classes.cyberAccordion}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                  <Typography><MyLocationIcon /> {t('sharedLocation')}</Typography>
                </AccordionSummary>
                <AccordionDetails className={classes.accordionDetails}>
                  <Typography style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>Establece las coordenadas predeterminadas que verán los nuevos usuarios al ingresar.</Typography>
                  <Box display="grid" gridTemplateColumns={{xs: '1fr', sm: '1fr 1fr'}} gap={2}>
                    <TextField type="number" value={item.latitude || 0} onChange={(event) => setItem({ ...item, latitude: Number(event.target.value) })} label={t('positionLatitude')} />
                    <TextField type="number" value={item.longitude || 0} onChange={(event) => setItem({ ...item, longitude: Number(event.target.value) })} label={t('positionLongitude')} />
                  </Box>
                  <TextField type="number" value={item.zoom || 0} onChange={(event) => setItem({ ...item, zoom: Number(event.target.value) })} label={t('serverZoom')} />
                  <Button
                    variant="outlined"
                    className={classes.btnLocation}
                    startIcon={<MyLocationIcon />}
                    onClick={() => {
                      const { lng, lat } = map.getCenter();
                      setItem({ ...item, latitude: Number(lat.toFixed(6)), longitude: Number(lng.toFixed(6)), zoom: Number(map.getZoom().toFixed(1)) });
                    }}
                  >
                    CAPTURAR DE {t('mapCurrentLocation')}
                  </Button>
                </AccordionDetails>
              </Accordion>

              {/* Permisos */}
              <Accordion elevation={0} className={classes.cyberAccordion}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                  <Typography><SecurityIcon /> {t('sharedPermissions')}</Typography>
                </AccordionSummary>
                <AccordionDetails className={classes.accordionDetails}>
                  <FormGroup>
                    <FormControlLabel control={<Checkbox checked={item.registration} onChange={(event) => setItem({ ...item, registration: event.target.checked })} />} label={t('serverRegistration')} />
                    <FormControlLabel control={<Checkbox checked={item.readonly} onChange={(event) => setItem({ ...item, readonly: event.target.checked })} />} label={t('serverReadonly')} />
                    <FormControlLabel control={<Checkbox checked={item.deviceReadonly} onChange={(event) => setItem({ ...item, deviceReadonly: event.target.checked })} />} label={t('userDeviceReadonly')} />
                    <FormControlLabel control={<Checkbox checked={item.limitCommands} onChange={(event) => setItem({ ...item, limitCommands: event.target.checked })} />} label={t('userLimitCommands')} />
                    <FormControlLabel control={<Checkbox checked={item.disableReports} onChange={(event) => setItem({ ...item, disableReports: event.target.checked })} />} label={t('userDisableReports')} />
                    <FormControlLabel control={<Checkbox checked={item.attributes.fixedEmail} onChange={(event) => setItem({ ...item, attributes: { ...item.attributes, fixedEmail: event.target.checked } })} />} label={t('serverFixedEmail')} />
                  </FormGroup>
                </AccordionDetails>
              </Accordion>

              {/* Personalización (Upload de logo no se borra) */}
              <Accordion elevation={0} className={classes.cyberAccordion}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                  <Typography><MemoryIcon /> UI y Archivos</Typography>
                </AccordionSummary>
                <AccordionDetails className={classes.accordionDetails}>
                   <MuiFileInput
                    value={null}
                    inputProps={{ accept: 'image/*,.svg' }}
                    onChange={handleFileChange}
                    label="Subir nuevo Logo del Sistema"
                    placeholder="Ningún archivo seleccionado"
                  />
                  {/* Se mantiene el componente de edición avanzada de atributos por debajo */}
                  <br />
                  <EditAttributesAccordion
                    attributes={item.attributes}
                    setAttributes={(attributes) => setItem({ ...item, attributes })}
                    definitions={{ ...commonUserAttributes, ...commonDeviceAttributes, ...serverAttributes }}
                  />
                </AccordionDetails>
              </Accordion>

              {/* Botones */}
              <div className={classes.cyberButtons}>
                <Button variant="outlined" onClick={() => navigate(-1)}>{t('sharedCancel')}</Button>
                <Button variant="contained" onClick={handleSave}>{t('sharedSave')}</Button>
              </div>

            </>
          )}

        </div>
      </Box>
    </PageLayout>
  );
};

export default ServerPage;
