import React from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const CyberConfirmDialog = ({ open, title, message, onConfirm, onCancel }) => {
    return (
        <Dialog
            open={open}
            onClose={onCancel}
            PaperProps={{
                style: {
                    backgroundColor: 'rgba(5, 17, 48, 0.95)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid #ff4444', // Borde rojo para advertencia
                    boxShadow: '0 0 20px rgba(255, 68, 68, 0.3)',
                    borderRadius: '12px',
                    color: '#fff'
                }
            }}
        >
            <DialogTitle style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ff4444', fontFamily: 'Rajdhani' }}>
                <WarningAmberIcon /> {title || 'CONFIRMACIÓN TÁCTICA'}
            </DialogTitle>
            <DialogContent>
                <Typography style={{ opacity: 0.9 }}>{message}</Typography>
            </DialogContent>
            <DialogActions style={{ padding: '20px' }}>
                <Button onClick={onCancel} style={{ color: 'rgba(255,255,255,0.5)' }}>
                    ABORTAR
                </Button>
                <Button
                    onClick={onConfirm}
                    variant="contained"
                    style={{
                        backgroundColor: '#ff4444',
                        color: '#fff',
                        fontWeight: 'bold',
                        boxShadow: '0 0 10px rgba(255, 68, 68, 0.5)'
                    }}
                >
                    CONFIRMAR ACCIÓN
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CyberConfirmDialog;
