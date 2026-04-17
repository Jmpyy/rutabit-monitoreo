import React, { useState } from 'react';
import {
  Box, Typography, Switch, CircularProgress, Snackbar, Alert, alpha
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useCatchCallback, useEffectAsync } from '../../reactHelper';
import { snackBarDurationShortMs } from '../util/duration';
import fetchOrThrow from '../util/fetchOrThrow';
import { useTranslation } from './LocalizationProvider';

const useStyles = makeStyles()((theme) => ({
  listContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '12px',
  },
  card: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 20px',
    borderRadius: '12px',
    background: 'rgba(5, 17, 48, 0.4)',
    border: '1px solid rgba(0, 229, 255, 0.1)',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      background: 'rgba(0, 229, 255, 0.04)',
      borderColor: 'rgba(0, 229, 255, 0.3)',
      boxShadow: '0 4px 20px rgba(0, 229, 255, 0.1)',
    }
  },
  cardActive: {
    background: 'rgba(0, 229, 255, 0.08)',
    borderColor: 'rgba(0, 229, 255, 0.5)',
    boxShadow: '0 4px 20px rgba(0, 229, 255, 0.15)',
  },
  title: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 600,
    fontSize: '1.05rem',
    color: '#fff',
    letterSpacing: '0.5px',
  },
  subtitle: {
    fontFamily: '"Inter", sans-serif',
    fontSize: '0.75rem',
    color: 'rgba(255, 255, 255, 0.4)',
    marginTop: '2px',
  },
  cyberSwitch: {
    '& .MuiSwitch-switchBase.Mui-checked': {
      color: '#00E5FF',
      '&:hover': {
        backgroundColor: alpha('#00E5FF', theme.palette.action.hoverOpacity),
      },
    },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
      backgroundColor: '#00E5FF',
    },
    '& .MuiSwitch-track': {
      backgroundColor: 'rgba(255,255,255,0.2)',
    }
  },
  loadingBox: {
    display: 'flex',
    justifyContent: 'center',
    padding: '20px',
  },
  emptyBox: {
    padding: '20px',
    textAlign: 'center',
    fontFamily: '"Inter", sans-serif',
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.3)',
    background: 'rgba(0,0,0,0.2)',
    borderRadius: '10px',
    border: '1px dashed rgba(255,255,255,0.1)'
  }
}));

const LinkSwitchList = ({
  endpointAll,
  endpointLinked,
  baseId,
  keyBase,
  keyLink,
  keyGetter = (item) => item.id,
  titleGetter = (item) => item.name,
  subtitleGetter, // Opcional
}) => {
  const { classes, cx } = useStyles();
  const t = useTranslation();
  
  const [items, setItems] = useState(null);
  const [linkedIds, setLinkedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [updated, setUpdated] = useState(false);
  const [errorError, setErrorError] = useState(null); // Simple error display

  // 1. Cargar todos los elementos disponibles
  useEffectAsync(async () => {
    try {
      setLoading(true);
      const [resAll, resLinked] = await Promise.all([
        fetchOrThrow(endpointAll),
        fetchOrThrow(endpointLinked)
      ]);
      
      const allData = await resAll.json();
      const linkedData = await resLinked.json();
      
      setItems(allData);
      setLinkedIds(new Set(linkedData.map(keyGetter)));
    } catch (err) {
      console.error('Error cargando enlaces:', err);
      setErrorError('Error al cargar datos. Actualiza la página.');
    } finally {
      setLoading(false);
    }
  }, [endpointAll, endpointLinked]);

  const createBody = (linkId) => {
    const keys = [
      { name: keyBase, value: baseId },
      { name: keyLink, value: linkId }
    ];
    
    // Traccar resuelve el nombre de la tabla de vinculación iterando el JSON 
    // y uniendo los nombres, ej: tc_user_device, tc_device_geofence
    // La jerarquía debe ser: userId > groupId > deviceId > otros
    const priority = {
      userId: 1,
      groupId: 2,
      deviceId: 3,
    };
    
    keys.sort((a, b) => (priority[a.name] || 4) - (priority[b.name] || 4));

    const body = {};
    keys.forEach(k => {
      body[k.name] = k.value;
    });
    return body;
  };

  // 2. Manejar el evento de Switch ON/OFF
  const handleToggle = useCatchCallback(async (item, isChecked) => {
    const itemId = keyGetter(item);
    
    // Optimistic UI Update
    const newLinkedIds = new Set(linkedIds);
    if (isChecked) {
      newLinkedIds.add(itemId);
    } else {
      newLinkedIds.delete(itemId);
    }
    setLinkedIds(newLinkedIds);

    try {
      await fetchOrThrow('/api/permissions', {
        method: isChecked ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createBody(itemId)),
      });
      setUpdated(true);
    } catch (err) {
      // Revert Optimistic Update on error
      const revertedIds = new Set(linkedIds);
      if (isChecked) {
        revertedIds.delete(itemId);
      } else {
        revertedIds.add(itemId);
      }
      setLinkedIds(revertedIds);
      setErrorError('Error al guardar el vínculo');
      throw err; // propagates to useCatchCallback snackbar if they use one globally, or we show local err
    }
  }, [linkedIds, keyBase, keyLink, baseId]);

  if (loading || !items) {
    return (
      <Box className={classes.loadingBox}>
        <CircularProgress size={30} style={{ color: '#00E5FF' }} />
      </Box>
    );
  }

  if (items.length === 0) {
    return (
      <Box className={classes.emptyBox}>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', mb: 1 }}>
          No hay elementos disponibles en el sistema.
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', display: 'block' }}>
          Para vincular parámetros a este vehículo, primero debes crearlos globalmente desde <b>Ajustes</b> (ej. Ajustes &gt; Alarmas o Geozonas).
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box className={classes.listContainer}>
        {items.map(item => {
          const isEnabled = linkedIds.has(keyGetter(item));
          return (
            <Box key={keyGetter(item)} className={cx(classes.card, isEnabled && classes.cardActive)}>
              <Box>
                <Typography className={classes.title}>
                  {titleGetter(item)}
                </Typography>
                {subtitleGetter && (
                  <Typography className={classes.subtitle}>
                    {subtitleGetter(item)}
                  </Typography>
                )}
              </Box>
              <Switch
                className={classes.cyberSwitch}
                checked={isEnabled}
                onChange={(e) => handleToggle(item, e.target.checked)}
              />
            </Box>
          );
        })}
      </Box>

      {/* Snackbar de éxito silencioso */}
      <Snackbar
        open={updated}
        onClose={() => setUpdated(false)}
        autoHideDuration={snackBarDurationShortMs}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" sx={{ background: '#00C853', color: '#fff', fontFamily: '"Rajdhani", sans-serif' }}>
          {t('sharedSaved')}
        </Alert>
      </Snackbar>

      {/* Snackbar de error */}
      <Snackbar
        open={Boolean(errorError)}
        onClose={() => setErrorError(null)}
        autoHideDuration={5000}
      >
        <Alert severity="error" variant="filled">
          {errorError}
        </Alert>
      </Snackbar>
    </>
  );
};

export default LinkSwitchList;
