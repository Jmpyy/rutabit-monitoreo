import { useId, useCallback, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { map } from './core/MapView';
import { formatTime, getStatusColor } from '../../../common/util/formatter';
import { mapImages, mapIconKey } from './core/preloadImages';
import { useAttributePreference } from '../../../common/util/preferences';
import { useCatchCallback } from '../../../reactHelper';
import { findFonts } from './core/mapUtil';

const restoreImages = () => {
  Object.entries(mapImages).forEach(([key, value]) => {
    if (!map.hasImage(key)) {
      map.addImage(key, value, { pixelRatio: window.devicePixelRatio });
    }
  });
};

const MapPositions = ({ positions, onMapClick, onMarkerClick, showStatus, selectedPosition, titleField }) => {
  const id = useId();
  const clusters = `${id}-clusters`;
  const selected = `${id}-selected`;

  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const iconScale = useAttributePreference('iconScale', desktop ? 0.75 : 1);

  const devices = useSelector((state) => state.devices.items);
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);

  const mapCluster = useAttributePreference('mapCluster', true);
  const directionType = useAttributePreference('mapDirection', 'selected');

  // Ref para controlar si ya se montaron las capas en la sesión actual de estilo
  const layersInitialized = useRef(false);

  const createFeature = (devices, position, selectedPositionId) => {
    const device = devices[position.deviceId];
    let showDirection;
    switch (directionType) {
      case 'none':
        showDirection = false;
        break;
      case 'all':
        showDirection = position.course > 0;
        break;
      default:
        showDirection = selectedPositionId === position.id && position.course > 0;
        break;
    }
    return {
      id: position.id,
      deviceId: position.deviceId,
      name: device.name,
      fixTime: formatTime(position.fixTime, 'seconds'),
      category: mapIconKey(device.category),
      color: showStatus ? position.attributes.color || getStatusColor(device.status) : 'neutral',
      rotation: position.course,
      direction: showDirection,
    };
  };

  const onMouseEnter = () => map.getCanvas().style.cursor = 'pointer';
  const onMouseLeave = () => map.getCanvas().style.cursor = '';

  const onMapClickCallback = useCallback((event) => {
    if (!event.defaultPrevented && onMapClick) {
      onMapClick(event.lngLat.lat, event.lngLat.lng);
    }
  }, [onMapClick]);

  const onMarkerClickCallback = useCallback((event) => {
    event.preventDefault();
    if (event.originalEvent) {
      event.originalEvent.stopPropagation();
    }
    const feature = event.features[0];
    if (onMarkerClick) {
      onMarkerClick(feature.properties.id, feature.properties.deviceId);
    }
  }, [onMarkerClick]);

  const onClusterClick = useCatchCallback(async (event) => {
    event.preventDefault();
    const features = map.queryRenderedFeatures(event.point, {
      layers: [clusters],
    });
    const clusterId = features[0].properties.cluster_id;
    const zoom = await map.getSource(id).getClusterExpansionZoom(clusterId);
    map.easeTo({
      center: features[0].geometry.coordinates,
      zoom,
    });
  }, [clusters]);

  // Función para actualizar datos (extraída para reutilizar)
  const updateData = useCallback(() => {
    [id, selected].forEach((source) => {
      const src = map.getSource(source);
      if (src) {
        src.setData({
          type: 'FeatureCollection',
          features: positions.filter((it) => devices.hasOwnProperty(it.deviceId))
            .filter((it) => (source === id ? it.deviceId !== selectedDeviceId : it.deviceId === selectedDeviceId))
            .map((position) => ({
              type: 'Feature',
              geometry: {
                type: 'Point',
                coordinates: [position.longitude, position.latitude],
              },
              properties: createFeature(devices, position, selectedPosition && selectedPosition.id),
            })),
        });
      }
    });
  }, [id, selected, positions, devices, selectedDeviceId, selectedPosition, directionType, showStatus, titleField]);

  const initLayers = useCallback(() => {
    restoreImages();
    if (!map.getSource(id)) {
      map.addSource(id, {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [],
        },
        cluster: mapCluster,
        clusterMaxZoom: 14,
        clusterRadius: 50,
      });
    }
    if (!map.getSource(selected)) {
      map.addSource(selected, {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [],
        },
      });
    }

    [id, selected].forEach((source) => {
      if (!map.getLayer(source)) {
        map.addLayer({
          id: source,
          type: 'symbol',
          source,
          filter: ['!has', 'point_count'],
          layout: {
            'icon-image': '{category}-{color}',
            'icon-size': iconScale,
            'icon-allow-overlap': true,
            'text-field': `{${titleField || 'name'}}`,
            'text-allow-overlap': true,
            'text-anchor': 'bottom',
            'text-offset': [0, -2 * iconScale],
            'text-font': findFonts(map),
            'text-size': 12,
            'symbol-sort-key': ['get', 'id'],
          },
          paint: {
            'text-halo-color': 'white',
            'text-halo-width': 2,
          },
        });
      }

      const directionLayerId = `direction-${source}`;
      if (!map.getLayer(directionLayerId)) {
        map.addLayer({
          id: directionLayerId,
          type: 'symbol',
          source,
          filter: [
            'all',
            ['!has', 'point_count'],
            ['==', 'direction', true],
          ],
          layout: {
            'icon-image': 'direction',
            'icon-size': iconScale,
            'icon-allow-overlap': true,
            'icon-rotate': ['get', 'rotation'],
            'icon-rotation-alignment': 'map',
          },
        });
      }

      // Re-bind events just in case
      map.off('mouseenter', source, onMouseEnter);
      map.off('mouseleave', source, onMouseLeave);
      map.off('click', source, onMarkerClickCallback);
      map.on('mouseenter', source, onMouseEnter);
      map.on('mouseleave', source, onMouseLeave);
      map.on('click', source, onMarkerClickCallback);
    });

    if (!map.getLayer(clusters)) {
      map.addLayer({
        id: clusters,
        type: 'symbol',
        source: id,
        filter: ['has', 'point_count'],
        layout: {
          'icon-image': 'background',
          'icon-size': iconScale,
          'text-field': '{point_count_abbreviated}',
          'text-font': findFonts(map),
          'text-size': 14,
        },
      });
    }

    map.off('mouseenter', clusters, onMouseEnter);
    map.off('mouseleave', clusters, onMouseLeave);
    map.off('click', clusters, onClusterClick);
    map.off('click', onMapClickCallback);

    map.on('mouseenter', clusters, onMouseEnter);
    map.on('mouseleave', clusters, onMouseLeave);
    map.on('click', clusters, onClusterClick);
    map.on('click', onMapClickCallback);

    layersInitialized.current = true;

    // CRITICAL FIX: Repopulate data immediately after restoring layers
    updateData();

  }, [id, clusters, selected, mapCluster, iconScale, titleField, onMarkerClickCallback, onClusterClick, onMapClickCallback, updateData]);

  useEffect(() => {
    initLayers();

    const onStyleData = () => {
      initLayers();
      updateData();
    };

    map.on('style.load', onStyleData);

    return () => {
      map.off('style.load', onStyleData);

      map.off('mouseenter', clusters, onMouseEnter);
      map.off('mouseleave', clusters, onMouseLeave);
      map.off('click', clusters, onClusterClick);
      map.off('click', onMapClickCallback);

      if (map.getLayer(clusters)) {
        map.removeLayer(clusters);
      }

      [id, selected].forEach((source) => {
        map.off('mouseenter', source, onMouseEnter);
        map.off('mouseleave', source, onMouseLeave);
        map.off('click', source, onMarkerClickCallback);

        if (map.getLayer(source)) {
          map.removeLayer(source);
        }
        if (map.getLayer(`direction-${source}`)) {
          map.removeLayer(`direction-${source}`);
        }
        if (map.getSource(source)) {
          map.removeSource(source);
        }
      });
    };
  }, [initLayers, clusters, id, selected, onMapClickCallback, onMarkerClickCallback, onClusterClick]);

  // Update data when positions/devices/etc change
  useEffect(() => {
    updateData();
  }, [updateData]);

  return null;
};

export default MapPositions;
