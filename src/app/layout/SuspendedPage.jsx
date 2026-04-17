import React from 'react';
import { Box, Typography } from '@mui/material';
import BlockIcon from '@mui/icons-material/Block';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()(() => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    background: 'linear-gradient(135deg, #020818 0%, #04152A 100%)',
    textAlign: 'center',
    padding: '20px',
  },
  iconBox: {
    background: 'rgba(255, 71, 87, 0.1)',
    borderRadius: '50%',
    padding: '30px',
    marginBottom: '24px',
    boxShadow: '0 0 30px rgba(255, 71, 87, 0.2)',
  },
  icon: {
    fontSize: '80px',
    color: '#FF4757',
    filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))',
  },
  title: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 800,
    fontSize: '2.5rem',
    color: '#fff',
    letterSpacing: '2px',
    marginBottom: '16px',
    textTransform: 'uppercase',
  },
  message: {
    fontFamily: '"Inter", sans-serif',
    fontSize: '1rem',
    color: 'rgba(255, 255, 255, 0.6)',
    maxWidth: '500px',
    lineHeight: 1.6,
  },
}));

const SuspendedPage = () => {
  const { classes } = useStyles();

  return (
    <Box className={classes.container}>
      <Box className={classes.iconBox}>
        <BlockIcon className={classes.icon} />
      </Box>
      <Typography variant="h1" className={classes.title}>
        Acceso Restringido
      </Typography>
      <Typography variant="body1" className={classes.message}>
        La cuenta de esta empresa se encuentra <strong>suspendida o cancelada</strong>.
        Por favor, comuníquese con el equipo de soporte de RutaBit o con el administrador de su empresa para regularizar la situación y restaurar el acceso al sistema.
      </Typography>
      <Typography variant="body2" sx={{ mt: 6, color: 'rgba(255,255,255,0.3)', fontFamily: '"Courier New", monospace' }}>
        ERR_ACCOUNT_DISABLED
      </Typography>
    </Box>
  );
};

export default SuspendedPage;
