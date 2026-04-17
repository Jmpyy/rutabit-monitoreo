import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import {
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, Typography, Chip, CircularProgress, IconButton
} from '@mui/material';
import dayjs from 'dayjs';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import SpeedIcon from '@mui/icons-material/Speed';
import GpsOffIcon from '@mui/icons-material/GpsOff';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import BatteryAlertIcon from '@mui/icons-material/BatteryAlert';
import RefreshIcon from '@mui/icons-material/Refresh';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import KeyIcon from '@mui/icons-material/Key';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';

import { useEffectAsync } from '../../reactHelper';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import { formatTime } from '../../common/util/formatter';

const useStyles = makeStyles()((theme) => ({
    root: {
        height: '100%',
        width: '100%',
        padding: theme.spacing(3),
        backgroundColor: '#020510',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 5,
        display: 'flex',
        flexDirection: 'column',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing(3),
        borderBottom: '1px solid rgba(0, 229, 255, 0.2)',
        padding: '20px',
        background: 'linear-gradient(90deg, rgba(0, 229, 255, 0.05) 0%, transparent 100%)',
        borderRadius: '12px',
    },
    title: {
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 800,
        color: '#fff',
        fontSize: '2.2rem',
        letterSpacing: '2px',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        textShadow: '0 0 15px rgba(0, 229, 255, 0.4)',
    },
    tableContainer: {
        backgroundColor: 'rgba(5, 17, 48, 0.8)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: '16px',
        flex: 1,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
    },
    scrollableBody: {
        flex: 1,
        overflowY: 'auto',
        // Scrollbar Táctico
        '&::-webkit-scrollbar': { width: '8px' },
        '&::-webkit-scrollbar-track': { background: 'rgba(0,0,0,0.3)' },
        '&::-webkit-scrollbar-thumb': {
            background: 'rgba(0, 229, 255, 0.2)',
            borderRadius: '4px',
            '&:hover': { background: 'rgba(0, 229, 255, 0.5)' }
        },
    },
    tableHead: {
        position: 'sticky',
        top: 0,
        zIndex: 2,
        backgroundColor: 'rgba(5, 17, 48, 0.95)',
        '& th': {
            color: 'rgba(0, 229, 255, 0.9)',
            fontFamily: '"Rajdhani", sans-serif',
            fontWeight: 800,
            textTransform: 'uppercase',
            borderBottom: '2px solid rgba(0, 229, 255, 0.2)',
            fontSize: '0.95rem',
            padding: '16px',
            letterSpacing: '1px'
        }
    },
    tableRow: {
        transition: 'all 0.2s',
        cursor: 'default',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.08)',
            transform: 'translateX(4px)',
        },
        '& td': {
            color: 'rgba(255, 255, 255, 0.9)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
            fontFamily: '"Inter", sans-serif',
            fontSize: '0.9rem',
            padding: '12px 16px',
        },
        '&:last-child td': {
            borderBottom: 'none'
        }
    },
    refreshBtn: {
        color: '#00E5FF',
        border: '1px solid rgba(0, 229, 255, 0.3)',
        borderRadius: '8px',
        padding: '10px',
        transition: 'all 0.3s',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.15)',
            boxShadow: '0 0 15px rgba(0, 229, 255, 0.4)',
            borderColor: '#00E5FF',
            transform: 'rotate(90deg)'
        }
    },
    // Chips de Tipo de Evento - Estilo Cyberpunk
    chip: {
        fontWeight: 700,
        borderRadius: '6px',
        fontFamily: '"Rajdhani", sans-serif',
        letterSpacing: '0.5px',
        justifyContent: 'flex-start',
        paddingLeft: 8,
        height: '28px',
        textTransform: 'uppercase',
        fontSize: '0.75rem',
        '& .MuiChip-icon': {
            color: 'inherit',
            marginLeft: '4px'
        }
    },
    chipAlarm: {
        backgroundColor: 'rgba(255, 68, 68, 0.15)',
        color: '#ff4444',
        border: '1px solid rgba(255, 68, 68, 0.4)',
        boxShadow: '0 0 8px rgba(255, 68, 68, 0.1)'
    },
    chipWarning: {
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        color: '#FFD700',
        border: '1px solid rgba(255, 215, 0, 0.3)'
    },
    chipInfo: {
        backgroundColor: 'rgba(0, 229, 255, 0.1)',
        color: '#00E5FF',
        border: '1px solid rgba(0, 229, 255, 0.3)',
        boxShadow: '0 0 8px rgba(0, 229, 255, 0.1)'
    },
    deviceName: {
        fontWeight: 600,
        fontSize: '1rem',
        color: '#fff',
        letterSpacing: '0.5px'
    },
    timeText: {
        fontFamily: 'monospace',
        color: 'rgba(255,255,255,0.6)',
        fontSize: '0.85rem'
    }
}));

const getEventIcon = (type) => {
    switch (type) {
        case 'deviceOverspeed': return <SpeedIcon fontSize="small" />;
        case 'geofenceEnter': return <LoginIcon fontSize="small" />;
        case 'geofenceExit': return <LogoutIcon fontSize="small" />;
        case 'deviceOffline': return <GpsOffIcon fontSize="small" />;
        case 'alarm': return <BatteryAlertIcon fontSize="small" />;
        case 'ignitionOn': return <KeyIcon fontSize="small" style={{ transform: 'rotate(-45deg)' }} />;
        case 'ignitionOff': return <PowerSettingsNewIcon fontSize="small" />;
        default: return <InfoIcon fontSize="small" />;
    }
};

const getEventColorClass = (type, classes) => {
    if (type === 'alarm' || type === 'deviceOffline' || type === 'deviceOverspeed') return classes.chipAlarm;
    if (type === 'geofenceExit' || type === 'ignitionOff') return classes.chipWarning;
    return classes.chipInfo;
};

const getEventLabel = (type) => {
    const labels = {
        deviceOnline: 'En Línea',
        deviceOffline: 'Desconectado',
        deviceOverspeed: 'Exceso Velocidad',
        geofenceEnter: 'Entrada Zona',
        geofenceExit: 'Salida Zona',
        alarm: 'ALARMA SOS',
        ignitionOn: 'Motor Encendido',
        ignitionOff: 'Motor Apagado'
    };
    return labels[type] || type;
};

const EventsLog = () => {
    const { classes } = useStyles();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);

    const devices = useSelector((state) => state.devices.items);
    const geofences = useSelector((state) => state.geofences.items);
    const liveEvents = useSelector((state) => state.events.items);

    const fetchEvents = async () => {
        setLoading(true);
        try {
            // Calculamos el rango de fechas (Hoy desde las 00:00 hasta ahora)
            const from = dayjs().startOf('day').toISOString();
            const to = dayjs().endOf('day').toISOString();

            const response = await fetchOrThrow(`/api/reports/events?from=${from}&to=${to}`);
            if (response.ok) {
                const data = await response.json();
                // Ordenamos: más recientes arriba
                setEvents(data.reverse());
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Combinar historial con eventos en vivo
    const combinedEvents = React.useMemo(() => {
        // Obtenemos los eventos en vivo del día actual
        const todayLiveEvents = liveEvents.filter((ev) => dayjs(ev.eventTime || new Date()).isSame(dayjs(), 'day'));
        
        // Evitamos duplicados con los de la base de datos
        const dbEventIds = new Set(events.map(e => e.id).filter(Boolean));
        const newLiveEvents = todayLiveEvents.filter(e => !e.id || !dbEventIds.has(e.id));
        
        // Mezclamos y ordenamos del más reciente al más antiguo
        const all = [...newLiveEvents, ...events];
        all.sort((a, b) => dayjs(b.eventTime || new Date()).valueOf() - dayjs(a.eventTime || new Date()).valueOf());
        return all;
    }, [events, liveEvents]);

    useEffectAsync(fetchEvents, []);

    return (
        <div className={classes.root}>
            <div className={classes.header}>
                <div className={classes.title}>
                    <NotificationsActiveIcon style={{ fontSize: 40, color: '#00E5FF' }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" style={{ fontFamily: 'Rajdhani', fontWeight: 800, lineHeight: 1 }}>REGISTRO DE EVENTOS</Typography>
                        <Typography variant="caption" style={{ color: 'rgba(0, 229, 255, 0.7)', letterSpacing: 2, textTransform: 'uppercase' }}>Actividad del día en curso</Typography>
                    </div>
                </div>
                <IconButton onClick={fetchEvents} className={classes.refreshBtn} disabled={loading} title="Actualizar Datos">
                    <RefreshIcon fontSize="large" className={loading ? 'fa-spin' : ''} />
                </IconButton>
            </div>

            <TableContainer component={Paper} className={classes.tableContainer}>
                <div className={classes.scrollableBody}>
                    <Table stickyHeader size="small">
                        <TableHead className={classes.tableHead}>
                            <TableRow>
                                <TableCell width="120">HORA</TableCell>
                                <TableCell width="250">VEHÍCULO</TableCell>
                                <TableCell width="200">TIPO DE EVENTO</TableCell>
                                <TableCell>DETALLES / UBICACIÓN</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading && events.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" style={{ padding: 60 }}>
                                        <CircularProgress size={40} style={{ color: '#00E5FF', marginBottom: 20 }} />
                                        <Typography variant="h6" style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'Rajdhani' }}>
                                            DESCIFRANDO TRANSMISIONES ENCRIPTADAS...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : combinedEvents.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" style={{ padding: 60, opacity: 0.5 }}>
                                        <WarningIcon style={{ fontSize: 50, marginBottom: 15, color: '#FFD700' }} />
                                        <Typography variant="h5" style={{ fontFamily: 'Rajdhani' }}>SIN NOVEDADES RECIENTES</Typography>
                                        <Typography variant="body2">Los sistemas están tranquilos, comandante.</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                combinedEvents.map((event, index) => {
                                    const deviceName = event.deviceId && devices[event.deviceId] ? devices[event.deviceId].name : (event.type === 'test' ? 'Sistema' : 'Dispositivo Desconocido');
                                    const geofenceName = event.geofenceId ? (geofences[event.geofenceId]?.name || `Zona ID: ${event.geofenceId}`) : null;

                                    return (
                                        <TableRow key={event.id || `live-${index}`} className={classes.tableRow}>
                                            <TableCell>
                                                <span className={classes.timeText}>
                                                    {formatTime(event.eventTime || new Date(), 'time')}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={classes.deviceName}>
                                                    {deviceName}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    icon={getEventIcon(event.type)}
                                                    label={getEventLabel(event.type)}
                                                    size="small"
                                                    className={`${classes.chip} ${getEventColorClass(event.type, classes)}`}
                                                />
                                            </TableCell>
                                            <TableCell style={{ color: 'rgba(255,255,255,0.7)' }}>
                                                {/* Detalle inteligente: Si es geocerca muestra el nombre, si es exceso muestra vel, etc */}
                                                {geofenceName ? (
                                                    <span style={{ color: '#00E5FF' }}>📍 {geofenceName}</span>
                                                ) : event.attributes?.speed ? (
                                                    <span style={{ color: '#ff4444' }}>💨 {(event.attributes.speed * 1.852).toFixed(1)} km/h</span>
                                                ) : event.attributes?.batteryLevel ? (
                                                    <span style={{ color: '#FFD700' }}>🔋 {event.attributes.batteryLevel}%</span>
                                                ) : (
                                                    <span style={{ opacity: 0.5 }}>---</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            </TableContainer>
        </div>
    );
};

export default EventsLog;
