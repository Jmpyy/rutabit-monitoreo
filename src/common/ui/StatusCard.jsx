import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Rnd } from 'react-rnd';
import {
  Card,
  CardContent,
  Typography,
  CardActions,
  IconButton,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Menu,
  MenuItem,
  CardMedia,
  TableFooter,
  Link,
  Tooltip,
  Divider,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import CloseIcon from '@mui/icons-material/Close';
import TimelineIcon from '@mui/icons-material/Timeline';
import SendIcon from '@mui/icons-material/Send';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/Person';

import { useTranslation } from './LocalizationProvider';
import RemoveDialog from './RemoveDialog';
import PositionValue from './PositionValue';
import DriverSelectorDialog from './DriverSelectorDialog';
import { useDeviceReadonly, useRestriction } from '../util/permissions';
import usePositionAttributes from '../attributes/usePositionAttributes';
import { devicesActions } from '../../app/store';
import { useCatch, useCatchCallback } from '../../reactHelper';
import { useAttributePreference } from '../util/preferences';
import fetchOrThrow from '../util/fetchOrThrow';

const useStyles = makeStyles()((theme, { desktopPadding }) => ({
  card: {
    pointerEvents: 'auto',
    width: theme.dimensions.popupMaxWidth || 340,
    backgroundColor: 'rgba(12, 24, 44, 0.95)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '16px',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
    color: '#ffffff',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing(1.5, 2),
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
  },
  title: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#00E5FF',
    letterSpacing: '0.5px',
  },
  media: {
    height: theme.dimensions.popupImageHeight,
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
  },
  content: {
    padding: theme.spacing(2),
    maxHeight: theme.dimensions.cardContentMaxHeight,
    overflow: 'auto',
    '&:last-child': {
      paddingBottom: theme.spacing(2),
    },
  },
  table: {
    '& .MuiTableCell-root': {
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      padding: '8px 0',
      color: '#e0e0e0',
    },
    '& .MuiTableCell-sizeSmall': {
      padding: '6px 0',
    },
  },
  labelCell: {
    fontWeight: 600,
    color: 'rgba(255, 255, 255, 0.7)',
    width: '40%',
  },
  valueCell: {
    color: '#ffffff',
    textAlign: 'right',
  },
  root: {
    pointerEvents: 'none',
    position: 'fixed',
    zIndex: 5,
    [theme.breakpoints.up('md')]: {
      top: theme.spacing(3),
      right: theme.spacing(3),
    },
    [theme.breakpoints.down('md')]: {
      top: theme.spacing(3),
      right: theme.spacing(2),
      left: theme.spacing(2),
    },
  },
  link: {
    color: '#00E5FF',
    textDecoration: 'none',
    fontSize: '0.85rem',
    fontWeight: 500,
    '&:hover': {
      textDecoration: 'underline',
    },
  }
}));

const StatusRow = ({ name, content }) => {
  const { classes } = useStyles({ desktopPadding: 0 });

  return (
    <TableRow>
      <TableCell className={classes.labelCell}>
        <Typography variant="body2" style={{ fontWeight: 500 }}>{name}</Typography>
      </TableCell>
      <TableCell className={classes.valueCell}>
        <Typography variant="body2">{content}</Typography>
      </TableCell>
    </TableRow>
  );
};

const StatusCard = ({ deviceId, position, onClose, disableActions, desktopPadding = 0 }) => {
  const { classes } = useStyles({ desktopPadding });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const t = useTranslation();

  const readonly = useRestriction('readonly');
  const deviceReadonly = useDeviceReadonly();

  const shareDisabled = useSelector((state) => state.session.server.attributes.disableShare);
  const user = useSelector((state) => state.session.user);
  const device = useSelector((state) => state.devices.items[deviceId]);

  const deviceImage = device?.attributes?.deviceImage;

  const positionAttributes = usePositionAttributes(t);
  const positionItems = useAttributePreference('positionItems', 'fixTime,address,speed,totalDistance');

  const navigationAppLink = useAttributePreference('navigationAppLink');
  const navigationAppTitle = useAttributePreference('navigationAppTitle');

  const [anchorEl, setAnchorEl] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [driverDialogOpen, setDriverDialogOpen] = useState(false);

  const handleRemove = useCatch(async (removed) => {
    if (removed) {
      const response = await fetchOrThrow('/api/devices');
      dispatch(devicesActions.refresh(await response.json()));
    }
    setRemoving(false);
  });

  const handleGeofence = useCatchCallback(async () => {
    const newItem = {
      name: t('sharedGeofence'),
      area: `CIRCLE (${position.latitude} ${position.longitude}, 50)`,
    };
    const response = await fetchOrThrow('/api/geofences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem),
    });
    const item = await response.json();
    await fetchOrThrow('/api/permissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId: position.deviceId, geofenceId: item.id }),
    });
    navigate(`/settings/geofence/${item.id}`);
  }, [navigate, position]);

  return (
    <>
      <div className={classes.root}>
        {device && (
          <Rnd
            default={{ x: 0, y: 0, width: 'auto', height: 'auto' }}
            enableResizing={false}
            dragHandleClassName="draggable-header"
            style={{ position: 'relative' }}
          >
            <Card elevation={0} className={classes.card}>
              <div className={`${classes.header} draggable-header`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <DirectionsCarIcon style={{ color: '#00E5FF', fontSize: '1.2rem' }} />
                  <Typography className={classes.title}>
                    {device.name}
                  </Typography>
                </div>
                <IconButton
                  size="small"
                  onClick={onClose}
                  onTouchStart={onClose}
                  style={{ color: 'rgba(255,255,255,0.5)' }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </div>

              {deviceImage && (
                <CardMedia
                  className={classes.media}
                  image={`/api/media/${device.uniqueId}/${deviceImage}`}
                />
              )}

              {position && (
                <CardContent className={classes.content} style={{ padding: 0 }}>
                  {/* Tabs */}
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    padding: '12px 12px 0 12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)'
                  }}>
                    <div style={{
                      flex: 1,
                      padding: '10px 16px',
                      textAlign: 'center',
                      backgroundColor: 'rgba(0, 229, 255, 0.15)',
                      borderRadius: '8px 8px 0 0',
                      borderBottom: '2px solid #00E5FF',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      transition: 'all 0.2s'
                    }}>
                      Operacional
                    </div>
                    <div style={{
                      flex: 1,
                      padding: '10px 16px',
                      textAlign: 'center',
                      color: 'rgba(255,255,255,0.5)',
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      borderRadius: '8px 8px 0 0',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      transition: 'all 0.2s'
                    }}>
                      Informativo
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ padding: '20px' }}>
                    {/* Row 1: Grupo */}
                    <div style={{ marginBottom: '14px' }}>
                      <Typography variant="caption" style={{ color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: '4px', fontSize: '0.75rem' }}>
                        Grupo
                      </Typography>
                      <Typography variant="body2" style={{ color: '#fff', fontWeight: 500 }}>
                        {device?.groupId ? 'Default' : 'Sin grupo'}
                      </Typography>
                    </div>

                    {/* Row 2: Conductor */}
                    <div style={{ marginBottom: '14px' }}>
                      <Typography variant="caption" style={{ color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: '4px', fontSize: '0.75rem' }}>
                        Conductor
                      </Typography>
                      <Typography variant="body2" style={{ color: '#fff', fontWeight: 500 }}>
                        {position.attributes?.driverUniqueId ? (
                          <DriverValue value={position.attributes.driverUniqueId} />
                        ) : 'No asociado'}
                      </Typography>
                    </div>

                    {/* Row 3: Última transmisión */}
                    <div style={{ marginBottom: '14px' }}>
                      <Typography variant="caption" style={{ color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: '4px', fontSize: '0.75rem' }}>
                        Última transmisión
                      </Typography>
                      <Typography variant="body2" style={{ color: '#fff', fontWeight: 500 }}>
                        <PositionValue position={position} property="fixTime" />
                      </Typography>
                    </div>

                    {/* Row 4: Última ubicación */}
                    <div style={{ marginBottom: '14px' }}>
                      <Typography variant="caption" style={{ color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: '4px', fontSize: '0.75rem' }}>
                        Última ubicación
                      </Typography>
                      <Typography variant="body2" style={{ color: '#fff', fontWeight: 500 }}>
                        <PositionValue position={position} property="serverTime" />
                      </Typography>
                    </div>

                    {/* Row 5: Dirección */}
                    <div style={{ marginBottom: '14px' }}>
                      <Typography variant="caption" style={{ color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: '4px', fontSize: '0.75rem' }}>
                        Dirección
                      </Typography>
                      <Typography
                        variant="body2"
                        component="a"
                        href={`https://www.google.com/maps/search/?api=1&query=${position.latitude}%2C${position.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: '#fff',
                          textDecoration: 'none',
                          cursor: 'pointer',
                          fontWeight: 500,
                          display: 'block'
                        }}
                        onMouseEnter={(e) => e.target.style.color = '#00E5FF'}
                        onMouseLeave={(e) => e.target.style.color = '#fff'}
                      >
                        <PositionValue position={position} property="address" />
                      </Typography>
                    </div>
                  </div>

                  {/* Footer */}
                  <div style={{
                    padding: '12px 16px',
                    borderTop: '1px solid rgba(0, 229, 255, 0.1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)'
                  }}>
                    <Link component={RouterLink} to={`/position/${position.id}`} className={classes.link}>
                      Más detalles
                    </Link>

                    <Tooltip title="Compartir ubicación">
                      <IconButton
                        size="small"
                        onClick={(e) => setAnchorEl(e.currentTarget)}
                        style={{
                          color: '#00E5FF',
                          backgroundColor: 'rgba(0, 229, 255, 0.1)',
                          padding: '6px'
                        }}
                      >
                        <MoreHorizIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </div>
                </CardContent>
              )}
            </Card>
          </Rnd>
        )}
      </div>

      {position && (
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          PaperProps={{
            style: {
              backgroundColor: 'rgba(12, 24, 44, 0.95)',
              border: '1px solid rgba(0, 229, 255, 0.3)',
              backdropFilter: 'blur(10px)',
              color: '#fff',
            }
          }}
        >
          {!readonly && <MenuItem onClick={handleGeofence}>{t('sharedCreateGeofence')}</MenuItem>}
          <MenuItem component="a" target="_blank" href={`https://www.google.com/maps/search/?api=1&query=${position.latitude}%2C${position.longitude}`}>{t('linkGoogleMaps')}</MenuItem>
          <MenuItem component="a" target="_blank" href={`http://maps.apple.com/?ll=${position.latitude},${position.longitude}`}>{t('linkAppleMaps')}</MenuItem>
          <MenuItem component="a" target="_blank" href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${position.latitude}%2C${position.longitude}&heading=${position.course}`}>{t('linkStreetView')}</MenuItem>
          {navigationAppTitle && <MenuItem component="a" target="_blank" href={navigationAppLink.replace('{latitude}', position.latitude).replace('{longitude}', position.longitude)}>{navigationAppTitle}</MenuItem>}
          {!shareDisabled && !user.temporary && (
            <MenuItem onClick={() => navigate(`/settings/device/${deviceId}/share`)}><Typography color="secondary">{t('deviceShare')}</Typography></MenuItem>
          )}
        </Menu>
      )}

      <DriverSelectorDialog
        open={driverDialogOpen}
        onClose={() => setDriverDialogOpen(false)}
        deviceId={deviceId}
      />

      <RemoveDialog
        open={removing}
        endpoint="devices"
        itemId={deviceId}
        onResult={(removed) => handleRemove(removed)}
      />
    </>
  );
};

export default StatusCard;
