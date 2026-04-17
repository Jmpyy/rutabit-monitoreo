import React from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, IconButton
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloseIcon from '@mui/icons-material/Close';

const CyberDialog = ({ open, onClose, title, message, type = 'info', onConfirm }) => {

    const isError = type === 'error';
    const isSuccess = type === 'success';

    // Configuración de colores según el tipo
    let mainColor = '#00E5FF'; // Info (Cyan)
    if (isError) mainColor = '#ff4444'; // Error (Red)
    if (isSuccess) mainColor = '#00ffaa'; // Success (Green)

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                style: {
                    backgroundColor: 'rgba(5, 17, 48, 0.95)',
                    backdropFilter: 'blur(10px)',
                    border: `1px solid ${mainColor}`,
                    boxShadow: `0 0 20px ${mainColor}40`, // 40 = alpha reducida
                    borderRadius: '12px',
                    color: '#fff',
                    minWidth: '350px',
                    maxWidth: '500px'
                }
            }}
        >
            <DialogTitle style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                color: mainColor,
                fontFamily: 'Rajdhani',
                fontWeight: 'bold',
                letterSpacing: '1px',
                borderBottom: `1px solid ${mainColor}20`
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {isError && <WarningAmberIcon />}
                    {isSuccess && <CheckCircleOutlineIcon />}
                    {!isError && !isSuccess && <InfoOutlinedIcon />}
                    {title || 'SISTEMA'}
                </div>
                <IconButton size="small" onClick={onClose} style={{ color: 'rgba(255,255,255,0.5)' }}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent style={{ paddingTop: '20px' }}>
                <Typography style={{ opacity: 0.9, lineHeight: 1.6 }}>{message}</Typography>
            </DialogContent>

            <DialogActions style={{ padding: '16px 24px 20px' }}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    style={{
                        borderColor: mainColor,
                        color: mainColor,
                        fontFamily: 'Rajdhani',
                        fontWeight: 'bold',
                        width: '100%',
                        boxShadow: `0 0 10px ${mainColor}20`
                    }}
                >
                    {isError ? 'CERRAR ALERTA' : 'ENTENDIDO'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CyberDialog;
