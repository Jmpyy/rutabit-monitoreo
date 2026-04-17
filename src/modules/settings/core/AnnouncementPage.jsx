import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Container,
  TextField,
  Button,
  Box,
} from '@mui/material';
import CampaignIcon from '@mui/icons-material/Campaign';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import { useCatchCallback } from '../../../reactHelper';
import useSettingsStyles from './common/useSettingsStyles';
import SelectField from '../../../common/ui/SelectField';
import { prefixString } from '../../../common/util/stringUtils';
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
    maxWidth: '650px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  headerBox: {
    background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(5, 17, 48, 0.8) 100%)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 107, 53, 0.3)',
    borderRadius: '12px',
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  headerIconGlow: {
    width: '60px', height: '60px', borderRadius: '12px',
    background: 'rgba(255, 107, 53, 0.15)', border: '1px solid rgba(255, 107, 53, 0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FF6B35',
    boxShadow: '0 0 20px rgba(255, 107, 53, 0.3)', flexShrink: 0,
  },
  titlePre: { fontFamily: '"Rajdhani", sans-serif', color: '#FF6B35', letterSpacing: '2px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' },
  titleMain: { fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '1px', textShadow: '0 2px 10px rgba(0,0,0,0.5)' },
  
  cyberCard: {
    background: 'rgba(5, 17, 48, 0.5)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '12px',
    padding: '30px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  fieldWrapper: {
    '& .MuiTextField-root, & .MuiFormControl-root': {
      width: '100%',
      '& .MuiInputBase-root': {
        background: 'rgba(0, 10, 30, 0.6)',
        borderRadius: '8px',
      },
      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255, 107, 53, 0.2)' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255, 107, 53, 0.5)' },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { 
        borderColor: '#FF6B35', boxShadow: '0 0 10px rgba(255,107,53,0.2)' 
      },
      '& .MuiInputBase-input': { color: '#fff', fontFamily: '"Inter", sans-serif', fontSize: '1rem' },
      '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.6)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '1px' },
      '& .MuiInputLabel-root.Mui-focused': { color: '#FF6B35' },
      '& .MuiSelect-icon': { color: '#FF6B35' }
    },
    '& .MuiChip-root': {
      background: 'rgba(255, 107, 53, 0.1)',
      border: '1px solid rgba(255, 107, 53, 0.3)',
      color: '#FF6B35',
      fontFamily: '"Rajdhani", sans-serif',
      fontWeight: 600,
      borderRadius: '6px',
      '& .MuiChip-deleteIcon': { color: 'rgba(255,107,53,0.7)', '&:hover': { color: '#FF4757' } }
    }
  },
  buttonContainer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '16px',
    marginTop: '10px',
  },
  btnCancel: {
    borderColor: 'rgba(255,255,255,0.2)',
    color: '#fff',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '1px',
    '&:hover': { borderColor: '#fff', background: 'rgba(255,255,255,0.05)' }
  },
  btnSend: {
    background: 'linear-gradient(45deg, #FF6B35 0%, #FF8E53 100%)',
    color: '#000',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '1px',
    boxShadow: '0 4px 15px rgba(255,107,53,0.3)',
    '&:hover': {
      background: 'linear-gradient(45deg, #FF8E53 0%, #FF6B35 100%)',
      boxShadow: '0 6px 20px rgba(255,107,53,0.5)',
    },
    '&.Mui-disabled': {
      background: 'rgba(255,255,255,0.1)',
      color: 'rgba(255,255,255,0.3)',
      boxShadow: 'none',
    }
  }
}));

const AnnouncementPage = () => {
  const navigate = useNavigate();
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const t = useTranslation();

  const admin = useAdministrator();

  if (!admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['serverAnnouncement']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            Solo el Administrador Mayor puede enviar Anuncios Globales.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  const [users, setUsers] = useState([]);
  const [notificator, setNotificator] = useState();
  const [message, setMessage] = useState({});

  const handleSend = useCatchCallback(async () => {
    const query = new URLSearchParams();
    users.forEach((userId) => query.append('userId', userId));
    await fetchOrThrow(`/api/notifications/send/${notificator}?${query.toString()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
    navigate(-1);
  }, [users, notificator, message, navigate]);

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['serverAnnouncement']}>
      <Box className={classes.cyberRoot}>
        <div className={classes.cyberContainer}>
          
          <Box className={classes.headerBox}>
            <div className={classes.headerIconGlow}>
              <CampaignIcon style={{ fontSize: '32px' }} />
            </div>
            <div>
              <Typography className={classes.titlePre}>SISTEMA DE BROADCASTING</Typography>
              <Typography className={classes.titleMain}>ANUNCIOS GLOBALES</Typography>
            </div>
          </Box>

          <Box className={classes.cyberCard}>
            <Typography style={{ color: 'rgba(255,255,255,0.7)', fontFamily: '"Inter", sans-serif', fontSize: '0.9rem', marginBottom: '8px' }}>
              Redacte un mensaje y seleccione los canales de distribución para enviarlo a los usuarios de la red.
            </Typography>

            <div className={classes.fieldWrapper}>
              <SelectField
                multiple
                value={users}
                onChange={(e) => setUsers(e.target.value)}
                endpoint="/api/users"
                label={t('settingsUsers')}
              />
            </div>
            
            <div className={classes.fieldWrapper}>
              <SelectField
                value={notificator}
                onChange={(e) => setNotificator(e.target.value)}
                endpoint="/api/notifications/notificators?announcement=true"
                keyGetter={(it) => it.type}
                titleGetter={(it) => t(prefixString('notificator', it.type))}
                label={t('notificationNotificators')}
              />
            </div>
            
            <div className={classes.fieldWrapper}>
              <TextField
                value={message.subject || ''}
                onChange={(e) => setMessage({ ...message, subject: e.target.value })}
                label={t('sharedSubject')}
                placeholder="Título del anuncio..."
              />
            </div>
            
            <div className={classes.fieldWrapper}>
              <TextField
                value={message.body || ''}
                onChange={(e) => setMessage({ ...message, body: e.target.value })}
                label={t('commandMessage')}
                placeholder="Escriba el contenido del mensaje a difundir..."
                multiline
                rows={4}
              />
            </div>

            <div className={classes.buttonContainer}>
              <Button
                type="button"
                variant="outlined"
                className={classes.btnCancel}
                onClick={() => navigate(-1)}
              >
                {t('sharedCancel')}
              </Button>
              <Button
                type="button"
                variant="contained"
                className={classes.btnSend}
                onClick={handleSend}
                disabled={!notificator || !message.subject || !message.body}
              >
                ENVIAR BROADCAST
              </Button>
            </div>
          </Box>

        </div>
      </Box>
    </PageLayout>
  );
};

export default AnnouncementPage;
