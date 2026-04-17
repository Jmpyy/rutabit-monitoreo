import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, shallowEqual } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import { Card, CardContent, Typography, Box } from '@mui/material';
import SpeedIcon from '@mui/icons-material/Speed';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { formatSpeed, formatTime, getStatusColor } from '../../common/util/formatter';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import DriverValue from '../../common/ui/DriverValue';

const useStyles = makeStyles()((theme) => ({
    root: {
        height: '100%',
        width: '100%',
        padding: theme.spacing(3),
        overflowY: 'auto',
        backgroundColor: '#020510',
        zIndex: 5,
        position: 'absolute',
        top: 0,
        left: 0,
        // Custom Scrollbar
        '&::-webkit-scrollbar': { width: '8px' },
        '&::-webkit-scrollbar-track': { background: 'rgba(0,0,0,0.3)' },
        '&::-webkit-scrollbar-thumb': {
            background: 'rgba(0, 229, 255, 0.2)',
            borderRadius: '4px',
            '&:hover': { background: 'rgba(0, 229, 255, 0.4)' }
        },
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing(4),
        flexWrap: 'wrap',
        gap: '20px',
        paddingBottom: '20px',
        borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
        background: 'linear-gradient(90deg, rgba(0, 229, 255, 0.05) 0%, transparent 100%)',
        padding: '20px',
        borderRadius: '12px',
    },
    title: {
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 800,
        color: '#fff',
        fontSize: '2.2rem',
        textShadow: '0 0 15px rgba(0, 229, 255, 0.4)',
        letterSpacing: '2px',
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
    },
    statsContainer: {
        display: 'flex',
        gap: '20px',
        flexWrap: 'wrap',
    },
    statCard: {
        backgroundColor: 'rgba(5, 17, 48, 0.6)',
        border: '1px solid rgba(0, 229, 255, 0.15)',
        borderRadius: '12px',
        padding: '10px 20px',
        display: 'flex',
        gap: '15px',
        alignItems: 'center',
        minWidth: '140px',
        backdropFilter: 'blur(5px)',
        transition: 'all 0.3s',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.05)',
            borderColor: '#00E5FF',
            transform: 'translateY(-2px)',
            boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
        }
    },
    gridContainer: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '24px',
        paddingBottom: '40px'
    },
    card: {
        backgroundColor: 'rgba(10, 25, 60, 0.8)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: '16px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': {
            transform: 'translateY(-6px) scale(1.01)',
            boxShadow: '0 15px 30px rgba(0, 0, 0, 0.5)',
            borderColor: 'rgba(0, 229, 255, 0.5)',
            '& $glow': { opacity: 0.2 }
        }
    },
    glow: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(circle at 50% 0%, rgba(0, 229, 255, 0.4), transparent 70%)',
        opacity: 0,
        transition: 'opacity 0.5s',
        pointerEvents: 'none',
    },
    cardHeader: {
        padding: '16px 20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(0, 0, 0, 0.2)',
    },
    statusIndicator: {
        width: 10,
        height: 10,
        borderRadius: '50%',
        boxShadow: '0 0 10px currentColor',
        marginRight: 8,
    },
    cardTitle: {
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 700,
        color: '#fff',
        fontSize: '1.3rem',
        letterSpacing: '0.5px',
    },
    cardContent: {
        padding: '20px',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
    },
    dataRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: '0.95rem',
        padding: '4px 0',
    },
    dataLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: '0.8rem',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        fontWeight: 600,
    },
    dataValue: {
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 600,
        fontSize: '1.1rem',
        textAlign: 'right',
    },
    icon: {
        fontSize: '18px',
        color: '#00E5FF',
    },
    // Status badges
    statusBadge: {
        padding: '4px 8px',
        borderRadius: '4px',
        fontSize: '0.7rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '1px',
        background: 'rgba(0,0,0,0.3)',
        border: '1px solid',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
    },
    // Colores dinámicos
    online: { color: '#00E5FF', borderColor: 'rgba(0, 229, 255, 0.3)' },
    offline: { color: '#ff4444', borderColor: 'rgba(255, 68, 68, 0.3)' },
    unknown: { color: '#FFD700', borderColor: 'rgba(255, 215, 0, 0.3)' },
}));

const DeviceStatusGrid = () => {
    const { classes } = useStyles();
    const t = useTranslation();

    const devices = useSelector((state) => Object.values(state.devices.items), shallowEqual);
    const positions = useSelector((state) => state.session.positions, shallowEqual);

    const [, setNow] = useState(Date.now());

    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 60000);
        return () => clearInterval(interval);
    }, []);

    const stats = useMemo(() => {
        return {
            total: devices.length,
            online: devices.filter(d => d.status === 'online').length,
            offline: devices.filter(d => d.status === 'offline' || d.status === 'unknown').length
        };
    }, [devices]);

    return (
        <div className={classes.root}>
            {/* CABECERA MEJORADA */}
            <div className={classes.header}>
                <div className={classes.title}>
                    <DirectionsCarIcon style={{ fontSize: 40, color: '#00E5FF' }} />
                    ESTADO DE FLOTA
                </div>

                <div className={classes.statsContainer}>
                    <div className={classes.statCard}>
                        <SignalCellularAltIcon style={{ color: '#00E5FF', fontSize: 28 }} />
                        <div>
                            <Typography variant="caption" style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: 1 }}>EN LÍNEA</Typography>
                            <Typography variant="h4" style={{ color: '#fff', fontWeight: 700, lineHeight: 1, fontFamily: 'Rajdhani' }}>{stats.online}</Typography>
                        </div>
                    </div>
                    <div className={classes.statCard}>
                        <SignalCellularAltIcon style={{ color: '#ff4444', fontSize: 28 }} />
                        <div>
                            <Typography variant="caption" style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: 1 }}>OFFLINE</Typography>
                            <Typography variant="h4" style={{ color: '#fff', fontWeight: 700, lineHeight: 1, fontFamily: 'Rajdhani' }}>{stats.offline}</Typography>
                        </div>
                    </div>
                    <div className={classes.statCard} style={{ borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                        <DirectionsCarIcon style={{ color: '#fff', fontSize: 28 }} />
                        <div>
                            <Typography variant="caption" style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: 1 }}>TOTAL</Typography>
                            <Typography variant="h4" style={{ color: '#fff', fontWeight: 700, lineHeight: 1, fontFamily: 'Rajdhani' }}>{stats.total}</Typography>
                        </div>
                    </div>
                </div>
            </div>

            {/* CSS GRID LAYOUT - NO MUI GRID */}
            <div className={classes.gridContainer}>
                {devices.map((device) => {
                    const position = positions[device.id];
                    const statusColorKey = getStatusColor(device.status);
                    const statusColor = statusColorKey === 'online' ? '#00E5FF' : statusColorKey === 'offline' ? '#ff4444' : '#FFD700';
                    const speed = position ? formatSpeed(position.speed, 'kmh', t) : '0 km/h';
                    const lastUpdate = device.lastUpdate ? formatTime(device.lastUpdate, 'time') : '---';
                    const driverId = position?.attributes?.driverUniqueId || device.attributes?.driverUniqueId;

                    return (
                        <Card key={device.id} className={classes.card}>
                            <div className={classes.glow} />

                            <div className={classes.cardHeader}>
                                <div style={{ display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
                                    <div className={classes.statusIndicator} style={{ backgroundColor: statusColor, color: statusColor }} />
                                    <Typography className={classes.cardTitle} noWrap>
                                        {device.name}
                                    </Typography>
                                </div>
                                <div className={`${classes.statusBadge} ${classes[statusColorKey]}`}>
                                    {device.status?.toUpperCase() || 'UNK'}
                                </div>
                            </div>

                            <div className={classes.cardContent}>
                                <div className={classes.dataRow}>
                                    <span className={classes.dataLabel}>
                                        <SpeedIcon className={classes.icon} /> VELOCIDAD
                                    </span>
                                    <span className={classes.dataValue} style={{ color: position?.speed > 0 ? '#00E5FF' : '#fff' }}>
                                        {speed}
                                    </span>
                                </div>

                                <div className={classes.dataRow}>
                                    <span className={classes.dataLabel}>
                                        <PersonIcon className={classes.icon} /> CONDUCTOR
                                    </span>
                                    <span className={classes.dataValue} style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {driverId ? <DriverValue driverUniqueId={driverId} /> : <span style={{ color: 'rgba(255,255,255,0.3)' }}>---</span>}
                                    </span>
                                </div>

                                <div className={classes.dataRow}>
                                    <span className={classes.dataLabel}>
                                        <AccessTimeIcon className={classes.icon} /> VISTO
                                    </span>
                                    <span className={classes.dataValue} style={{ fontSize: '0.9rem' }}>
                                        {lastUpdate}
                                    </span>
                                </div>

                                {position?.attributes?.batteryLevel && (
                                    <div className={classes.dataRow}>
                                        <span className={classes.dataLabel}>
                                            <BatteryFullIcon className={classes.icon} /> BATERÍA
                                        </span>
                                        <span className={classes.dataValue}>
                                            {position.attributes.batteryLevel}%
                                        </span>
                                    </div>
                                )}

                                <div style={{ marginTop: 'auto', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div className={classes.dataRow}>
                                        <span className={classes.dataLabel} style={{ fontSize: '0.7rem' }}>
                                            <LocationOnIcon className={classes.icon} style={{ fontSize: 14 }} /> GPS
                                        </span>
                                        <span className={classes.dataValue} style={{ fontSize: '0.8rem', fontFamily: 'monospace', opacity: 0.6 }}>
                                            {position ? `${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)}` : 'Sin Señal'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

export default DeviceStatusGrid;
