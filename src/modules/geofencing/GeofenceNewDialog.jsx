import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useTranslation } from '../../common/ui/LocalizationProvider';

const CATEGORIES = ['BASES', 'CLIENTES', 'ZONA PELIGROS', 'OTROS'];

const useStyles = makeStyles()((theme) => ({
    // Eliminamos 'paper' y estilos de color manuales para usar el global
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(3),
        paddingTop: theme.spacing(1),
    },
    // Mantenemos solo ajustes de espaciado, los colores vienen del global
    input: {
        width: '100%',
    },
    menuPaper: {
        // Hacemos que el menú desplegable también respete el tema
        backgroundColor: 'rgba(5, 17, 48, 0.98) !important',
        color: '#fff !important',
        border: '1px solid rgba(0, 229, 255, 0.3)',
    }
}));

const GeofenceNewDialog = ({ open, onClose, onSave, loading }) => {
    const { classes } = useStyles();
    const t = useTranslation();
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');

    useEffect(() => {
        if (open) {
            setName('');
            setCategory('BASES'); // Valor por defecto sugerido
        }
    }, [open]);

    const handleSave = () => {
        onSave({ name, category });
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="xs"
            disableEnforceFocus // Evita pelear por el foco con el mapa
            disableRestoreFocus // No intenta devolver el foco agresivamente al cerrar
        >
            <DialogTitle>Nueva Zona</DialogTitle>

            <DialogContent>
                <div className={classes.form}>
                    <TextField
                        autoFocus
                        label="Nombre de la zona"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                        variant="outlined"
                        className={classes.input}
                    />

                    <FormControl fullWidth variant="outlined" className={classes.input}>
                        <InputLabel>Categoría</InputLabel>
                        <Select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            label="Categoría"
                            MenuProps={{ classes: { paper: classes.menuPaper } }}
                        >
                            {CATEGORIES.map(cat => (
                                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </div>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color="inherit">
                    Cancelar
                </Button>
                <Button
                    onClick={handleSave}
                    disabled={loading || !name}
                    variant="contained"
                    color="primary"
                >
                    Guardar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default GeofenceNewDialog;
