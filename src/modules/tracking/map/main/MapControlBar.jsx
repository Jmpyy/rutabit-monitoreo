import React, { useState, useEffect } from 'react';
import { useSelector, shallowEqual } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import { Tooltip, IconButton, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import CropFreeIcon from '@mui/icons-material/CropFree';
import StraightenIcon from '@mui/icons-material/Straighten';
import LayersIcon from '@mui/icons-material/Layers';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import TrafficIcon from '@mui/icons-material/Traffic';
import MapIcon from '@mui/icons-material/Map';
import SatelliteIcon from '@mui/icons-material/Satellite';
import DeleteIcon from '@mui/icons-material/Delete';
import * as maplibregl from 'maplibre-gl';
import { map } from '../core/MapView';
import { useTranslation } from '../../../../common/ui/LocalizationProvider';
import CyberDialog from '../../../../common/ui/CyberDialog';
import useMapStyles from '../core/useMapStyles';
import { useAttributePreference, usePreference } from '../../../../common/util/preferences';
import { savePersistedState } from '../../../../common/util/usePersistedState';
import { mapImages } from '../core/preloadImages';

const useStyles = makeStyles()((theme) => ({
    root: {
        position: 'absolute',
        top: '80px',
        right: '15px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        zIndex: 20,
    },
    controlGroup: {
        backgroundColor: 'rgba(5, 17, 48, 0.95)',
        borderRadius: '8px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.8)',
        border: '1px solid rgba(0, 229, 255, 0.3)',
    },
    button: {
        color: 'rgba(255, 255, 255, 0.8)',
        width: '44px',
        height: '44px',
        borderRadius: 0,
        padding: '10px',
        transition: 'background-color 0.2s',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.15)',
            color: '#00E5FF',
        },
        '& svg': { fontSize: '22px' }
    },
    activeButton: {
        color: '#00E5FF',
        backgroundColor: 'rgba(0, 229, 255, 0.15) !important',
        borderLeft: '3px solid #00E5FF',
    },
    divider: {
        height: '1px',
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    menuPaper: {
        backgroundColor: '#051130 !important',
        border: '1px solid rgba(0, 229, 255, 0.3)',
        color: '#fff !important',
        marginTop: '5px',
        boxShadow: '0 0 15px rgba(0,0,0,0.5)',
        maxHeight: '300px',
        '& .MuiMenuItem-root': {
            fontFamily: 'Rajdhani',
            '&:hover': { backgroundColor: 'rgba(0, 229, 255, 0.15)' },
            '&.Mui-selected': { backgroundColor: 'rgba(0, 229, 255, 0.15)', color: '#00E5FF' }
        },
        '& .MuiListItemIcon-root': { color: '#00E5FF', minWidth: '30px' }
    }
}));

const getDistanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const MapControlBar = () => {
    const { classes } = useStyles();
    const t = useTranslation();

    const positions = useSelector((state) => Object.values(state.session.positions), shallowEqual);
    const selectedDeviceId = useSelector((state) => state.devices.selectedId);
    const selectedPosition = useSelector((state) => selectedDeviceId ? state.session.positions[selectedDeviceId] : null);

    const mapStyles = useMapStyles();
    const activeMapStyles = useAttributePreference('activeMapStyles', 'googleRoad,googleHybrid,locationIqDark');
    const defaultMapStyleId = usePreference('map', 'googleRoad');

    const predefinedStyles = ['rutabitmap', 'googleRoad', 'googleSatellite'];
    const availableStyles = mapStyles
      .filter((s) => s.available && predefinedStyles.includes(s.id))
      .sort((a, b) => predefinedStyles.indexOf(a.id) - predefinedStyles.indexOf(b.id));

    const [currentStyleId, setCurrentStyleId] = useState('rutabitmap');

    const [rulerActive, setRulerActive] = useState(false);
    const [chaseMode, setChaseMode] = useState(false);
    const [anchorElLayers, setAnchorElLayers] = useState(null);
    const [showTraffic, setShowTraffic] = useState(false);

    const [dialog, setDialog] = useState({ open: false, title: '', message: '' });

    const handleStyleChange = (styleId) => {
        const style = mapStyles.find(s => s.id === styleId);
        if (map && style) {
            savePersistedState('selectedMapStyle', styleId);
            setCurrentStyleId(styleId);
            map.setStyle(style.style);
            setAnchorElLayers(null);
        }
    };

    const restoreImages = () => {
        if (!map) return;
        Object.entries(mapImages).forEach(([key, value]) => {
            if (!map.hasImage(key)) {
                map.addImage(key, value, { pixelRatio: window.devicePixelRatio });
            }
        });
    };

    useEffect(() => {
        if (map && showTraffic) {
            enableTraffic();
        }
    }, [showTraffic]);

    const enableTraffic = () => {
        if (!map) return;
        const trafficSourceId = 'google-traffic';
        const trafficLayerId = 'google-traffic-layer';

        try {
            if (!map.getSource(trafficSourceId)) {
                map.addSource(trafficSourceId, {
                    type: 'raster',
                    tiles: ['https://mt1.google.com/vt?lyrs=h@177,traffic|seconds_into_week:-1&style=3&x={x}&y={y}&z={z}'],
                    tileSize: 256
                });
            }
            if (!map.getLayer(trafficLayerId)) {
                const layers = map.getStyle().layers;
                const firstSymbolId = layers.find(l => l.type === 'symbol')?.id;

                map.addLayer({
                    id: trafficLayerId,
                    type: 'raster',
                    source: trafficSourceId,
                    paint: { 'raster-opacity': 1 }
                }, firstSymbolId);
            }
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        if (!map) return;
        const trafficLayerId = 'google-traffic-layer';

        if (showTraffic) {
            enableTraffic();
        } else {
            if (map.getLayer(trafficLayerId)) map.removeLayer(trafficLayerId);
        }
    }, [showTraffic]);


    useEffect(() => {
        if (chaseMode && selectedPosition && map) {
            map.easeTo({
                center: [selectedPosition.longitude, selectedPosition.latitude],
                padding: { top: 50, bottom: 50, left: 100, right: 100 },
                duration: 1000
            });
        }
    }, [chaseMode, selectedPosition]);

    useEffect(() => {
        if (!map) return;
        const onMoveStart = (e) => {
            if (chaseMode && e.originalEvent) setChaseMode(false);
        };
        map.on('dragstart', onMoveStart);
        return () => map.off('dragstart', onMoveStart);
    }, [chaseMode]);

    const handleChaseClick = () => {
        if (selectedPosition) {
            setChaseMode(!chaseMode);
        } else {
            setDialog({
                open: true,
                title: 'OBJETIVO NO DETECTADO',
                message: 'Seleccione un vehículo en el mapa o la lista para activar el modo de seguimiento táctico.'
            });
        }
    };

    const handleFitBounds = () => {
        if (!map || positions.length === 0) return;
        const bounds = new maplibregl.LngLatBounds();
        positions.forEach(p => bounds.extend([p.longitude, p.latitude]));
        map.fitBounds(bounds, { padding: 100, maxZoom: 15 });
    };

    useEffect(() => {
        if (!map) return;

        let points = [];
        let markers = [];
        let totalDist = 0;
        const lineId = 'ruler-line';
        const sourceId = 'ruler-source';

        const cleanRuler = () => {
            if (map.getLayer(lineId)) map.removeLayer(lineId);
            if (map.getSource(sourceId)) map.removeSource(sourceId);
            markers.forEach(m => m.remove());
            markers = [];
            points = [];
            totalDist = 0;
            map.getCanvas().style.cursor = '';
        };

        const onMapClick = (e) => {
            if (!rulerActive) return;
            const coords = [e.lngLat.lng, e.lngLat.lat];

            if (points.length > 0) {
                const prev = points[points.length - 1];
                const d = getDistanceKm(prev[1], prev[0], coords[1], coords[0]);
                totalDist += d;
            }

            points.push(coords);

            const el = document.createElement('div');
            el.className = 'ruler-marker';
            el.style.backgroundColor = '#00E5FF';
            el.style.width = '10px';
            el.style.height = '10px';
            el.style.borderRadius = '50%';
            el.style.border = '2px solid #fff';
            el.style.boxShadow = '0 0 5px #000';

            const marker = new maplibregl.Marker({ element: el }).setLngLat(coords).addTo(map);

            const popupContent = points.length > 1
                ? `<div style="color:#00E5FF; background:#000; padding:2px 5px; border-radius:4px; font-weight:bold; font-family:monospace;">${totalDist.toFixed(2)} km</div>`
                : `<div style="color:#fff; background:#000; padding:2px 5px; border-radius:4px; font-size:10px;">INICIO</div>`;

            const popup = new maplibregl.Popup({
                closeButton: false,
                closeOnClick: false,
                offset: 15,
                maxWidth: 'none'
            })
                .setHTML(popupContent)
                .setLngLat(coords)
                .addTo(map);

            marker.setPopup(popup);
            marker.togglePopup();
            markers.push(marker);

            const geojson = {
                type: 'Feature',
                geometry: { type: 'LineString', coordinates: points }
            };

            if (!map.getSource(sourceId)) {
                map.addSource(sourceId, { type: 'geojson', data: geojson });
                map.addLayer({
                    id: lineId,
                    type: 'line',
                    source: sourceId,
                    paint: {
                        'line-color': '#00E5FF',
                        'line-width': 3,
                        'line-dasharray': [2, 1]
                    }
                });
            } else {
                map.getSource(sourceId).setData(geojson);
            }
        };

        if (rulerActive) {
            map.getCanvas().style.cursor = 'crosshair';
            map.on('click', onMapClick);
        } else {
            cleanRuler();
        }

        return () => {
            map.off('click', onMapClick);
            cleanRuler();
        };
    }, [rulerActive]);

    return (
        <div className={classes.root}>
            <div className={classes.controlGroup}>
                <Tooltip title="Capas / Estilo" placement="left">
                    <IconButton
                        className={classes.button}
                        onClick={(e) => setAnchorElLayers(e.currentTarget)}
                    >
                        <LayersIcon />
                    </IconButton>
                </Tooltip>
                <div className={classes.divider} />
                <Tooltip title={showTraffic ? "Ocultar Tráfico" : "Ver Tráfico"} placement="left">
                    <IconButton
                        className={`${classes.button} ${showTraffic ? classes.activeButton : ''}`}
                        onClick={() => setShowTraffic(!showTraffic)}
                    >
                        <TrafficIcon />
                    </IconButton>
                </Tooltip>
            </div>

            <div className={classes.controlGroup} style={{ marginTop: 12 }}>
                <Tooltip title="Acercar" placement="left">
                    <IconButton className={classes.button} onClick={() => map.zoomIn()}>
                        <AddIcon />
                    </IconButton>
                </Tooltip>
                <div className={classes.divider} />
                <Tooltip title="Alejar" placement="left">
                    <IconButton className={classes.button} onClick={() => map.zoomOut()}>
                        <RemoveIcon />
                    </IconButton>
                </Tooltip>
                <div className={classes.divider} />
                <Tooltip title="Ver Toda la Flota" placement="left">
                    <IconButton className={classes.button} onClick={handleFitBounds}>
                        <CropFreeIcon />
                    </IconButton>
                </Tooltip>
                <div className={classes.divider} />
                <Tooltip title={chaseMode ? "Desactivar Seguimiento" : "Centrar / Seguir Vehículo"} placement="left">
                    <IconButton
                        className={`${classes.button} ${chaseMode ? classes.activeButton : ''}`}
                        onClick={handleChaseClick}
                    >
                        <GpsFixedIcon />
                    </IconButton>
                </Tooltip>
                <div className={classes.divider} />
                <Tooltip title={rulerActive ? "Cancelar Regla" : "Medir Distancia"} placement="left">
                    <IconButton
                        className={`${classes.button} ${rulerActive ? classes.activeButton : ''}`}
                        onClick={() => setRulerActive(!rulerActive)}
                    >
                        {rulerActive ? <DeleteIcon style={{ fontSize: 20 }} /> : <StraightenIcon style={{ transform: 'rotate(90deg)' }} />}
                    </IconButton>
                </Tooltip>
            </div>

            <Menu
                anchorEl={anchorElLayers}
                open={Boolean(anchorElLayers)}
                onClose={() => setAnchorElLayers(null)}
                classes={{ paper: classes.menuPaper }}
                anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                {availableStyles.map((style) => (
                    <MenuItem
                        key={style.id}
                        onClick={() => handleStyleChange(style.id)}
                        selected={currentStyleId === style.id}
                    >
                        <ListItemIcon>
                            {style.id === 'rutabitmap'
                                ? <span style={{ fontSize: '16px' }}>🚚</span>
                                : (style.id.toLowerCase().includes('satellite') || style.id.toLowerCase().includes('hybrid'))
                                    ? <SatelliteIcon fontSize="small" />
                                    : <MapIcon fontSize="small" />
                            }
                        </ListItemIcon>
                        <ListItemText>{style.title}</ListItemText>
                        {currentStyleId === style.id && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00E5FF', marginLeft: 8 }} />}
                    </MenuItem>
                ))}
            </Menu>

            <CyberDialog
                open={dialog.open}
                title={dialog.title}
                message={dialog.message}
                type="info"
                onClose={() => setDialog({ ...dialog, open: false })}
            />
        </div>
    );
};

export default MapControlBar;
