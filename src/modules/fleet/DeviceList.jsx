import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import { devicesActions } from '../../app/store';
import { useEffectAsync } from '../../reactHelper';
import DeviceRow from './DeviceRow';
import fetchOrThrow from '../../common/util/fetchOrThrow';
// Importamos el diálogo aquí para usar uno solo
import DriverSelectorDialog from '../../common/ui/DriverSelectorDialog';

const useStyles = makeStyles()((theme) => ({
  listContainer: {
    height: '100%',
    overflowY: 'auto',
    overflowX: 'hidden',
    scrollbarWidth: 'thin',
    scrollbarColor: 'rgba(0, 229, 255, 0.2) transparent',
    '&::-webkit-scrollbar': { width: '4px' },
    '&::-webkit-scrollbar-track': { background: 'transparent' },
    '&::-webkit-scrollbar-thumb': { background: 'rgba(0, 229, 255, 0.2)', borderRadius: '2px' },
    '&::-webkit-scrollbar-thumb:hover': { background: 'rgba(0, 229, 255, 0.5)' },
  },
  emptyState: {
    color: 'rgba(255,255,255,0.5)',
    padding: 20,
    textAlign: 'center',
    fontFamily: 'Rajdhani',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    flexDirection: 'column',
    gap: '10px'
  }
}));

const DeviceList = ({ devices }) => {
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const [, setTime] = useState(Date.now());

  // ESTADO PARA CONTROLAR EL DIÁLOGO GLOBAL
  const [driverDialogDeviceId, setDriverDialogDeviceId] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => setTime(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffectAsync(async () => {
    const response = await fetchOrThrow('/api/devices');
    dispatch(devicesActions.refresh(await response.json()));
  }, []);

  if (!devices || devices.length === 0) {
    return (
      <div className={classes.emptyState}>
        <div>📡</div>
        No hay vehículos conectados
      </div>
    );
  }

  return (
    <>
      <div className={classes.listContainer}>
        {devices.map((device, index) => (
          <DeviceRow
            key={device.id}
            device={device}
            index={index}
            // Pasamos la función para abrir el diálogo global
            onAssignDriver={(deviceId) => setDriverDialogDeviceId(deviceId)}
          />
        ))}
      </div>

      {/* RENDERIZAMOS UN SOLO DIÁLOGO PARA TODOS */}
      {driverDialogDeviceId && (
        <DriverSelectorDialog
          open={true}
          onClose={() => setDriverDialogDeviceId(null)}
          deviceId={driverDialogDeviceId}
        />
      )}
    </>
  );
};

export default DeviceList;
