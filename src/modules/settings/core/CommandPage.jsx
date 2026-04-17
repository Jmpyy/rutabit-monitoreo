import { useState } from 'react';
import {
  Accordion, AccordionSummary, AccordionDetails, Typography, TextField, Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import EditItemView from './components/EditItemView';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import BaseCommandView from './components/BaseCommandView';
import SettingsMenu from './components/SettingsMenu';
import useSettingsStyles from './common/useSettingsStyles';
import { makeStyles } from 'tss-react/mui';

const useCyberStyles = makeStyles()((theme) => ({
  cyberAccordion: {
    background: 'rgba(5, 17, 48, 0.5) !important',
    backdropFilter: 'blur(12px) !important',
    border: '1px solid rgba(255, 0, 85, 0.15) !important',
    borderRadius: '12px !important',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5) !important',
    overflow: 'hidden',
    marginBottom: '20px',
    '&:before': { display: 'none' },
  },
  accordionSummary: {
    borderBottom: '1px solid rgba(255, 0, 85, 0.1)',
    background: 'rgba(255, 0, 85, 0.03)',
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
    '& .MuiSvgIcon-root': { color: '#FF0055' }
  },
  accordionDetails: {
    padding: '24px !important',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    '& .MuiTextField-root, & .MuiFormControl-root, & .MuiAutocomplete-root': {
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
      '& .MuiTypography-root': { color: '#fff' },
      '& .MuiIconButton-root': { color: '#00E5FF' }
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
  }
}));

const CommandPage = () => {
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const t = useTranslation();

  const [item, setItem] = useState();

  const validate = () => item && item.type;

  return (
    <EditItemView
      endpoint="commands"
      item={item}
      setItem={setItem}
      validate={validate}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedSavedCommand']}
    >
      {item && (
        <Box sx={{ pb: 4 }}>
          <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
              <Typography><PowerSettingsNewIcon /> {t('sharedRequired')}</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <TextField
                value={item.description || ''}
                onChange={(event) => setItem({ ...item, description: event.target.value })}
                label={t('sharedDescription')}
              />
              <BaseCommandView item={item} setItem={setItem} />
            </AccordionDetails>
          </Accordion>
        </Box>
      )}
    </EditItemView>
  );
};

export default CommandPage;
