import { Snackbar, Box, Typography, Button } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { makeStyles } from 'tss-react/mui';
import { useTranslation } from './LocalizationProvider';
import { useCatch } from '../../reactHelper';
import { snackBarDurationLongMs } from '../util/duration';
import fetchOrThrow from '../util/fetchOrThrow';

const useStyles = makeStyles()((theme) => ({
  root: {
    [theme.breakpoints.down('md')]: {
      bottom: `calc(${theme.dimensions.bottomBarHeight}px + ${theme.spacing(1)})`,
    },
  },
  cyberBox: {
    background: 'rgba(5, 17, 48, 0.95)',
    border: '1px solid rgba(255, 71, 87, 0.3)',
    borderRadius: '12px',
    padding: '12px 20px',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    boxShadow: '0 8px 32px rgba(255, 71, 87, 0.15)',
    backdropFilter: 'blur(10px)',
    width: '100%',
    maxWidth: '400px',
    justifyContent: 'space-between',
  },
  actionArea: {
    display: 'flex',
    gap: '8px',
  },
  cancelBtn: {
    color: 'rgba(255,255,255,0.6) !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: 'bold !important',
  },
  deleteBtn: {
    background: 'rgba(255, 71, 87, 0.1) !important',
    color: '#FF4757 !important',
    border: '1px solid rgba(255, 71, 87, 0.3) !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: 'bold !important',
    '&:hover': {
      background: '#FF4757 !important',
      color: '#fff !important',
      boxShadow: '0 0 10px rgba(255, 71, 87, 0.4) !important',
    }
  }
}));

const RemoveDialog = ({ open, endpoint, itemId, onResult }) => {
  const { classes } = useStyles();
  const t = useTranslation();

  const handleRemove = useCatch(async () => {
    await fetchOrThrow(`/api/${endpoint}/${itemId}`, { method: 'DELETE' });
    onResult(true);
  });

  return (
    <Snackbar
      className={classes.root}
      open={open}
      autoHideDuration={snackBarDurationLongMs}
      onClose={() => onResult(false)}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Box className={classes.cyberBox}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <WarningAmberIcon style={{ color: '#FF4757' }} />
          <Typography style={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1.05rem', letterSpacing: '0.5px' }}>
            {t('sharedRemoveConfirm')}
          </Typography>
        </div>
        <div className={classes.actionArea}>
          <Button size="small" className={classes.cancelBtn} onClick={() => onResult(false)}>
            {t('sharedCancel')}
          </Button>
          <Button size="small" className={classes.deleteBtn} onClick={handleRemove}>
            {t('sharedRemove')}
          </Button>
        </div>
      </Box>
    </Snackbar>
  );
};

export default RemoveDialog;
