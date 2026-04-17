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
import LinkIcon from '@mui/icons-material/Link';
import LinkField from '../../../common/ui/LinkField';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';
import { formatNotificationTitle } from '../../../common/util/formatter';
import PageLayout from '../../../common/ui/PageLayout';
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

const UserConnectionsPage = () => {
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const t = useTranslation();
  const { id } = useParams();

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'settingsUser', 'sharedConnections']}>
      <Box className={classes.cyberRoot}>
        <div className={classes.cyberContainer}>
          
          <Box className={classes.headerBox}>
            <div className={classes.headerIconGlow}>
              <LinkIcon style={{ fontSize: '32px' }} />
            </div>
            <div>
              <Typography className={classes.titlePre}>GESTIÓN DE ENLACES</Typography>
              <Typography className={classes.titleMain}>CONEXIONES DEL USUARIO</Typography>
            </div>
          </Box>

          <Accordion defaultExpanded elevation={0} className={classes.accordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
              <Typography>{t('sharedConnections')} ASIGNADAS</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <LinkField
                endpointAll="/api/devices?all=true&excludeAttributes=true"
                endpointLinked={`/api/devices?userId=${id}&excludeAttributes=true`}
                baseId={id} keyBase="userId" keyLink="deviceId"
                titleGetter={(it) => `${it.name} (${it.uniqueId})`}
                label={t('deviceTitle')}
              />
              <LinkField endpointAll="/api/groups?all=true" endpointLinked={`/api/groups?userId=${id}`} baseId={id} keyBase="userId" keyLink="groupId" label={t('settingsGroups')} />
              <LinkField endpointAll="/api/geofences?all=true" endpointLinked={`/api/geofences?userId=${id}`} baseId={id} keyBase="userId" keyLink="geofenceId" label={t('sharedGeofences')} />
              <LinkField
                endpointAll="/api/notifications?all=true"
                endpointLinked={`/api/notifications?userId=${id}`}
                baseId={id} keyBase="userId" keyLink="notificationId"
                titleGetter={(it) => formatNotificationTitle(t, it, true)}
                label={t('sharedNotifications')}
              />
              <LinkField endpointAll="/api/calendars?all=true" endpointLinked={`/api/calendars?userId=${id}`} baseId={id} keyBase="userId" keyLink="calendarId" label={t('sharedCalendars')} />
              <LinkField
                endpointAll="/api/users?all=true&excludeAttributes=true"
                endpointLinked={`/api/users?userId=${id}&excludeAttributes=true`}
                baseId={id} keyBase="userId" keyLink="managedUserId"
                label={t('settingsUsers')}
              />
              <LinkField
                endpointAll="/api/attributes/computed?all=true"
                endpointLinked={`/api/attributes/computed?userId=${id}`}
                baseId={id} keyBase="userId" keyLink="attributeId"
                titleGetter={(it) => it.description}
                label={t('sharedComputedAttributes')}
              />
              <LinkField
                endpointAll="/api/drivers?all=true"
                endpointLinked={`/api/drivers?userId=${id}`}
                baseId={id} keyBase="userId" keyLink="driverId"
                titleGetter={(it) => `${it.name} (${it.uniqueId})`}
                label={t('sharedDrivers')}
              />
              <LinkField
                endpointAll="/api/commands?all=true"
                endpointLinked={`/api/commands?userId=${id}`}
                baseId={id} keyBase="userId" keyLink="commandId"
                titleGetter={(it) => it.description}
                label={t('sharedSavedCommands')}
              />
              <LinkField endpointAll="/api/maintenance?all=true" endpointLinked={`/api/maintenance?userId=${id}`} baseId={id} keyBase="userId" keyLink="maintenanceId" label={t('sharedMaintenance')} />
            </AccordionDetails>
          </Accordion>

        </div>
      </Box>
    </PageLayout>
  );
};

export default UserConnectionsPage;
