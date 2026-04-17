import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Accordion, AccordionSummary, AccordionDetails, Typography, Container, Button, Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TerminalIcon from '@mui/icons-material/Terminal';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import BaseCommandView from './components/BaseCommandView';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import { useCatch } from '../../../reactHelper';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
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
  cyberContainer: { position: 'relative', zIndex: 1, maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' },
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
    // Inyectamos estilos a BaseCommandView localmente
    '& .MuiTextField-root, & .MuiFormControl-root': {
      width: '100%',
      '& .MuiInputBase-root': { background: 'rgba(0, 10, 30, 0.4)', borderRadius: '8px' },
      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.5)' },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { 
        borderColor: '#00E5FF', boxShadow: '0 0 10px rgba(0,229,255,0.2)' 
      },
      '& .MuiInputBase-input, & .MuiSelect-select': { color: '#fff', fontFamily: '"Inter", sans-serif', fontSize: '0.95rem' },
      '& .MuiInputLabel-root': { color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '1px' },
      '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
      '& .MuiSelect-icon': { color: '#00E5FF' },
    },
    '& .MuiFormControlLabel-label': { fontFamily: '"Rajdhani", sans-serif', fontSize: '0.95rem', color: 'rgba(255,255,255,0.7)' },
    '& .MuiCheckbox-root': { color: 'rgba(0, 229, 255, 0.4)', '&.Mui-checked': { color: '#00E5FF' } },
  },
  neonButton: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '1px', borderRadius: '8px', padding: '10px 24px',
    background: 'linear-gradient(45deg, #00B4D8 0%, #00E5FF 100%)', color: '#051130', border: 'none',
    boxShadow: '0 0 15px rgba(0, 229, 255, 0.4)', transition: 'all 0.3s',
    '&:hover': { background: 'linear-gradient(45deg, #00E5FF 0%, #00B4D8 100%)', boxShadow: '0 0 25px rgba(0, 229, 255, 0.6)', transform: 'translateY(-2px)' },
    '&:disabled': { background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.3)', boxShadow: 'none' }
  },
  outlineButton: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, letterSpacing: '1px', borderRadius: '8px', padding: '10px 24px',
    background: 'transparent', color: '#00E5FF', border: '1px solid #00E5FF', transition: 'all 0.3s',
    '&:hover': { background: 'rgba(0, 229, 255, 0.1)', boxShadow: '0 0 15px rgba(0, 229, 255, 0.2)' }
  }
}));

const CommandDevicePage = () => {
  const navigate = useNavigate();
  const { classes } = useCyberStyles();
  const t = useTranslation();

  const { id } = useParams();

  const [savedId, setSavedId] = useState(0);
  const [item, setItem] = useState({});

  const handleSend = useCatch(async () => {
    let command;
    if (savedId) {
      const response = await fetchOrThrow(`/api/commands/${savedId}`);
      command = await response.json();
    } else {
      command = item;
    }

    command.deviceId = parseInt(id, 10);

    await fetchOrThrow('/api/commands/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
    });
    navigate(-1);
  });

  const validate = () => savedId || (item && item.type);

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'deviceCommand']}>
      <Box className={classes.cyberRoot}>
        <Container disableGutters className={classes.cyberContainer}>
          
          <Box className={classes.headerBox}>
            <div className={classes.headerIconGlow}>
              <TerminalIcon style={{ fontSize: '32px' }} />
            </div>
            <div>
              <Typography className={classes.titlePre}>LINK DE COMUNICACIÓN</Typography>
              <Typography className={classes.titleMain}>CONSOLA DE COMANDOS</Typography>
            </div>
          </Box>

          <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
              <Typography><TerminalIcon /> Instrucciones ({t('sharedRequired')})</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <BaseCommandView
                deviceId={id}
                item={item}
                setItem={setItem}
                includeSaved
                savedId={savedId}
                setSavedId={setSavedId}
              />
            </AccordionDetails>
          </Accordion>
          
          <Box display="flex" justifyContent="flex-end" gap={2} mt={3}>
            <Button
              type="button"
              className={classes.outlineButton}
              onClick={() => navigate(-1)}
            >
              {t('sharedCancel')}
            </Button>
            <Button
              type="button"
              className={classes.neonButton}
              onClick={handleSend}
              disabled={!validate()}
            >
              {t('commandSend') || 'ENVIAR ORDEN'}
            </Button>
          </Box>
        </Container>
      </Box>
    </PageLayout>
  );
};

export default CommandDevicePage;
