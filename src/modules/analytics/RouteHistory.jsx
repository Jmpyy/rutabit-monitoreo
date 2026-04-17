import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import {
    Paper, Typography, IconButton, TextField, Button, Slider, MenuItem, Select, FormControl, InputLabel, Box
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import TimelineIcon from '@mui/icons-material/Timeline';
import SpeedIcon from '@mui/icons-material/Speed';
import RouteIcon from '@mui/icons-material/Route';
import dayjs from 'dayjs';
import * as maplibregl from 'maplibre-gl';

import { map } from '../tracking/map/core/MapView';
// IMPORTANTE: Traemos mapIcons para obtener la URL de la imagen
import preloadImages, { mapIconKey, mapIcons, mapImages } from '../tracking/map/core/preloadImages';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import { formatDistance, formatSpeed, formatTime } from '../../common/util/formatter';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import CyberDialog from '../../common/ui/CyberDialog';

const useStyles = makeStyles()((theme) => ({
    root: {
        position: 'absolute',
        top: theme.spacing(2),
        left: theme.spacing(2),
        width: '380px',
        maxHeight: 'calc(100% - 32px)',
        backgroundColor: 'rgba(5, 17, 48, 0.95) !important',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(0, 229, 255, 0.2)',
        borderRadius: '12px !important',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 10,
        boxShadow: '0 0 30px rgba(0,0,0,0.5)',
        overflow: 'hidden'
    },
    header: {
        padding: '16px',
        borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'linear-gradient(90deg, rgba(0, 229, 255, 0.05) 0%, transparent 100%)',
    },
    title: {
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 800,
        color: '#fff',
        letterSpacing: '1px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
    },
    content: {
        padding: '16px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    input: {
        '& .MuiInputBase-root': { color: '#fff', backgroundColor: 'rgba(0,0,0,0.2)' },
        '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
        '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.2)' },
        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#00E5FF' },
        '& .MuiSelect-icon': { color: '#00E5FF' },
    },
    controls: {
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: '8px',
        padding: '10px',
        border: '1px solid rgba(255,255,255,0.05)',
    },
    statRow: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '5px',
        color: 'rgba(255,255,255,0.7)',
        fontSize: '0.85rem'
    },
    statValue: {
        color: '#00E5FF',
        fontWeight: 'bold',
        fontFamily: '"Rajdhani", sans-serif',
        fontSize: '1rem'
    },
    slider: {
        color: '#00E5FF',
        height: 6,
        '& .MuiSlider-thumb': {
            width: 16,
            height: 16,
            border: '2px solid #fff',
            boxShadow: '0 0 10px #00E5FF',
            '&:hover, &.Mui-focusVisible': {
                boxShadow: '0 0 20px #00E5FF'
            }
        },
        '& .MuiSlider-rail': { opacity: 0.2 }
    }
}));

const RouteHistory = ({ onClose }) => {
    const { classes } = useStyles();
    const t = useTranslation();

    const devices = useSelector((state) => Object.values(state.devices.items));

    const [selectedDeviceId, setSelectedDeviceId] = useState('');
    const [from, setFrom] = useState(dayjs().startOf('day').format('YYYY-MM-DDTHH:mm'));
    const [to, setTo] = useState(dayjs().format('YYYY-MM-DDTHH:mm'));
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    const [dialogConfig, setDialogConfig] = useState({ open: false, title: '', message: '', type: 'info' });
    const animationRef = useRef(null);
    const popupRef = useRef(null);

    // =========================================================================
    // 🛡️ SALVAVIDAS: DETECTAR CAMBIO DE ESTILO Y REDIBUJAR
    // =========================================================================
    const positionsRef = useRef(positions);
    const currentIndexRef = useRef(currentIndex);
    const selectedDeviceIdRef = useRef(selectedDeviceId);

    useEffect(() => {
        positionsRef.current = positions;
        currentIndexRef.current = currentIndex;
        selectedDeviceIdRef.current = selectedDeviceId;
    }, [positions, currentIndex, selectedDeviceId]);

    // =========================================================================
    // 🛡️ SALVAVIDAS: DETECTAR CAMBIO DE ESTILO Y REDIBUJAR
    // =========================================================================
    useEffect(() => {
        if (!map) return;

        // Esta función se ejecuta CADA VEZ que cambias de Google a OSM o viceversa
        const handleStyleLoad = () => {
            const currentPositions = positionsRef.current;
            if (currentPositions.length > 0) {
                // 1. Asegurar que las imágenes estén cargadas de nuevo
                preloadImages();

                // 2. Volver a ejecutar toda la lógica de dibujo
                // drawRouteOnMap usará el currentIndex del cierre inicial (0), lo cual está bien para la línea
                drawRouteOnMap(currentPositions);

                // 3. Restaurar la posición del camión en el slider actual usando el REF
                const currentIdx = currentIndexRef.current;
                const pos = currentPositions[currentIdx];
                const device = devices.find(d => d.id === selectedDeviceIdRef.current);

                // Pequeño timeout para asegurar que el source ya se creó
                setTimeout(() => {
                    if (pos && map.getSource('history-point-source')) {
                        map.getSource('history-point-source').setData({
                            type: 'Feature',
                            geometry: { type: 'Point', coordinates: [pos.longitude, pos.latitude] },
                            properties: {
                                course: pos.course || 0,
                                speed: pos.speed,
                                deviceTime: pos.deviceTime,
                                deviceName: device?.name,
                                address: pos.address
                            }
                        });
                    }
                }, 100);
            }
        };

        // Escuchamos 'style.load' que significa "Nuevo mapa cargado y listo"
        map.on('style.load', handleStyleLoad);

        return () => {
            map.off('style.load', handleStyleLoad);
        };
    }, []); // Dependencias vacías para evitar re-suscripción constante

    // =========================================================================

    // LIMPIEZA AL CERRAR
    useEffect(() => {
        return () => {
            cancelAnimationFrame(animationRef.current);
            if (popupRef.current) popupRef.current.remove();

            if (map) {
                if (map.getLayer('history-point')) map.removeLayer('history-point');
                if (map.getLayer('history-glow')) map.removeLayer('history-glow');
                if (map.getLayer('history-circle-fallback')) map.removeLayer('history-circle-fallback');
                if (map.getLayer('history-line')) map.removeLayer('history-line');

                if (map.getSource('history-point-source')) map.removeSource('history-point-source');
                if (map.getSource('history-source')) map.removeSource('history-source');

                map.off('click', 'history-point', handlePointClick);
                map.off('mouseenter', 'history-point', handlePointHover);
                map.off('mouseleave', 'history-point', handlePointLeave);
            }
        };
    }, []);

    const showDialog = (title, message, type = 'info') => {
        setDialogConfig({ open: true, title, message, type });
    };

    const handleCloseDialog = () => {
        setDialogConfig({ ...dialogConfig, open: false });
    };

    const handleSearch = async () => {
        if (!selectedDeviceId) return;
        setLoading(true);
        setPlaying(false);
        setCurrentIndex(0);
        if (popupRef.current) popupRef.current.remove();

        // Limpieza visual previa (Safety check)
        if (map) {
            try {
                if (map.getSource('history-source')) {
                    map.getSource('history-source').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: [] } });
                }
                if (map.getSource('history-point-source')) {
                    map.getSource('history-point-source').setData({ type: 'Feature', geometry: { type: 'Point', coordinates: [0, 0] }, properties: {} });
                }
            } catch (e) { }
        }

        try {
            const fromIso = dayjs(from).toISOString();
            const toIso = dayjs(to).toISOString();

            const response = await fetchOrThrow(
                `/api/reports/route?deviceId=${selectedDeviceId}&from=${fromIso}&to=${toIso}`,
                { headers: { 'Accept': 'application/json' } }
            );

            if (response.ok) {
                const data = await response.json();
                setPositions(data);

                if (data.length > 0) {
                    drawRouteOnMap(data);
                } else {
                    showDialog("SIN DATOS", "No se encontraron datos en este período.", "info");
                }
            } else {
                throw new Error("Respuesta inválida del servidor");
            }
        } catch (error) {
            console.error(error);
            showDialog("ERROR", "No se pudo cargar la ruta. Intente un rango menor.", "error");
        } finally {
            setLoading(false);
        }
    };

    const handlePointClick = (e) => {
        const feature = e.features[0];
        if (!feature) return;

        setPlaying(false);

        const props = feature.properties;
        const coordinates = feature.geometry.coordinates.slice();

        const content = `
            <div style="color: #333; font-family: sans-serif; min-width: 150px;">
                <div style="background: #00E5FF; color: #000; padding: 5px 10px; font-weight: bold; border-radius: 4px 4px 0 0;">
                    ${props.deviceName || 'Vehículo'}
                </div>
                <div style="padding: 10px; background: #fff; border-radius: 0 0 4px 4px;">
                    <div><b>🕒 Hora:</b> ${formatTime(props.deviceTime, 'time')}</div>
                    <div><b>🚀 Vel:</b> ${formatSpeed(props.speed, 'kmh', t)}</div>
                    ${props.address ? `<div><b>📍 Dir:</b> ${props.address}</div>` : ''}
                </div>
            </div>
        `;

        if (popupRef.current) popupRef.current.remove();

        popupRef.current = new maplibregl.Popup({ closeButton: true, closeOnClick: true, offset: 15 })
            .setLngLat(coordinates)
            .setHTML(content)
            .addTo(map);
    };

    const handlePointHover = () => { map.getCanvas().style.cursor = 'pointer'; };
    const handlePointLeave = () => { map.getCanvas().style.cursor = ''; };

    useEffect(() => {
        preloadImages();
    }, []);

    const ensureIconLoaded = (iconKey, iconUrl, callback) => {
        if (!map) return;
        if (!iconUrl) { callback(); return; }
        if (map.hasImage(iconKey)) { callback(); return; }

        map.loadImage(iconUrl, (error, image) => {
            if (error) {
                if (iconKey !== 'default' && map.hasImage('default')) { callback(); return; }
            } else {
                if (!map.hasImage(iconKey)) map.addImage(iconKey, image);
            }
            callback();
        });
    };

    const drawRouteOnMap = (data) => {
        if (!map) return;

        const device = devices.find(d => d.id === selectedDeviceId);
        const category = device?.category || 'default';
        const key = mapIconKey(category);
        const rasterKey = `${key}-info`;
        const iconUrl = mapIcons[key];

        const targetIndex = currentIndex < data.length ? currentIndex : 0;
        const coordinates = data.map(p => [p.longitude, p.latitude]);
        const pointData = data[targetIndex];

        const initialPoint = {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [pointData.longitude, pointData.latitude] },
            properties: {
                course: pointData.course || 0,
                speed: pointData.speed,
                deviceTime: pointData.deviceTime,
                deviceName: device?.name,
                address: pointData.address
            }
        };

        // 1. DIBUJAR RUTA (LÍNEA)
        // Al cambiar de estilo, getSource devuelve null, así que entra aquí y RECREA la fuente.
        if (!map.getSource('history-source')) {
            map.addSource('history-source', {
                type: 'geojson',
                data: { type: 'Feature', geometry: { type: 'LineString', coordinates } }
            });
            map.addLayer({
                id: 'history-line',
                type: 'line',
                source: 'history-source',
                layout: { 'line-join': 'round', 'line-cap': 'round' },
                paint: {
                    'line-color': '#00E5FF',
                    'line-width': 4,
                    'line-opacity': 0.8
                }
            });
        } else {
            // Si por alguna razón sobrevivió, actualizamos
            try {
                map.getSource('history-source').setData({
                    type: 'Feature', geometry: { type: 'LineString', coordinates }
                });
            } catch (e) { }
        }

        // 2. DIBUJAR PUNTOS
        const proceedWithDrawing = (computedKey) => {
            if (!map) return;

            if (!map.getSource('history-point-source')) {
                map.addSource('history-point-source', {
                    type: 'geojson',
                    data: initialPoint
                });
            } else {
                try {
                    map.getSource('history-point-source').setData(initialPoint);
                } catch (e) { }
            }

            // Glow
            if (!map.getLayer('history-glow')) {
                map.addLayer({
                    id: 'history-glow',
                    type: 'circle',
                    source: 'history-point-source',
                    paint: { 'circle-radius': 15, 'circle-color': '#00E5FF', 'circle-opacity': 0.3, 'circle-blur': 0.5 }
                });
            }

            // Fallback Circle
            if (!map.getLayer('history-circle-fallback')) {
                map.addLayer({
                    id: 'history-circle-fallback',
                    type: 'circle',
                    source: 'history-point-source',
                    paint: { 'circle-radius': 5, 'circle-color': '#ffffff', 'circle-opacity': 0.8 }
                });
            }

            // Icon Symbol
            if (!map.getLayer('history-point')) {
                map.addLayer({
                    id: 'history-point',
                    type: 'symbol',
                    source: 'history-point-source',
                    layout: {
                        'icon-image': computedKey,
                        'icon-rotate': ['get', 'course'],
                        'icon-rotation-alignment': 'map',
                        'icon-allow-overlap': true,
                        'icon-ignore-placement': true,
                        'icon-size': 1.0
                    }
                });
                map.on('click', 'history-point', handlePointClick);
                map.on('mouseenter', 'history-point', handlePointHover);
                map.on('mouseleave', 'history-point', handlePointLeave);
                map.on('click', 'history-circle-fallback', handlePointClick);
            } else {
                map.setLayoutProperty('history-point', 'icon-image', computedKey);
            }
        };

        if (map.hasImage(rasterKey)) {
            proceedWithDrawing(rasterKey);
        } else {
            ensureIconLoaded(key, iconUrl, () => proceedWithDrawing(key));
        }

        // Solo zoom inicial
        if (currentIndex === 0 && !loading) {
            const bounds = coordinates.reduce((bounds, coord) => bounds.extend(coord), new maplibregl.LngLatBounds(coordinates[0], coordinates[0]));
            map.fitBounds(bounds, { padding: 100, maxZoom: 15 });
        }
    };

    // ANIMACIÓN
    useEffect(() => {
        if (playing && positions.length > 0) {
            let lastTime = 0;
            const animate = (timestamp) => {
                if (!lastTime) lastTime = timestamp;
                const elapsed = timestamp - lastTime;

                if (elapsed > 50) {
                    setCurrentIndex(prev => {
                        const next = prev + 1;
                        if (next >= positions.length) {
                            setPlaying(false);
                            return prev;
                        }

                        const pos = positions[next];
                        const device = devices.find(d => d.id === selectedDeviceId);

                        if (map && map.getSource('history-point-source')) {
                            try {
                                map.getSource('history-point-source').setData({
                                    type: 'Feature',
                                    geometry: { type: 'Point', coordinates: [pos.longitude, pos.latitude] },
                                    properties: {
                                        course: pos.course,
                                        speed: pos.speed,
                                        deviceTime: pos.deviceTime,
                                        deviceName: device?.name,
                                        address: pos.address
                                    }
                                });
                            } catch (e) { }
                        }
                        return next;
                    });
                    lastTime = timestamp;
                }

                if (playing) {
                    animationRef.current = requestAnimationFrame(animate);
                }
            };
            animationRef.current = requestAnimationFrame(animate);
        } else {
            cancelAnimationFrame(animationRef.current);
        }
        return () => cancelAnimationFrame(animationRef.current);
    }, [playing, positions, selectedDeviceId, devices]);

    const handleSliderChange = (e, value) => {
        setCurrentIndex(value);
        const pos = positions[value];
        const device = devices.find(d => d.id === selectedDeviceId);

        if (pos && map && map.getSource('history-point-source')) {
            try {
                map.getSource('history-point-source').setData({
                    type: 'Feature',
                    geometry: { type: 'Point', coordinates: [pos.longitude, pos.latitude] },
                    properties: {
                        course: pos.course,
                        speed: pos.speed,
                        deviceTime: pos.deviceTime,
                        deviceName: device?.name,
                        address: pos.address
                    }
                });
            } catch (e) { }
        }
    };

    const calculateStats = () => {
        if (!positions || positions.length === 0) return { dist: 0, maxSpeed: 0 };
        const dist = positions[positions.length - 1].attributes.totalDistance - positions[0].attributes.totalDistance;
        const maxSpeed = Math.max(...positions.map(p => p.speed));
        return { dist, maxSpeed };
    };

    const stats = calculateStats();

    return (
        <Paper className={classes.root} elevation={5}>
            <div className={classes.header}>
                <div className={classes.title}>
                    <TimelineIcon style={{ color: '#00E5FF' }} />
                    <Typography variant="h6" style={{ fontFamily: 'Rajdhani', fontWeight: 'bold' }}>
                        HISTORIAL DE RUTA
                    </Typography>
                </div>
                <IconButton size="small" onClick={onClose} style={{ color: 'rgba(255,255,255,0.5)' }}>
                    <CloseIcon />
                </IconButton>
            </div>

            <div className={classes.content}>
                <FormControl fullWidth variant="outlined" className={classes.input} size="small">
                    <InputLabel>Vehículo</InputLabel>
                    <Select
                        value={selectedDeviceId}
                        onChange={(e) => setSelectedDeviceId(e.target.value)}
                        label="Vehículo"
                    >
                        {devices.map(d => (
                            <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <TextField
                        label="Desde"
                        type="datetime-local"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                        className={classes.input}
                        InputLabelProps={{ shrink: true }}
                        fullWidth
                        size="small"
                    />
                    <TextField
                        label="Hasta"
                        type="datetime-local"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        className={classes.input}
                        InputLabelProps={{ shrink: true }}
                        fullWidth
                        size="small"
                    />
                </div>

                <Button
                    variant="contained"
                    fullWidth
                    onClick={handleSearch}
                    disabled={loading || !selectedDeviceId}
                    startIcon={loading ? <TimelineIcon className="fa-spin" /> : <SearchIcon />}
                    style={{
                        backgroundColor: '#00E5FF', color: '#000', fontWeight: 'bold', fontFamily: 'Rajdhani',
                        boxShadow: '0 0 10px rgba(0, 229, 255, 0.3)'
                    }}
                >
                    {loading ? 'CARGANDO...' : 'BUSCAR RUTA'}
                </Button>

                {positions.length > 0 && (
                    <div className={classes.controls}>
                        <div className={classes.statRow}>
                            <span>Distancia:</span>
                            <span className={classes.statValue}><RouteIcon style={{ fontSize: 14, verticalAlign: 'middle' }} /> {formatDistance(stats.dist, 'km', t)}</span>
                        </div>
                        <div className={classes.statRow}>
                            <span>Velocidad Max:</span>
                            <span className={classes.statValue}><SpeedIcon style={{ fontSize: 14, verticalAlign: 'middle' }} /> {formatSpeed(stats.maxSpeed, 'kmh', t)}</span>
                        </div>

                        <Box sx={{ px: 1, mt: 2 }}>
                            <Slider
                                className={classes.slider}
                                value={currentIndex}
                                min={0}
                                max={positions.length - 1}
                                onChange={handleSliderChange}
                            />
                        </Box>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '10px' }}>
                            <IconButton
                                onClick={() => setPlaying(!playing)}
                                style={{ backgroundColor: 'rgba(0, 229, 255, 0.2)', color: '#00E5FF', border: '1px solid rgba(0, 229, 255, 0.5)' }}
                            >
                                {playing ? <PauseIcon /> : <PlayArrowIcon />}
                            </IconButton>
                        </div>

                        <Typography variant="caption" style={{ display: 'block', textAlign: 'center', marginTop: 5, color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>
                            {positions[currentIndex] ? dayjs(positions[currentIndex].deviceTime).format('DD/MM HH:mm:ss') : '--:--:--'}
                        </Typography>
                    </div>
                )}
            </div>

            <CyberDialog
                open={dialogConfig.open}
                title={dialogConfig.title}
                message={dialogConfig.message}
                type={dialogConfig.type}
                onClose={handleCloseDialog}
            />
        </Paper>
    );
};

export default RouteHistory;
