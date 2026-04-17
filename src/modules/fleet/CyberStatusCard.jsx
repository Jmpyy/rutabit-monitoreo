import React, { useState, useEffect } from 'react'; // <--- AGREGAMOS useEffect
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Rnd } from 'react-rnd';
import {
    Paper, Typography, IconButton, Tooltip, Collapse, useMediaQuery, Menu, MenuItem
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { makeStyles } from 'tss-react/mui';

// Iconos
import CloseIcon from '@mui/icons-material/Close';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import SpeedIcon from '@mui/icons-material/Speed';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import PersonIcon from '@mui/icons-material/Person';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import RouteIcon from '@mui/icons-material/Route';

import { useTranslation } from '../../common/ui/LocalizationProvider';
import { formatTime, getStatusColor, formatStatus } from '../../common/util/formatter';
import { mapIconKey, mapIcons } from '../tracking/map/core/preloadImages';
import PositionValue from '../../common/ui/PositionValue';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import { useCatchCallback } from '../../reactHelper';

// IMPORTANTE: Importamos las acciones para poder pedir los datos si faltan
import { devicesActions, driversActions } from '../../app/store'; // <--- AGREGAMOS driversActions

const useStyles = makeStyles()((theme) => ({
    root: {
        pointerEvents: 'none',
        position: 'fixed',
        zIndex: 1300,
        top: 0, left: 0, width: '100%', height: '100%',
    },
    card: {
        pointerEvents: 'auto',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'rgba(5, 17, 48, 0.95) !important',
        backdropFilter: 'blur(10px)',
        border: '1px solid #00E5FF',
        borderRadius: '12px !important',
        boxShadow: '0 0 30px rgba(0, 0, 0, 0.8)',
        color: '#fff !important',
        overflow: 'hidden',
        minWidth: '600px',
        [theme.breakpoints.down('md')]: {
            minWidth: '95vw',
        }
    },
    mainRow: {
        display: 'flex',
        alignItems: 'center',
        padding: '10px 15px',
        background: 'linear-gradient(90deg, rgba(0, 229, 255, 0.1) 0%, transparent 100%)',
        gap: '15px',
    },
    identitySection: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        paddingRight: '15px',
        borderRight: '1px solid rgba(0, 229, 255, 0.2)',
        minWidth: '180px',
    },
    iconBox: {
        width: 40, height: 40,
        borderRadius: '50%',
        background: 'rgba(0,0,0,0.3)',
        border: '1px solid rgba(0,229,255,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
    },
    iconImg: { width: 24, height: 24 },
    deviceName: {
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 'bold',
        fontSize: '1.1rem',
        color: '#fff',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: '120px',
    },
    statusText: {
        fontSize: '0.65rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '1px',
    },
    statsRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '25px',
        flex: 1,
        justifyContent: 'space-around',
    },
    statItem: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    },
    statLabel: {
        fontSize: '0.6rem',
        color: '#00E5FF',
        fontWeight: 600,
        letterSpacing: '0.5px',
        display: 'flex', alignItems: 'center', gap: '4px',
        textTransform: 'uppercase',
    },
    statValue: {
        fontFamily: '"Rajdhani", sans-serif',
        fontSize: '1.1rem',
        fontWeight: 600,
        color: '#fff',
        whiteSpace: 'nowrap',
    },
    actions: {
        display: 'flex',
        gap: '5px',
        paddingLeft: '15px',
        borderLeft: '1px solid rgba(255,255,255,0.1)',
    },
    actionBtn: {
        color: 'rgba(0, 229, 255, 0.8)',
        border: '1px solid rgba(0, 229, 255, 0.2)',
        padding: '5px',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.1)',
            borderColor: '#00E5FF',
            color: '#fff',
        }
    },
    expandPanel: {
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        borderTop: '1px solid rgba(0, 229, 255, 0.15)',
        padding: '15px',
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '12px',
        [theme.breakpoints.down('sm')]: {
            gridTemplateColumns: 'repeat(2, 1fr)',
        }
    },
    detailBox: {
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '8px',
        padding: '8px 12px',
        display: 'flex',
        flexDirection: 'column',
    },
    detailLabel: {
        fontSize: '0.65rem',
        color: 'rgba(255, 255, 255, 0.5)',
        marginBottom: '2px',
        display: 'flex', alignItems: 'center', gap: '5px'
    },
    detailValue: {
        fontSize: '0.9rem',
        color: '#fff',
        fontWeight: 500,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    }
}));

const CyberStatusCard = ({ deviceId, onClose }) => {
    const { classes } = useStyles();
    const theme = useTheme();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const t = useTranslation();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [expanded, setExpanded] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);

    const device = useSelector((state) => state.devices.items[deviceId]);
    const position = useSelector((state) => state.session.positions[deviceId]);
    const user = useSelector((state) => state.session.user);
    const shareDisabled = useSelector((state) => state.session.server.attributes.disableShare);

    // Obtenemos los conductores
    const drivers = useSelector((state) => state.drivers.items);

    // --- BLINDAJE DE PRODUCCIÓN ---
    // Si la lista de conductores está vacía, intentamos cargarla silenciosamente
    useEffect(() => {
        if (Object.keys(drivers).length === 0) {
            fetchOrThrow('/api/drivers')
                .then(response => response.json())
                .then(data => dispatch(driversActions.refresh(data)))
                .catch(() => { }); // Si falla (ej: sin permisos), no pasa nada
        }
    }, [dispatch]); // Solo se ejecuta una vez al montar

    if (!device || !position) return null;

    const speedKmh = (position.speed * 1.852).toFixed(0);
    const statusColor = getStatusColor(device.status || 'unknown');
    const statusHex = statusColor === 'success' ? '#00E5FF' : (statusColor === 'error' ? '#ff4444' : '#aaaaaa');
    const statusLabel = formatStatus(device.status, t);

    // Lógica Manual Mejorada
    const driverId = position.attributes?.driverUniqueId || device.attributes?.driverUniqueId;
    let driverName = 'No Identificado';

    if (driverId) {
        // Intentamos buscar por ID (number) o UniqueID (string)
        const foundDriver = Object.values(drivers).find(d => d.uniqueId === driverId || d.id === driverId);
        driverName = foundDriver ? foundDriver.name : driverId;
    }

    const handleGeofence = useCatchCallback(async () => {
        const newItem = { name: t('sharedGeofence'), area: `CIRCLE (${position.latitude} ${position.longitude}, 50)` };
        const response = await fetchOrThrow('/api/geofences', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newItem) });
        const item = await response.json();
        await fetchOrThrow('/api/permissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ deviceId: position.deviceId, geofenceId: item.id }) });
        navigate(`/settings/geofence/${item.id}`);
    }, [navigate, position]);

    return (
        <div className={classes.root}>
            <Rnd
                default={{
                    x: isMobile ? 0 : window.innerWidth / 2 - 300,
                    y: isMobile ? window.innerHeight - 250 : window.innerHeight - 180,
                    width: 'auto',
                    height: 'auto',
                }}
                enableResizing={false}
                bounds="window"
                dragHandleClassName="draggable-bar"
            >
                <Paper className={classes.card} elevation={6}>

                    <div className={`${classes.mainRow} draggable-bar`} style={{ cursor: 'move' }}>
                        <div className={classes.identitySection}>
                            <div className={classes.iconBox}>
                                <img src={mapIcons[mapIconKey(device.category)]} alt="" className={classes.iconImg} onError={(e) => e.target.style.display = 'none'} />
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <Typography className={classes.deviceName} title={device.name}>{device.name}</Typography>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                    <SignalCellularAltIcon style={{ fontSize: '0.8rem', color: statusHex }} />
                                    <span className={classes.statusText} style={{ color: statusHex }}>
                                        {(statusLabel || 'UNK').toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className={classes.statsRow}>
                            <div className={classes.statItem}>
                                <span className={classes.statLabel}><SpeedIcon fontSize="inherit" /> VELOCIDAD</span>
                                <span className={classes.statValue}>{speedKmh} <small style={{ fontSize: '0.6em' }}>km/h</small></span>
                            </div>

                            <div className={classes.statItem}>
                                <span className={classes.statLabel}><VpnKeyIcon fontSize="inherit" /> IGNICIÓN</span>
                                <span className={classes.statValue} style={{ color: position.attributes?.ignition ? '#00E5FF' : '#aaa' }}>
                                    {position.attributes?.ignition ? 'ON' : 'OFF'}
                                </span>
                            </div>

                            <div className={classes.statItem} style={{ flex: 1, maxWidth: '250px' }}>
                                <span className={classes.statLabel}><LocationOnIcon fontSize="inherit" /> UBICACIÓN</span>
                                <Tooltip title={position.address || "Sin dirección"}>
                                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                                        <PositionValue position={position} property="address" />
                                    </div>
                                </Tooltip>
                            </div>
                        </div>

                        <div className={classes.actions}>
                            <Tooltip title={expanded ? "Ocultar info extra" : "Ver toda la info"}>
                                <IconButton size="small" onClick={() => setExpanded(!expanded)} className={classes.actionBtn}
                                    style={{ backgroundColor: expanded ? 'rgba(0,229,255,0.2)' : 'transparent' }}>
                                    {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                </IconButton>
                            </Tooltip>

                            <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)} className={classes.actionBtn}>
                                <MoreHorizIcon />
                            </IconButton>

                            <IconButton size="small" onClick={onClose} className={classes.actionBtn} style={{ borderColor: 'rgba(255,68,68,0.3)', color: '#ff4444' }}>
                                <CloseIcon />
                            </IconButton>
                        </div>
                    </div>

                    <Collapse in={expanded}>
                        <div className={classes.expandPanel}>
                            <div className={classes.detailBox}>
                                <span className={classes.detailLabel}><DirectionsCarIcon fontSize="inherit" /> GRUPO</span>
                                <span className={classes.detailValue}>{device.groupId ? 'Default' : 'Sin Grupo'}</span>
                            </div>

                            <div className={classes.detailBox}>
                                <span className={classes.detailLabel}><PersonIcon fontSize="inherit" /> CONDUCTOR</span>
                                <span className={classes.detailValue} style={{ color: driverId ? '#fff' : 'rgba(255,255,255,0.5)' }}>
                                    {driverName}
                                </span>
                            </div>

                            <div className={classes.detailBox}>
                                <span className={classes.detailLabel}><RouteIcon fontSize="inherit" /> ODÓMETRO</span>
                                <span className={classes.detailValue}>{(position.attributes?.totalDistance / 1000).toFixed(1)} km</span>
                            </div>

                            <div className={classes.detailBox}>
                                <span className={classes.detailLabel}><BatteryFullIcon fontSize="inherit" /> BATERÍA</span>
                                <span className={classes.detailValue}>{position.attributes?.batteryLevel ? `${position.attributes.batteryLevel}%` : 'N/A'}</span>
                            </div>

                            <div className={classes.detailBox}>
                                <span className={classes.detailLabel}><AccessTimeIcon fontSize="inherit" /> HORA SERVIDOR</span>
                                <span className={classes.detailValue}>{formatTime(position.serverTime, 'seconds')}</span>
                            </div>

                            <div className={classes.detailBox}>
                                <span className={classes.detailLabel}>COORDENADAS</span>
                                <span className={classes.detailValue} style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                                    {position.latitude.toFixed(4)}, {position.longitude.toFixed(4)}
                                </span>
                            </div>
                        </div>
                    </Collapse>

                </Paper>
            </Rnd>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                PaperProps={{
                    style: {
                        backgroundColor: 'rgba(5, 17, 48, 0.95)', border: '1px solid #00E5FF', color: '#fff'
                    }
                }}
            >
                <MenuItem onClick={handleGeofence}>{t('sharedCreateGeofence')}</MenuItem>
                <MenuItem component="a" target="_blank" href={`http://maps.google.com/?q=${position.latitude},${position.longitude}`}>Ver en Google Maps</MenuItem>
                {!shareDisabled && !user.temporary && (
                    <MenuItem onClick={() => navigate(`/settings/device/${deviceId}/share`)}>{t('deviceShare')}</MenuItem>
                )}
            </Menu>
        </div>
    );
};

export default CyberStatusCard;
