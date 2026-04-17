import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
    TextField, Typography, Button, FormControlLabel, Checkbox, Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { geofencesActions } from '../../app/store';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import fetchOrThrow from '../../common/util/fetchOrThrow';

const useStyles = makeStyles()((theme) => ({
    form: {
        padding: theme.spacing(2),
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(2),
        color: '#fff',
    },
    input: {
        '& .MuiInputBase-root': {
            color: '#fff',
            fontFamily: '"Inter", sans-serif',
            backgroundColor: 'rgba(5, 17, 48, 0.5)',
            border: '1px solid rgba(0, 229, 255, 0.2)',
            borderRadius: '4px',
        },
        '& .MuiInputLabel-root': {
            color: 'rgba(255, 255, 255, 0.7)',
        },
        '& .MuiOutlinedInput-notchedOutline': {
            border: 'none',
        },
        '&:hover .MuiInputBase-root': {
            border: '1px solid rgba(0, 229, 255, 0.5)',
        },
        '& .MuiSelect-icon': {
            color: '#00E5FF'
        }
    },
    buttonGroup: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: theme.spacing(2),
        marginTop: theme.spacing(2),
    },
    saveBtn: {
        backgroundColor: 'rgba(0, 229, 255, 0.1)',
        color: '#00E5FF',
        border: '1px solid rgba(0, 229, 255, 0.3)',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.2)',
            boxShadow: '0 0 10px rgba(0, 229, 255, 0.3)',
        }
    },
    cancelBtn: {
        color: 'rgba(255, 255, 255, 0.7)',
        '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
        }
    }
}));

const GeofenceEdit = ({ id, onSave, onCancel }) => {
    const { classes } = useStyles();
    const dispatch = useDispatch();
    const t = useTranslation();

    const [item, setItem] = useState({
        name: '',
        description: '',
        calendarId: 0,
        attributes: {},
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                // Load Geofence if editing
                if (id && id !== 'new') {
                    const listResp = await fetchOrThrow('/api/geofences');
                    const list = await listResp.json();
                    const existing = list.find(g => g.id === id);
                    if (existing) setItem(existing);
                }
            } catch (error) {
                console.error('Error loading geofence data', error);
            }
        };
        loadData();
    }, [id]);

    const handleSave = async () => {
        try {
            let response;
            if (id && id !== 'new') {
                response = await fetchOrThrow(`/api/geofences/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(item)
                });
            } else {
                response = await fetchOrThrow('/api/geofences', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(item)
                });
            }

            if (response.ok) {
                const result = await response.json();
                dispatch(geofencesActions.update([result])); // Update store
                onSave();
            }
        } catch (error) {
            alert(t('sharedError'));
        }
    };

    return (
        <div className={classes.form}>
            <div className={classes.input}>
                <TextField
                    fullWidth
                    label={t('sharedName')}
                    value={item.name || ''}
                    onChange={(e) => setItem({ ...item, name: e.target.value })}
                    variant="outlined"
                    InputLabelProps={{ shrink: true }}
                />
            </div>

            <div className={classes.input}>
                <TextField
                    fullWidth
                    label={t('sharedDescription')}
                    value={item.description || ''}
                    onChange={(e) => setItem({ ...item, description: e.target.value })}
                    variant="outlined"
                    InputLabelProps={{ shrink: true }}
                />
            </div>

            <div className={classes.input}>
                <FormControl fullWidth variant="outlined">
                    <InputLabel shrink>Categoría</InputLabel>
                    <Select
                        value={item.attributes?.category || ''}
                        onChange={(e) => setItem({ ...item, attributes: { ...item.attributes, category: e.target.value } })}
                        label="Categoría"
                        displayEmpty
                    >
                        {['BASES', 'CLIENTES', 'ZONA PELIGROS', 'OTROS'].map(cat => (
                            <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </div>



            <div className={classes.buttonGroup}>
                <Button onClick={onCancel} className={classes.cancelBtn}>
                    {t('sharedCancel')}
                </Button>
                <Button onClick={handleSave} className={classes.saveBtn}>
                    {t('sharedSave')}
                </Button>
            </div>
        </div>
    );
};

export default GeofenceEdit;
