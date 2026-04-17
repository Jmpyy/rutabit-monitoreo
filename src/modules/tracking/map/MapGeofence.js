import maplibregl from 'maplibre-gl';
import { useId, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useTheme } from '@mui/material/styles';
import { map } from './core/MapView';
import { findFonts, geofenceToFeature } from './core/mapUtil';
import { useAttributePreference } from '../../../common/util/preferences';

const MapGeofence = ({ filterCategory, viewGeofenceId }) => {
  const id = useId();
  const theme = useTheme();

  const mapGeofences = useAttributePreference('mapGeofences', true);
  const geofences = useSelector((state) => state.geofences.items);

  const categoryColors = {
    'BASES': '#00FF00',
    'CLIENTES': '#00E5FF',
    'ZONA PELIGROS': '#FF0000',
    'OTROS': '#FFA500',
  };

  const defaultColor = theme.palette.geometry?.main || '#777777';

  // Build the GeoJSON features from the current Redux state
  const buildFeatures = useCallback(() => Object.values(geofences)
    .filter((geofence) => {
      if (geofence.attributes?.hide) return false;
      if (filterCategory && filterCategory !== 'TODAS') {
        return geofence.attributes?.category === filterCategory;
      }
      return true;
    })
    .map((geofence) => {
      const feature = geofenceToFeature(theme, geofence);
      const cat = geofence.attributes?.category;
      feature.properties.color = (cat && categoryColors[cat]) ? categoryColors[cat] : defaultColor;
      return feature;
    }), [geofences, filterCategory, theme, defaultColor]);

  // Push current data into the map source (if it exists)
  const updateData = useCallback(() => {
    const source = map.getSource(id);
    if (source) {
      source.setData({
        type: 'FeatureCollection',
        features: buildFeatures(),
      });
    }
  }, [id, buildFeatures]);

  // Create the MapLibre source + layers, then populate with current data
  const initLayers = useCallback(() => {
    if (!mapGeofences) return;

    if (!map.getSource(id)) {
      map.addSource(id, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
    }

    if (!map.getLayer('geofences-fill')) {
      map.addLayer({
        source: id,
        id: 'geofences-fill',
        type: 'fill',
        filter: ['all', ['==', '$type', 'Polygon']],
        paint: {
          'fill-color': ['get', 'color'],
          'fill-outline-color': ['get', 'color'],
          'fill-opacity': 0.4,
        },
      });
    }

    if (!map.getLayer('geofences-line')) {
      map.addLayer({
        source: id,
        id: 'geofences-line',
        type: 'line',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['get', 'width'],
          'line-opacity': ['get', 'opacity'],
        },
      });
    }

    if (!map.getLayer('geofences-title')) {
      map.addLayer({
        source: id,
        id: 'geofences-title',
        type: 'symbol',
        layout: {
          'text-field': '{name}',
          'text-font': findFonts(map),
          'text-size': 12,
        },
        paint: {
          'text-halo-color': 'white',
          'text-halo-width': 1,
        },
      });
    }

    // Populate with current geofences right away
    updateData();
  }, [id, mapGeofences, updateData]);

  // Mount: init layers + subscribe to style changes so layers survive map style switches
  useEffect(() => {
    if (!mapGeofences) return () => {};

    initLayers();

    const onStyleLoad = () => {
      initLayers();
    };

    map.on('style.load', onStyleLoad);

    return () => {
      map.off('style.load', onStyleLoad);
      if (map.getLayer('geofences-title')) map.removeLayer('geofences-title');
      if (map.getLayer('geofences-line')) map.removeLayer('geofences-line');
      if (map.getLayer('geofences-fill')) map.removeLayer('geofences-fill');
      if (map.getSource(id)) map.removeSource(id);
    };
  }, [mapGeofences, id, initLayers]);

  // Re-push data whenever geofences store or filter changes
  useEffect(() => {
    updateData();
  }, [updateData]);

  // Center View on Selection
  useEffect(() => {
    if (viewGeofenceId && geofences[viewGeofenceId]) {
      const geofence = geofences[viewGeofenceId];
      const feature = geofenceToFeature(theme, geofence);

      if (!feature || !feature.geometry) return;

      let { coordinates } = feature.geometry;
      if (feature.geometry.type === 'Polygon') {
        coordinates = coordinates[0];
      }

      try {
        const bounds = coordinates.reduce(
          (b, coordinate) => b.extend(coordinate),
          new maplibregl.LngLatBounds(coordinates[0], coordinates[1]),
        );

        const canvas = map.getCanvas();
        map.fitBounds(bounds, {
          padding: Math.min(canvas.width, canvas.height) * 0.1,
          maxZoom: 15,
        });
      } catch (e) {
        console.error('Error centering geofence', e);
      }
    }
  }, [viewGeofenceId, geofences, theme]);

  return null;
};

export default MapGeofence;
