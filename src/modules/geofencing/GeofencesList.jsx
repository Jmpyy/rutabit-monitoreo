import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import { List, ListItemButton, ListItemText, IconButton, Skeleton, Typography, Button, Box, Collapse } from '@mui/material';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import DrawIcon from '@mui/icons-material/Draw';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import CancelIcon from '@mui/icons-material/Cancel';
import { useEffectAsync } from '../../reactHelper';
import { geofencesActions } from '../../app/store';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import CyberConfirmDialog from '../../common/ui/CyberConfirmDialog';

const useStyles = makeStyles()((theme) => ({
    cyberRoot: {
        display: 'flex', flexDirection: 'column', height: '100%',
        backgroundColor: '#020510',
        position: 'relative',
        '&::before': {
            content: '""', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
            backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0,
        }
    },
    headerBox: {
        zIndex: 1, padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px',
        background: 'linear-gradient(180deg, rgba(5, 17, 48, 0.9) 0%, rgba(5, 17, 48, 0) 100%)',
        borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
        marginBottom: '8px'
    },
    drawButton: {
        background: 'rgba(255, 215, 0, 0.1) !important',
        color: '#FFD700 !important',
        borderColor: 'rgba(255, 215, 0, 0.4) !important',
        fontFamily: '"Rajdhani", sans-serif !important',
        fontWeight: 'bold !important',
        letterSpacing: '1px !important',
        boxShadow: '0 4px 15px rgba(255, 215, 0, 0.15)',
        '&:hover': {
            background: 'rgba(255, 215, 0, 0.2) !important',
            boxShadow: '0 4px 25px rgba(255, 215, 0, 0.3)',
        }
    },
    filterContainer: {
        display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '8px',
        '&::-webkit-scrollbar': { height: '4px' },
        '&::-webkit-scrollbar-thumb': { background: 'rgba(0, 229, 255, 0.2)', borderRadius: '4px' }
    },
    filterPill: {
        padding: '6px 14px', borderRadius: '6px', cursor: 'pointer',
        fontSize: '0.8rem', fontWeight: 700, fontFamily: '"Rajdhani", sans-serif',
        whiteSpace: 'nowrap', transition: 'all 0.2s',
    },
    listContainer: {
        flex: 1, overflowY: 'auto', zIndex: 1, padding: '0 12px 20px',
        '&::-webkit-scrollbar': { width: '6px' },
        '&::-webkit-scrollbar-thumb': { background: 'rgba(0, 229, 255, 0.15)', borderRadius: '4px' }
    },
    list: { width: '100%', padding: 0 },
    listItem: {
        margin: '0 0 10px 0', borderRadius: '10px',
        background: 'rgba(5, 17, 48, 0.6)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(0, 229, 255, 0.1)',
        transition: 'all 0.2s',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.08)',
            borderColor: 'rgba(0, 229, 255, 0.3)',
            boxShadow: '0 4px 20px rgba(0, 229, 255, 0.1)',
            transform: 'translateX(4px)',
        }
    },
    icon: { color: '#00E5FF', minWidth: '40px', display: 'flex', justifyContent: 'center' },
    textPrimary: { fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#fff', fontSize: '1.05rem', letterSpacing: '0.5px' },
    textSecondary: { fontSize: '0.8rem', color: 'rgba(0, 229, 255, 0.7)', fontFamily: '"Inter", sans-serif' },
    actions: { opacity: 0.3, transition: 'opacity 0.2s', display: 'flex', gap: '4px', '&:hover': { opacity: 1 } },
    actionBtn: { color: 'rgba(255,255,255,0.5)', padding: 6, '&:hover': { color: '#00E5FF', background: 'rgba(0,229,255,0.1)' } },
    actionBtnDel: { color: 'rgba(255,71,87,0.5)', padding: 6, '&:hover': { color: '#FF4757', background: 'rgba(255,71,87,0.1)' } },
    drawingBanner: {
        position: 'relative', zIndex: 10, margin: '0 12px 12px',
        background: 'linear-gradient(135deg, rgba(255,215,0,0.12) 0%, rgba(255,140,0,0.08) 100%)',
        border: '1px solid rgba(255, 215, 0, 0.5)',
        borderRadius: '12px',
        padding: '14px 16px',
        animation: 'bannerPulse 2s ease-in-out infinite',
    },
    '@keyframes bannerPulse': {
        '0%': { boxShadow: '0 0 0 0 rgba(255, 215, 0, 0.2)' },
        '50%': { boxShadow: '0 0 20px 4px rgba(255, 215, 0, 0.15)' },
        '100%': { boxShadow: '0 0 0 0 rgba(255, 215, 0, 0.2)' },
    },
}));

const GeofencesList = ({ onGeofenceSelected, onGeofenceEdit, onStartDraw, filterCategory, setFilterCategory }) => {
    const { classes } = useStyles();
    const dispatch = useDispatch();
    const t = useTranslation();
    const [isDrawing, setIsDrawing] = useState(false);

    const handleStartDraw = () => {
        setIsDrawing(true);
        onStartDraw();
    };

    const handleCancelDraw = () => {
        setIsDrawing(false);
        // Notificar al padre para cancelar el modo de dibujo en el mapa
        if (onStartDraw.cancel) onStartDraw.cancel();
    };

    const geofences = useSelector((state) => state.geofences.items);
    const [loading, setLoading] = useState(true);

    useEffectAsync(async () => {
        setLoading(true);
        try {
            const response = await fetchOrThrow('/api/geofences');
            dispatch(geofencesActions.refresh(await response.json()));
        } finally {
            setLoading(false);
        }
    }, []);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    const handleDeleteRequest = (e, id) => {
        e.stopPropagation();
        setDeleteId(id);
        setConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        await fetchOrThrow(`/api/geofences/${deleteId}`, { method: 'DELETE' });
        const response = await fetchOrThrow('/api/geofences');
        dispatch(geofencesActions.refresh(await response.json()));
        setConfirmOpen(false);
    };

    const filteredGeofences = Object.values(geofences).filter(item => {
        if (filterCategory === 'TODAS') return true;
        return item.attributes?.category === filterCategory;
    });

    const hasItems = filteredGeofences.length > 0;
    const CATEGORIES = ['TODAS', 'BASES', 'CLIENTES', 'ZONA PELIGROS', 'OTROS'];

    return (
        <Box className={classes.cyberRoot}>
            <div className={classes.headerBox}>
                <Button fullWidth variant="outlined" startIcon={<DrawIcon />} onClick={handleStartDraw} className={classes.drawButton}
                    style={isDrawing ? { background: 'rgba(255,71,87,0.2) !important', borderColor: 'rgba(255,71,87,0.6) !important', color: '#FF4757 !important' } : {}}
                >
                    {isDrawing ? '✋ CANCELAR MODO DIBUJO' : 'DIBUJAR NUEVA ZONA'}
                </Button>

                <div className={classes.filterContainer}>
                    {CATEGORIES.map(cat => (
                        <div
                            key={cat}
                            onClick={() => setFilterCategory(cat)}
                            className={classes.filterPill}
                            style={{
                                backgroundColor: filterCategory === cat ? 'rgba(0, 229, 255, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                                color: filterCategory === cat ? '#00E5FF' : 'rgba(255, 255, 255, 0.5)',
                                border: `1px solid ${filterCategory === cat ? 'rgba(0, 229, 255, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
                                boxShadow: filterCategory === cat ? '0 0 10px rgba(0, 229, 255, 0.2)' : 'none'
                            }}
                        >
                            {cat}
                        </div>
                    ))}
                </div>
            </div>

            {/* Banner de Instrucciones de Dibujo */}
            <Collapse in={isDrawing}>
                <div className={classes.drawingBanner}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                        <TouchAppIcon style={{ color: '#FFD700', fontSize: '28px', animation: 'pulse 1s ease-in-out infinite', flexShrink: 0 }} />
                        <div style={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1rem', color: '#FFD700', letterSpacing: '1px' }}>
                            MODO DIBUJO ACTIVADO
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)', fontFamily: '"Inter"' }}>
                            <span style={{ background: '#FFD700', color: '#000', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.7rem', flexShrink: 0 }}>1</span>
                            Hacé <strong style={{ color: '#FFD700', marginLeft: 4 }}>&nbsp;clic en el mapa</strong>&nbsp;para colocar el primer punto
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)', fontFamily: '"Inter"' }}>
                            <span style={{ background: '#FFD700', color: '#000', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.7rem', flexShrink: 0 }}>2</span>
                            Seguí haciendo clics para definir el área
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)', fontFamily: '"Inter"' }}>
                            <span style={{ background: '#FFD700', color: '#000', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.7rem', flexShrink: 0 }}>3</span>
                            <strong style={{ color: '#00E5FF' }}>Doble clic</strong>&nbsp;en el último punto para cerrar la zona
                        </div>
                    </div>
                    <Button
                        fullWidth variant="outlined" size="small" startIcon={<CancelIcon />}
                        onClick={handleCancelDraw}
                        sx={{ mt: 1.5, color: '#FF4757', borderColor: 'rgba(255,71,87,0.4)', fontSize: '0.75rem', fontFamily: '"Rajdhani"', fontWeight: 'bold',
                          '&:hover': { background: 'rgba(255,71,87,0.1)', borderColor: '#FF4757' } }}
                    >
                        Cancelar Dibujo
                    </Button>
                </div>
            </Collapse>

            <div className={classes.listContainer}>
                {loading && Object.keys(geofences).length === 0 ? (
                    <div style={{ padding: '10px 0' }}>
                        {[1, 2, 3].map(i => <Skeleton key={i} height={70} sx={{ bgcolor: 'rgba(0, 229, 255, 0.05)', borderRadius: '10px', mb: 1 }} />)}
                    </div>
                ) : !hasItems ? (
                    <div style={{ padding: 40, textAlign: 'center', opacity: 0.4, color: '#fff' }}>
                        <GpsFixedIcon style={{ fontSize: 48, marginBottom: 16, color: '#00E5FF' }} />
                        <Typography fontFamily='"Rajdhani", sans-serif' fontSize="1.1rem" letterSpacing="1px">SECTOR DESPEJADO</Typography>
                        <Typography fontFamily='"Inter", sans-serif' fontSize="0.8rem" color="rgba(255,255,255,0.6)">No hay geocercas en esta categoría.</Typography>
                    </div>
                ) : (
                    <List className={classes.list}>
                        {filteredGeofences.map((item) => (
                            <ListItemButton
                                key={item.id}
                                className={classes.listItem}
                                onClick={() => onGeofenceSelected && onGeofenceSelected(item.id)}
                            >
                                <div className={classes.icon}><GpsFixedIcon fontSize="small" /></div>
                                <ListItemText
                                    primary={<span className={classes.textPrimary}>{item.name}</span>}
                                    secondary={<span className={classes.textSecondary}>{item.description || 'Sin descripción'}</span>}
                                    secondaryTypographyProps={{ component: 'div' }}
                                />
                                <div className={classes.actions}>
                                    <IconButton size="small" className={classes.actionBtn} onClick={(e) => { e.stopPropagation(); onGeofenceEdit && onGeofenceEdit(item.id); }}>
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton size="small" className={classes.actionBtnDel} onClick={(e) => handleDeleteRequest(e, item.id)}>
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </div>
                            </ListItemButton>
                        ))}
                    </List>
                )}
            </div>
            
            <CyberConfirmDialog
                open={confirmOpen}
                title="ELIMINAR GEOCERCA"
                message="¿Está seguro de que desea eliminar este elemento del sistema? Esta acción es irreversible."
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
            />
        </Box>
    );
};

export default GeofencesList;
