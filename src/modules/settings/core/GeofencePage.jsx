import { useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Accordion, AccordionSummary, AccordionDetails, Typography, TextField, FormControlLabel, Checkbox, Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import RadarIcon from '@mui/icons-material/Radar';
import FilterCenterFocusIcon from '@mui/icons-material/FilterCenterFocus';
import ListAltIcon from '@mui/icons-material/ListAlt';
import EditItemView from './components/EditItemView';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import useGeofenceAttributes from '../../../common/attributes/useGeofenceAttributes';
import SettingsMenu from './components/SettingsMenu';
import SelectField from '../../../common/ui/SelectField';
import { geofencesActions } from '../../../app/store';
import { makeStyles } from 'tss-react/mui';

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
  checkLabel: {
    '& .MuiFormControlLabel-label': { fontFamily: '"Rajdhani", sans-serif', fontSize: '0.95rem', color: 'rgba(255,255,255,0.7)', letterSpacing: '0.5px' },
    '& .MuiCheckbox-root': { color: 'rgba(0, 229, 255, 0.4)', '&.Mui-checked': { color: '#00E5FF' } },
  },
}));

const GeofencePage = () => {
  const { classes } = useCyberStyles();
  const dispatch = useDispatch();
  const t = useTranslation();

  const geofenceAttributes = useGeofenceAttributes(t);

  const [item, setItem] = useState();

  const onItemSaved = (result) => {
    dispatch(geofencesActions.update([result]));
  };

  const validate = () => item && item.name;

  return (
    <EditItemView
      endpoint="geofences"
      item={item}
      setItem={setItem}
      validate={validate}
      onItemSaved={onItemSaved}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedGeofence']}
    >
      {item && (
        <Box className={classes.cyberRoot}>
          <div className={classes.cyberContainer}>
            
            <Box className={classes.headerBox}>
              <div className={classes.headerIconGlow}>
                <RadarIcon style={{ fontSize: '32px' }} />
              </div>
              <div>
                <Typography className={classes.titlePre}>CONTROL TERRITORIAL</Typography>
                <Typography className={classes.titleMain}>{item.name ? item.name.toUpperCase() : 'NUEVA GEOCERCA'}</Typography>
              </div>
            </Box>

            <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><FilterCenterFocusIcon /> Datos Primarios ({t('sharedRequired')})</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <TextField
                  value={item.name || ''}
                  onChange={(event) => setItem({ ...item, name: event.target.value })}
                  label={t('sharedName')}
                  required
                />
              </AccordionDetails>
            </Accordion>

            <Accordion elevation={0} className={classes.cyberAccordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography><ListAltIcon /> Parámetros Secundarios ({t('sharedExtra')})</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <Box display="grid" gridTemplateColumns={{xs: '1fr', sm: '1fr 1fr'}} gap={3}>
                  <TextField
                    value={item.description || ''}
                    onChange={(event) => setItem({ ...item, description: event.target.value })}
                    label={t('sharedDescription')}
                  />
                  <SelectField
                    value={item.calendarId}
                    onChange={(event) => setItem({ ...item, calendarId: Number(event.target.value) })}
                    endpoint="/api/calendars"
                    label={t('sharedCalendar')}
                  />
                </Box>
                
                <FormControlLabel
                  className={classes.checkLabel}
                  control={<Checkbox checked={item.attributes.hide} onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, hide: e.target.checked } })} />}
                  label={t('sharedFilterMap')}
                />
              </AccordionDetails>
            </Accordion>

            <div style={{ '& .MuiAccordion-root': { background: 'transparent' } }}>
              <EditAttributesAccordion
                attributes={item.attributes}
                setAttributes={(attributes) => setItem({ ...item, attributes })}
                definitions={geofenceAttributes}
              />
            </div>

          </div>
        </Box>
      )}
    </EditItemView>
  );
};

export default GeofencePage;
