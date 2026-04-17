import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, List, ListItemButton, ListItemText, ListItemAvatar,
    Avatar, TextField, InputAdornment, Typography
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
import { makeStyles } from 'tss-react/mui';
import { useTranslation } from './LocalizationProvider';
import fetchOrThrow from '../util/fetchOrThrow';
import { devicesActions, driversActions } from '../../app/store';

const useStyles = makeStyles()((theme) => ({
    dialogPaper: {
        backgroundColor: 'rgba(12, 24, 44, 0.95)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(0, 229, 255, 0.3)',
        color: '#ffffff',
        minWidth: '320px',
    },
    searchField: {
        marginBottom: theme.spacing(2),
        '& .MuiInputBase-root': {
            color: '#ffffff',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
        },
        '& .MuiInputLabel-root': {
            color: 'rgba(255, 255, 255, 0.5)',
        },
        '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(0, 229, 255, 0.3)',
        }
    },
    listItem: {
        borderRadius: '8px',
        marginBottom: '4px',
        '&:hover': {
            backgroundColor: 'rgba(0, 229, 255, 0.1)',
        },
    },
    selected: {
        backgroundColor: 'rgba(0, 229, 255, 0.2) !important',
        border: '1px solid rgba(0, 229, 255, 0.5)',
    },
    avatar: {
        backgroundColor: 'rgba(0, 229, 255, 0.1)',
        color: '#00E5FF',
    }
}));

const DriverSelectorDialog = ({ open, onClose, deviceId }) => {
    const { classes } = useStyles();
    const t = useTranslation();
    const dispatch = useDispatch();

    const driversState = useSelector((state) => state.drivers);
    const drivers = driversState?.items ? Object.values(driversState.items) : [];
    const device = useSelector((state) => state.devices.items[deviceId]);

    const [search, setSearch] = useState('');

    // Fetch drivers when dialog opens
    useEffect(() => {
        const loadDrivers = async () => {
            if (open) {
                try {
                    const response = await fetchOrThrow('/api/drivers');
                    const data = await response.json();

                    dispatch(driversActions.refresh(data));
                } catch (error) {
                    console.error('Error fetching drivers:', error);
                }
            }
        };
        loadDrivers();
    }, [open, dispatch]);


    const handleAssign = async (driver) => {
        if (!device) return;
        try {
            const updatedDevice = {
                ...device,
                attributes: {
                    ...device.attributes,
                    driverUniqueId: driver.uniqueId,
                }
            };

            const response = await fetchOrThrow(`/api/devices/${deviceId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedDevice),
            });

            const result = await response.json();
            dispatch(devicesActions.update([result]));
            onClose();
        } catch (error) {
            console.error(error);
        }
    };

    const filteredDrivers = drivers.filter(d =>
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.uniqueId.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ className: classes.dialogPaper }}
        >
            <DialogTitle>Asignar Conductor</DialogTitle>
            <DialogContent>
                <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="Buscar conductor..."
                    size="small"
                    className={classes.searchField}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon style={{ color: 'rgba(255,255,255,0.5)' }} />
                            </InputAdornment>
                        ),
                    }}
                />
                <List style={{ maxHeight: '300px', overflow: 'auto' }}>
                    {filteredDrivers.length > 0 ? filteredDrivers.map((driver) => (
                        <ListItemButton
                            key={driver.id}
                            onClick={() => handleAssign(driver)}
                            className={classes.listItem}
                            selected={device?.attributes?.driverUniqueId === driver.uniqueId}
                            classes={{ selected: classes.selected }}
                        >
                            <ListItemAvatar>
                                <Avatar className={classes.avatar}>
                                    <PersonIcon />
                                </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                                primary={<Typography style={{ color: '#fff', fontWeight: 600 }}>{driver.name}</Typography>}
                                secondary={<Typography style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>ID: {driver.uniqueId}</Typography>}
                            />
                        </ListItemButton>
                    )) : (
                        <Typography style={{ color: 'rgba(255,255,255,0.5)', textAlign: 'center', padding: '20px' }}>
                            No se encontraron conductores
                        </Typography>
                    )}
                </List>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} style={{ color: '#ff4444' }}>
                    Cancelar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DriverSelectorDialog;
