import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import {
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, Typography, IconButton, Select, MenuItem, FormControl, InputLabel,
    TextField, Button, CircularProgress, Tooltip, Box
} from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';
import RefreshIcon from '@mui/icons-material/Refresh';
import DownloadIcon from '@mui/icons-material/Download';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import dayjs from 'dayjs';

import { formatDistance, formatSpeed, formatTime, formatDuration } from '../../common/util/formatter';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import CyberDialog from '../../common/ui/CyberDialog';

const useStyles = makeStyles()((theme) => ({
    root: {
        height: '100%',
        width: '100%',
        padding: theme.spacing(3),
        backgroundColor: 'rgba(2, 5, 16, 0.95)', // Slightly transparent for depth
        backgroundImage: `
            linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 5,
        display: 'flex',
        flexDirection: 'column',
        animation: '$slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    },
    '@keyframes slideIn': {
        '0%': { transform: 'translateX(20px)', opacity: 0 },
        '100%': { transform: 'translateX(0)', opacity: 1 }
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing(3),
        padding: '20px 30px',
        background: 'linear-gradient(90deg, rgba(0, 229, 255, 0.1) 0%, rgba(5, 17, 48, 0.8) 100%)',
        borderRadius: '4px', // More angular for cyber look
        borderLeft: '4px solid #00E5FF',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(10px)',
    },
    title: {
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 700,
        color: '#fff',
        fontSize: '1.8rem',
        letterSpacing: '3px',
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        textTransform: 'uppercase',
        textShadow: '0 0 10px rgba(0, 229, 255, 0.5)',
        '& svg': {
            filter: 'drop-shadow(0 0 5px #00E5FF)',
        }
    },
    closeButton: {
        color: 'rgba(255, 255, 255, 0.7)',
        transition: 'all 0.3s ease',
        '&:hover': {
            color: '#ff4444',
            backgroundColor: 'rgba(255, 68, 68, 0.1)',
            transform: 'rotate(90deg)'
        }
    },
    filtersContainer: {
        display: 'flex',
        gap: '15px',
        marginBottom: '20px',
        backgroundColor: 'rgba(5, 17, 48, 0.6)',
        padding: '20px',
        borderRadius: '8px',
        border: '1px solid rgba(0, 229, 255, 0.15)',
        alignItems: 'center',
        flexWrap: 'wrap',
        boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.5)',
    },
    input: {
        '& .MuiInputBase-root': {
            color: '#fff',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            minWidth: '180px',
            fontFamily: '"Rajdhani", sans-serif',
            fontSize: '1rem',
        },
        '& .MuiInputLabel-root': {
            color: 'rgba(0, 229, 255, 0.7)',
            fontFamily: '"Rajdhani", sans-serif',
        },
        '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(0, 229, 255, 0.3)',
            borderWidth: '1px',
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#00E5FF',
            boxShadow: '0 0 8px rgba(0, 229, 255, 0.3)'
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#00E5FF !important',
        },
        '& .MuiSelect-icon': { color: '#00E5FF' },
        '& .MuiSvgIcon-root': { color: '#00E5FF' },
        '& input::-webkit-calendar-picker-indicator': {
            filter: 'invert(1) sepia(100%) saturate(10000%) hue-rotate(150deg)', // Cyan color
            cursor: 'pointer'
        }
    },
    actionBtn: {
        backgroundColor: 'rgba(0, 229, 255, 0.1)',
        color: '#00E5FF',
        fontWeight: 'bold',
        fontFamily: '"Rajdhani", sans-serif',
        fontSize: '1rem',
        letterSpacing: '1px',
        padding: '8px 25px',
        border: '1px solid rgba(0, 229, 255, 0.5)',
        transition: 'all 0.3s ease',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.2)',
            boxShadow: '0 0 15px rgba(0, 229, 255, 0.4)',
            borderColor: '#00E5FF'
        },
        '&.Mui-disabled': {
            backgroundColor: 'rgba(255,255,255,0.05)',
            color: 'rgba(255,255,255,0.3)',
            borderColor: 'transparent'
        }
    },
    exportBtn: {
        marginLeft: 'auto',
        borderColor: '#FFD700', // Gold for export/value
        color: '#FFD700',
        '&:hover': {
            backgroundColor: 'rgba(255, 215, 0, 0.1)',
            boxShadow: '0 0 15px rgba(255, 215, 0, 0.3)',
            borderColor: '#FFD700'
        }
    },
    tableContainer: {
        backgroundColor: 'rgba(5, 17, 48, 0.4)', // More transparent
        backdropFilter: 'blur(5px)',
        border: '1px solid rgba(0, 229, 255, 0.1)',
        borderRadius: '8px',
        flex: 1,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    },
    scrollableBody: {
        flex: 1,
        overflowY: 'auto',
        '&::-webkit-scrollbar': { width: '8px', height: '8px' },
        '&::-webkit-scrollbar-track': { background: 'rgba(0,0,0,0.3)' },
        '&::-webkit-scrollbar-thumb': { background: 'rgba(0, 229, 255, 0.3)', borderRadius: '0' }, // Square thumb
        '&::-webkit-scrollbar-thumb:hover': { background: 'rgba(0, 229, 255, 0.6)' },
    },
    tableHead: {
        position: 'sticky',
        top: 0,
        zIndex: 2,
        backgroundColor: 'rgba(2, 5, 20, 0.95)',
        boxShadow: '0 2px 10px rgba(0,0,0,0.5)',
        '& th': {
            color: '#00E5FF',
            fontFamily: '"Rajdhani", sans-serif',
            fontWeight: 700,
            textTransform: 'uppercase',
            borderBottom: '2px solid rgba(0, 229, 255, 0.3)',
            fontSize: '0.9rem',
            letterSpacing: '1.5px',
            backgroundColor: 'transparent' // Important for sticky
        }
    },
    tableRow: {
        transition: 'background-color 0.2s',
        '&:hover': { backgroundColor: 'rgba(0, 229, 255, 0.08) !important' },
        '& td': {
            color: 'rgba(255, 255, 255, 0.9)',
            borderBottom: '1px solid rgba(0, 229, 255, 0.05)',
            fontFamily: '"Inter", sans-serif',
            fontSize: '0.9rem',
            padding: '12px 16px',
        },
        '&:nth-of-type(even)': {
            backgroundColor: 'rgba(255, 255, 255, 0.01)'
        }
    },
    statBox: {
        display: 'flex',
        gap: '30px',
        marginLeft: 'auto',
        alignItems: 'center',
        paddingRight: '20px'
    },
    statItem: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        '& span:first-of-type': {
            fontSize: '0.7rem',
            color: 'rgba(255,255,255,0.5)',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            fontFamily: '"Inter", sans-serif'
        },
        '& span:last-of-type': {
            fontSize: '1.4rem',
            color: '#00E5FF',
            fontFamily: '"Rajdhani", sans-serif',
            fontWeight: 'bold',
            lineHeight: 1,
            textShadow: '0 0 8px rgba(0, 229, 255, 0.4)'
        }
    },
    emptyState: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        color: 'rgba(255, 255, 255, 0.3)',
        '& svg': { fontSize: '4rem', marginBottom: '15px', opacity: 0.5 }
    }
}));

const TacticalReports = ({ onClose }) => {
    const { classes } = useStyles();
    const t = useTranslation();
    const devices = useSelector((state) => Object.values(state.devices.items));

    // Estados del formulario
    const [reportType, setReportType] = useState('trips');
    const [selectedDeviceId, setSelectedDeviceId] = useState('');
    const [from, setFrom] = useState(dayjs().startOf('day').format('YYYY-MM-DDTHH:mm'));
    const [to, setTo] = useState(dayjs().format('YYYY-MM-DDTHH:mm'));

    // Estados de datos
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dialog, setDialog] = useState({ open: false, title: '', message: '', type: 'info' });

    // ESTADÍSTICAS RÁPIDAS
    const stats = {
        totalDist: data.reduce((acc, curr) => acc + (curr.distance || 0), 0),
        // summary uses engineHours (ms), trips use duration (ms)
        totalDuration: data.reduce((acc, curr) => acc + (curr.duration || curr.engineHours || 0), 0),
        count: data.length
    };

    const handleExecute = async () => {
        if (!selectedDeviceId && reportType !== 'summary') { // Summary might allow all
            // Keep simple for now: Require device except maybe for summary? 
            // Logic: If summary and no device, implies Group or All. Let's force device for safety first.
        }

        if (!selectedDeviceId) {
            setDialog({ open: true, title: 'TARGET MISSING', message: 'Seleccione un vehículo para iniciar el análisis.', type: 'error' });
            return;
        }

        setLoading(true);
        setData([]);

        try {
            const fromIso = dayjs(from).toISOString();
            const toIso = dayjs(to).toISOString();
            const endpoint = `/api/reports/${reportType}`;

            const response = await fetchOrThrow(
                `${endpoint}?deviceId=${selectedDeviceId}&from=${fromIso}&to=${toIso}`,
                { headers: { 'Accept': 'application/json' } }
            );

            if (response.ok) {
                const result = await response.json();
                setData(result);
                if (result.length === 0) {
                    setDialog({ open: true, title: 'NO DATA', message: 'No se encontraron registros en el sector temporal designado.', type: 'info' });
                }
            } else {
                throw new Error('Server Error');
            }
        } catch (error) {
            console.error(error);
            setDialog({ open: true, title: 'SYSTEM ERROR', message: 'Fallo crítico al recuperar el reporte táctico.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        // Placeholder for export
        setDialog({ open: true, title: 'EXPORTING...', message: 'Generando paquete de datos encriptado.', type: 'success' });
    };

    // RENDERIZADO DE COLUMNAS SEGÚN TIPO
    const renderColumns = () => {
        switch (reportType) {
            case 'trips':
                return (
                    <>
                        <TableCell>Inicio</TableCell>
                        <TableCell>Fin</TableCell>
                        <TableCell>Duración</TableCell>
                        <TableCell>Distancia</TableCell>
                        <TableCell>Vel. Max</TableCell>
                        <TableCell>Ubicación (Origen / Destino)</TableCell>
                    </>
                );
            case 'stops':
                return (
                    <>
                        <TableCell>Hora Inicio</TableCell>
                        <TableCell>Duración</TableCell>
                        <TableCell>Motor</TableCell>
                        <TableCell>Ubicación</TableCell>
                        <TableCell>Consumo</TableCell>
                    </>
                );
            case 'summary':
                return (
                    <>
                        <TableCell>Vehículo</TableCell>
                        <TableCell>Distancia Total</TableCell>
                        <TableCell>Horas Motor</TableCell>
                        <TableCell>Velocidad Max</TableCell>
                        <TableCell>Consumo Prom.</TableCell>
                    </>
                );
            default: return null;
        }
    };

    const renderRows = (item, index) => {
        switch (reportType) {
            case 'trips':
                return (
                    <TableRow key={index} className={classes.tableRow}>
                        <TableCell style={{ color: '#00E5FF', fontFamily: 'Rajdhani', fontWeight: 600 }}>{formatTime(item.startTime, 'time')}</TableCell>
                        <TableCell style={{ color: '#00E5FF', fontFamily: 'Rajdhani', fontWeight: 600 }}>{formatTime(item.endTime, 'time')}</TableCell>
                        <TableCell>{formatDuration(item.duration, t)}</TableCell>
                        <TableCell style={{ color: '#fff', fontWeight: 600 }}>{formatDistance(item.distance, 'km', t)}</TableCell>
                        <TableCell>{formatSpeed(item.maxSpeed, 'kmh', t)}</TableCell>
                        <TableCell style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                <span style={{ color: '#00E5FF', fontSize: '10px' }}>▶</span> {item.startAddress}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                                <span style={{ color: '#FF4444', fontSize: '10px' }}>■</span> {item.endAddress}
                            </div>
                        </TableCell>
                    </TableRow>
                );
            case 'stops':
                return (
                    <TableRow key={index} className={classes.tableRow}>
                        <TableCell style={{ color: '#FFD700', fontFamily: 'Rajdhani', fontWeight: 600 }}>{formatTime(item.startTime, 'time')}</TableCell>
                        <TableCell>{formatDuration(item.duration, t)}</TableCell>
                        <TableCell>{item.engineHours ? formatDuration(item.engineHours, t) : '-'}</TableCell>
                        <TableCell style={{ maxWidth: '300px' }}>{item.address}</TableCell>
                        <TableCell style={{ color: '#ff4444' }}>{item.spentFuel ? `${item.spentFuel.toFixed(1)} L` : '-'}</TableCell>
                    </TableRow>
                );
            case 'summary':
                return (
                    <TableRow key={index} className={classes.tableRow}>
                        <TableCell style={{ fontWeight: 'bold', color: '#fff' }}>{item.deviceName}</TableCell>
                        <TableCell style={{ color: '#00E5FF', fontSize: '1.1rem', fontFamily: 'Rajdhani' }}>{formatDistance(item.distance, 'km', t)}</TableCell>
                        <TableCell>{formatDuration(item.engineHours, t)}</TableCell>
                        <TableCell>{formatSpeed(item.maxSpeed, 'kmh', t)}</TableCell>
                        <TableCell>{item.spentFuel ? `${item.spentFuel.toFixed(1)} L` : 'N/A'}</TableCell>
                    </TableRow>
                );
            default: return null;
        }
    };

    return (
        <div className={classes.root}>
            {/* HEADER */}
            <div className={classes.header}>
                <div className={classes.title}>
                    <AssessmentIcon style={{ fontSize: 32 }} />
                    INTELIGENCIA TÁCTICA // REPORTES
                </div>

                {data.length > 0 && (
                    <div className={classes.statBox}>
                        <div className={classes.statItem}>
                            <span>Registros</span>
                            <span>{stats.count}</span>
                        </div>
                        {reportType === 'trips' && (
                            <>
                                <div className={classes.statItem}>
                                    <span>Distancia Total</span>
                                    <span>{formatDistance(stats.totalDist, 'km', t)}</span>
                                </div>
                                <div className={classes.statItem}>
                                    <span>Tiempo Total</span>
                                    <span>{formatDuration(stats.totalDuration, t)}</span>
                                </div>
                            </>
                        )}
                    </div>
                )}

                <Tooltip title="Cerrar Reportes">
                    <IconButton onClick={onClose} className={classes.closeButton}>
                        <CloseIcon />
                    </IconButton>
                </Tooltip>
            </div>

            {/* FILTROS */}
            <div className={classes.filtersContainer}>
                <FormControl variant="outlined" size="small" className={classes.input}>
                    <InputLabel>Misión (Reporte)</InputLabel>
                    <Select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                        label="Misión (Reporte)"
                    >
                        <MenuItem value="trips">LOGÍSTICA DE VIAJES</MenuItem>
                        <MenuItem value="stops">ANÁLISIS DE PARADAS</MenuItem>
                        <MenuItem value="summary">RESUMEN DE FLOTA</MenuItem>
                    </Select>
                </FormControl>

                <FormControl variant="outlined" size="small" className={classes.input} style={{ minWidth: 220 }}>
                    <InputLabel>Objetivo (Vehículo)</InputLabel>
                    <Select
                        value={selectedDeviceId}
                        onChange={(e) => setSelectedDeviceId(e.target.value)}
                        label="Objetivo (Vehículo)"
                    >
                        {devices.map(d => (
                            <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <TextField
                    label="Inicio Operación"
                    type="datetime-local"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className={classes.input}
                    size="small"
                    InputLabelProps={{ shrink: true }}
                />
                <TextField
                    label="Fin Operación"
                    type="datetime-local"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className={classes.input}
                    size="small"
                    InputLabelProps={{ shrink: true }}
                />

                <Button
                    variant="outlined"
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
                    onClick={handleExecute}
                    className={classes.actionBtn}
                    disabled={loading}
                >
                    INICIAR ANÁLISIS
                </Button>

                {data.length > 0 && (
                    <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={handleExport}
                        className={`${classes.actionBtn} ${classes.exportBtn}`}
                    >
                        EXTRAER DATOS
                    </Button>
                )}
            </div>

            {/* TABLA DE RESULTADOS */}
            <TableContainer component={Paper} className={classes.tableContainer}>
                <div className={classes.scrollableBody}>
                    <Table stickyHeader size="small">
                        <TableHead className={classes.tableHead}>
                            <TableRow>
                                {renderColumns()}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" style={{ padding: 100, border: 'none' }}>
                                        <CircularProgress size={60} style={{ color: '#00E5FF' }} thickness={2} />
                                        <Typography style={{ marginTop: 20, fontFamily: 'Rajdhani', letterSpacing: 2, color: '#00E5FF' }}>
                                            PROCESANDO DATOS DE TELEMETRÍA...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" style={{ padding: 80, border: 'none' }}>
                                        <div className={classes.emptyState}>
                                            <AssessmentIcon />
                                            <Typography variant="h5" style={{ fontFamily: 'Rajdhani', fontWeight: 'bold' }}>
                                                SISTEMA EN ESPERA
                                            </Typography>
                                            <Typography variant="body2" style={{ fontFamily: 'Inter', marginTop: 5 }}>
                                                Configure los parámetros de misión y ejecute el análisis.
                                            </Typography>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data.map((item, index) => renderRows(item, index))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </TableContainer>

            <CyberDialog
                open={dialog.open}
                title={dialog.title}
                message={dialog.message}
                type={dialog.type}
                onClose={() => setDialog({ ...dialog, open: false })}
            />
        </div>
    );
};

export default TacticalReports;
