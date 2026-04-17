import { useCallback } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useDispatch, useSelector } from 'react-redux';
import MapView from './map/core/MapView';
import MapSelectedDevice from './map/main/MapSelectedDevice';
import MapDevicePopup from './map/main/MapDevicePopup';
import MapAccuracy from './map/main/MapAccuracy';
import MapGeofence from './map/MapGeofence';
import PoiMap from './map/main/PoiMap';
import MapPadding from './map/MapPadding';
import { devicesActions } from '../../app/store';
import MapLiveRoutes from './map/main/MapLiveRoutes';
import MapPositions from './map/MapPositions';
import MapOverlay from './map/overlay/MapOverlay';
import MapNotification from './map/notification/MapNotification';
import useFeatures from '../../common/util/useFeatures';
import MapControlBar from './map/main/MapControlBar';
import MapRouteCorridor from './map/MapRouteCorridor';
import usePersistedState from '../../common/util/usePersistedState';
import { usePreference } from '../../common/util/preferences';

const MainMap = ({ filteredPositions, selectedPosition, onEventsClick, filterCategory, viewGeofenceId }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const eventsAvailable = useSelector((state) => !!state.events.items.length);
  const features = useFeatures();

  // Obtenemos el estilo actual para forzar remount de las capas
  const [currentMapStyle] = usePersistedState('selectedMapStyle', usePreference('map', 'locationIqStreets'));

  const onMarkerClick = useCallback((_, deviceId) => {
    dispatch(devicesActions.selectId(deviceId));
  }, [dispatch]);

  return (
    <>
      <MapView>
        <MapOverlay />
        <MapGeofence filterCategory={filterCategory} viewGeofenceId={viewGeofenceId} />
        <MapAccuracy positions={filteredPositions} />
        <MapLiveRoutes deviceIds={filteredPositions.map((p) => p.deviceId)} />

        {/* Usamos 'key={currentMapStyle}' para obligar a React a destruir y volver a crear 
            este componente cuando cambia el mapa. Esto asegura que initLayers() corra de cero. */}
        <MapPositions
          key={currentMapStyle}
          positions={filteredPositions}
          onMarkerClick={onMarkerClick}
          selectedPosition={selectedPosition}
          showStatus
        />

        {/* ELIMINADO: <MapDefaultCamera /> (A veces resetea la vista y molesta) */}

        <MapSelectedDevice />
        <MapDevicePopup />
        <PoiMap />

        {/* ✅ AQUÍ ESTÁ TU NUEVA BARRA DE MANDO */}
        <MapControlBar />
        <MapRouteCorridor />

      </MapView>

      {/* ❌ ELIMINAMOS ESTOS COMPONENTES (Son los botones blancos viejos) 
         <MapScale />
         <MapCurrentLocation /> 
         <MapGeocoder />
      */}

      {!features.disableEvents && (
        <MapNotification enabled={eventsAvailable} onClick={onEventsClick} />
      )}

      {desktop && (
        <MapPadding start={parseInt(theme.dimensions.drawerWidthDesktop, 10) + parseInt(theme.spacing(1.5), 10)} />
      )}
    </>
  );
};

export default MainMap;
