import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Drawer, Box, Typography, IconButton, Divider, List, ListItem, ListItemIcon, ListItemText, Badge } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import CloseIcon from '@mui/icons-material/Close';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import dayjs from 'dayjs';

const useStyles = makeStyles()((theme) => ({
  drawerPaper: {
    width: 350,
    backgroundColor: '#040A1E',
    color: '#fff',
    borderLeft: '1px solid rgba(0, 229, 255, 0.2)',
    boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing(2, 3),
    backgroundColor: 'rgba(0, 229, 255, 0.05)',
    borderBottom: '1px solid rgba(0, 229, 255, 0.15)',
  },
  headerTitle: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '1.2rem',
    color: '#00E5FF',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  content: {
    padding: theme.spacing(2),
    overflowY: 'auto',
  },
  emptyState: {
    textAlign: 'center',
    padding: theme.spacing(5, 2),
    color: 'rgba(255,255,255,0.4)',
  },
  listItemRed: {
    backgroundColor: 'rgba(255, 71, 87, 0.08)',
    border: '1px solid rgba(255, 71, 87, 0.3)',
    borderRadius: '8px',
    marginBottom: theme.spacing(1.5),
  },
  listItemYellow: {
    backgroundColor: 'rgba(255, 165, 2, 0.08)',
    border: '1px solid rgba(255, 165, 2, 0.3)',
    borderRadius: '8px',
    marginBottom: theme.spacing(1.5),
  },
  alertIconRed: { color: '#FF4757' },
  alertIconYellow: { color: '#FFA502' },
}));

const KEYS_TO_CHECK = [
  { key: 'vtvVencimiento', label: 'VTV / Revisión Técnica' },
  { key: 'polizaVencimiento', label: 'Póliza de Seguro' },
  { key: 'rutaVencimiento', label: 'Certificado RUTA' },
  { key: 'matafuegosVencimiento', label: 'Matafuegos' },
  { key: 'obleaGncVencimiento', label: 'Oblea GNC' },
  { key: 'senasaVencimiento', label: 'Permiso SENASA/Cargas' }
];

const LegalExpirationsPanel = ({ open, onClose, setBadgeCount }) => {
  const { classes } = useStyles();
  const devices = useSelector((state) => state.devices.items);

  // Memoized calculations para no recalcular en cada re-render si los devices no mutan
  const { alerts, totalExpirations } = useMemo(() => {
    const today = dayjs();
    const newAlerts = [];
    let redCount = 0;

    Object.values(devices).forEach((device) => {
      const attrs = device.attributes || {};
      const visualDays = parseInt(attrs.visualAlertDays || '30', 10);

      KEYS_TO_CHECK.forEach((doc) => {
        const dateStr = attrs[doc.key];
        if (dateStr) {
          const expirationDate = dayjs(dateStr);
          const diffDays = expirationDate.diff(today, 'day');

          if (diffDays < 0) {
            // Vencido (Rojo)
            newAlerts.push({
              deviceId: device.id,
              deviceName: device.name,
              document: doc.label,
              date: expirationDate.format('DD/MM/YYYY'),
              severity: 'error',
              diff: Math.abs(diffDays),
              msg: `Vencido hace ${Math.abs(diffDays)} días`
            });
            redCount++;
          } else if (diffDays <= visualDays) {
            // Por vencer (Amarillo - Rango de Advertencia)
            newAlerts.push({
              deviceId: device.id,
              deviceName: device.name,
              document: doc.label,
              date: expirationDate.format('DD/MM/YYYY'),
              severity: 'warning',
              diff: diffDays,
              msg: `Vence en ${diffDays} días`
            });
          }
        }
      });
    });

    // Ordenar: Primero los rojos, luego por menor cantidad de días restantes (más urgentes arriba)
    newAlerts.sort((a, b) => {
      if (a.severity === 'error' && b.severity !== 'error') return -1;
      if (a.severity !== 'error' && b.severity === 'error') return 1;
      return a.diff - b.diff; // En rojos, menor diff = venció hace menos días. En amarillos, menor diff = vence más pronto.
    });

    return { alerts: newAlerts, totalExpirations: newAlerts.length };
  }, [devices]);

  // Update badge count en el Parent (MainToolbar)
  React.useEffect(() => {
    if (setBadgeCount) {
      setBadgeCount(totalExpirations);
    }
  }, [totalExpirations, setBadgeCount]);

  return (
    <Drawer anchor="right" open={open} onClose={onClose} classes={{ paper: classes.drawerPaper }}>
      <Box className={classes.header}>
        <Typography className={classes.headerTitle}>
          <VerifiedUserIcon /> Tablero Legal
        </Typography>
        <IconButton onClick={onClose} size="small" style={{ color: 'rgba(255,255,255,0.7)' }}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box className={classes.content}>
        {alerts.length === 0 ? (
          <Box className={classes.emptyState}>
            <VerifiedUserIcon style={{ fontSize: 48, color: 'rgba(0, 229, 255, 0.2)', marginBottom: '16px' }} />
            <Typography variant="body1" sx={{ color: '#00E5FF', fontWeight: 'bold' }}>¡Todo en Regla!</Typography>
            <Typography variant="body2">No hay vehículos con documentos vencidos ni próximos a vencer.</Typography>
          </Box>
        ) : (
          <List disablePadding>
            {alerts.map((alert, idx) => (
              <ListItem key={idx} className={alert.severity === 'error' ? classes.listItemRed : classes.listItemYellow}>
                <ListItemIcon style={{ minWidth: 40 }}>
                  {alert.severity === 'error' ? (
                    <ErrorOutlineIcon className={classes.alertIconRed} />
                  ) : (
                    <WarningAmberIcon className={classes.alertIconYellow} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <DirectionsCarIcon sx={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }} />
                      {alert.deviceName}
                    </Typography>
                  }
                  secondary={
                    <React.Fragment>
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
                        {alert.document}
                      </Typography>
                      <Typography variant="caption" sx={{ color: alert.severity === 'error' ? '#FF4757' : '#FFA502', fontWeight: 'bold', mt: 0.5, display: 'block' }}>
                        {alert.msg} ({alert.date})
                      </Typography>
                    </React.Fragment>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Box>
    </Drawer>
  );
};

export default LegalExpirationsPanel;
