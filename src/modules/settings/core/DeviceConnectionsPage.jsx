import { useParams } from 'react-router-dom';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Container,
  Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SettingsInputAntennaIcon from '@mui/icons-material/SettingsInputAntenna';
import LinkSwitchList from '../../../common/ui/LinkSwitchList';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';
import { formatNotificationTitle } from '../../../common/util/formatter';
import PageLayout from '../../../common/ui/PageLayout';
import useFeatures from '../../../common/util/useFeatures';
import { useAdministrator, useManager } from '../../../common/util/permissions';
import useSettingsStyles from './common/useSettingsStyles';
import { makeStyles } from 'tss-react/mui';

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
    maxWidth: '600px',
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
  
  accordion: {
    background: 'rgba(5, 17, 48, 0.5) !important',
    backdropFilter: 'blur(12px) !important',
    border: '1px solid rgba(255, 255, 255, 0.08) !important',
    borderRadius: '12px !important',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5) !important',
    overflow: 'hidden',
    '&:before': { display: 'none' },
  },
  accordionSummary: {
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
    background: 'rgba(0, 229, 255, 0.03)',
    padding: '12px 24px !important',
    '& .MuiTypography-root': {
      fontFamily: '"Rajdhani", sans-serif',
      color: '#fff',
      fontSize: '1.2rem',
      fontWeight: 600,
      letterSpacing: '1px',
    },
    '& .MuiSvgIcon-root': { color: '#00E5FF' }
  },
  accordionDetails: {
    padding: '24px !important',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    '& .MuiTextField-root': {
      '& .MuiInputBase-root': {
        background: 'rgba(0, 10, 30, 0.4)',
        borderRadius: '8px',
      },
      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.5)' },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#00E5FF', boxShadow: '0 0 10px rgba(0,229,255,0.2)' },
      '& .MuiInputBase-input': { color: '#fff', fontFamily: '"Inter", sans-serif', fontSize: '0.9rem' },
      '& .MuiInputLabel-root': { color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '1px' },
      '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
    },
    '& .MuiChip-root': {
      background: 'rgba(0, 229, 255, 0.1)',
      border: '1px solid rgba(0, 229, 255, 0.3)',
      color: '#00E5FF',
      fontFamily: '"Rajdhani", sans-serif',
      fontWeight: 600,
      borderRadius: '6px',
      '& .MuiChip-deleteIcon': { color: 'rgba(0,229,255,0.7)', '&:hover': { color: '#FF4757' } }
    }
  }
}));

const DeviceConnectionsPage = () => {
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const t = useTranslation();
  const { id } = useParams();
  const features = useFeatures();
  const admin = useAdministrator();
  const manager = useManager();

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedDevice', 'sharedConnections']}>
      <Box className={classes.cyberRoot}>
        <div className={classes.cyberContainer}>
          
          <Box className={classes.headerBox}>
            <div className={classes.headerIconGlow}>
              <SettingsInputAntennaIcon style={{ fontSize: '32px' }} />
            </div>
            <div>
              <Typography className={classes.titlePre}>GESTIÓN DE ENLACES</Typography>
              <Typography className={classes.titleMain}>CONEXIÓN DE DISPOSITIVO</Typography>
            </div>
          </Box>

          {/* 1. Alertas / Notificaciones */}
          <Accordion defaultExpanded elevation={0} className={classes.accordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
              <Typography>ALARMAS & AVISOS PUSH</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <LinkSwitchList
                endpointAll="/api/notifications"
                endpointLinked={`/api/notifications?deviceId=${id}`}
                baseId={id} keyBase="deviceId" keyLink="notificationId"
                titleGetter={(it) => formatNotificationTitle(t, it)}
              />
            </AccordionDetails>
          </Accordion>

          {/* 2. Geozonas */}
          <Accordion defaultExpanded elevation={0} className={classes.accordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
              <Typography>GEO-ZONAS Y PREFECTURAS</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <LinkSwitchList
                endpointAll="/api/geofences"
                endpointLinked={`/api/geofences?deviceId=${id}`}
                baseId={id} keyBase="deviceId" keyLink="geofenceId"
                titleGetter={(it) => it.name}
                subtitleGetter={(it) => it.description}
              />
            </AccordionDetails>
          </Accordion>

          {/* 3. Conductores y Mantenimiento */}
          {(!features.disableDrivers || !features.disableMaintenance) && (
            <Accordion defaultExpanded elevation={0} className={classes.accordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography>OPERATIVA & MANTENIMIENTO</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                {!features.disableDrivers && (
                  <LinkSwitchList
                    endpointAll="/api/drivers"
                    endpointLinked={`/api/drivers?deviceId=${id}`}
                    baseId={id} keyBase="deviceId" keyLink="driverId"
                    titleGetter={(it) => `${it.name}`}
                    subtitleGetter={(it) => `ID / Legajo: ${it.uniqueId}`}
                  />
                )}
                {!features.disableMaintenance && (
                  <LinkSwitchList
                    endpointAll="/api/maintenance"
                    endpointLinked={`/api/maintenance?deviceId=${id}`}
                    baseId={id} keyBase="deviceId" keyLink="maintenanceId"
                  />
                )}
              </AccordionDetails>
            </Accordion>
          )}

          {/* 4. Subusuarios vinculados al Vehículo */}
          {(admin || manager) && (
            <Accordion defaultExpanded elevation={0} className={classes.accordion}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography>SUB-USUARIOS ASIGNADOS</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                <LinkSwitchList
                  endpointAll="/api/users"
                  endpointLinked={`/api/users?deviceId=${id}`}
                  baseId={id} keyBase="deviceId" keyLink="userId"
                  titleGetter={(it) => it.name}
                  subtitleGetter={(it) => it.email}
                />
              </AccordionDetails>
            </Accordion>
          )}

          {/* 5. Parámetros Técnicos (Sólo SuperAdmin) */}
          {admin && (!features.disableComputedAttributes || !features.disableSavedCommands) && (
            <Accordion elevation={0} className={classes.accordion} style={{ opacity: 0.8, marginTop: '20px' }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
                <Typography style={{ color: '#FF4757' }}>DEV: OPCIONES TÉCNICAS (ADMIN)</Typography>
              </AccordionSummary>
              <AccordionDetails className={classes.accordionDetails}>
                {!features.disableComputedAttributes && (
                  <LinkSwitchList
                    endpointAll="/api/attributes/computed"
                    endpointLinked={`/api/attributes/computed?deviceId=${id}`}
                    baseId={id} keyBase="deviceId" keyLink="attributeId"
                    titleGetter={(it) => it.description}
                  />
                )}
                {!features.disableSavedCommands && (
                  <LinkSwitchList
                    endpointAll="/api/commands"
                    endpointLinked={`/api/commands?deviceId=${id}`}
                    baseId={id} keyBase="deviceId" keyLink="commandId"
                    titleGetter={(it) => it.description}
                  />
                )}
              </AccordionDetails>
            </Accordion>
          )}

        </div>
      </Box>
    </PageLayout>
  );
};

export default DeviceConnectionsPage;
