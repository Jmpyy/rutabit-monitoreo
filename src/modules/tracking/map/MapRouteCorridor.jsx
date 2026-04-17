import { useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import pointToLineDistance from '@turf/point-to-line-distance';
import { point } from '@turf/helpers';
import { map } from './core/MapView';

const DEVIATION_KM = 0.05;

// ── Helpers de IDs de MapLibre por corredor ──────────────────────────
const sourceId = (id) => `corridor-src-${id}`;
const layerBuf = (id) => `corridor-buf-${id}`;
const layerLine = (id) => `corridor-line-${id}`;

// ── Añade source + capas para un corredor ───────────────────────────
const addCorridorLayers = (id, geojson, color) => {
  const sid = sourceId(id);
  if (!map.getSource(sid)) {
    map.addSource(sid, { type: 'geojson', data: geojson });
  }
  if (!map.getLayer(layerBuf(id))) {
    map.addLayer({
      id: layerBuf(id),
      type: 'line',
      source: sid,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': color, 'line-width': 40, 'line-opacity': 0.22 },
    });
  }
  if (!map.getLayer(layerLine(id))) {
    map.addLayer({
      id: layerLine(id),
      type: 'line',
      source: sid,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#FFFFFF',
        'line-width': 2,
        'line-opacity': 0.8,
        'line-dasharray': [5, 3],
      },
    });
  }
};

// ── Elimina source + capas de un corredor ───────────────────────────
const removeCorridorLayers = (id) => {
  if (map.getLayer(layerLine(id))) map.removeLayer(layerLine(id));
  if (map.getLayer(layerBuf(id))) map.removeLayer(layerBuf(id));
  if (map.getSource(sourceId(id))) map.removeSource(sourceId(id));
};

const MapRouteCorridor = () => {
  // { [corridorId]: { lineString, color, deviceId } }
  const corridorsRef = useRef({});
  // { [corridorId]: { alerted, deviated } }
  const statusRef = useRef({});

  // Seguimos todos los dispositivos con posición conocida
  const positions = useSelector((state) => state.session.positions || {});

  // ── Re-render tras cambio de estilo del mapa ────────────────────────
  const rebuildAll = useCallback(() => {
    Object.entries(corridorsRef.current).forEach(([id, { lineString, color }]) => {
      addCorridorLayers(id, lineString, color);
      // Restaurar color si estaba en desvío
      if (statusRef.current[id]?.deviated && map.getLayer(layerBuf(id))) {
        map.setPaintProperty(layerBuf(id), 'line-color', '#FF0044');
      }
    });
  }, []);

  useEffect(() => {
    map.on('style.load', rebuildAll);
    return () => map.off('style.load', rebuildAll);
  }, [rebuildAll]);

  // ── Eventos globales del Panel ──────────────────────────────────────
  useEffect(() => {
    const handleAdd = (e) => {
      const { id, lineString, color, deviceId } = e.detail;
      corridorsRef.current[id] = { lineString, color, deviceId };
      statusRef.current[id] = { alerted: false, deviated: false };
      addCorridorLayers(id, lineString, color);
    };

    const handleRemove = (e) => {
      const { id } = e.detail;
      removeCorridorLayers(id);
      delete corridorsRef.current[id];
      delete statusRef.current[id];
    };

    const handleSetColor = (e) => {
      const { id, color } = e.detail;
      if (corridorsRef.current[id]) {
        corridorsRef.current[id].color = color;
        if (!statusRef.current[id]?.deviated && map.getLayer(layerBuf(id))) {
          map.setPaintProperty(layerBuf(id), 'line-color', color);
        }
      }
    };

    const handleClearAll = () => {
      Object.keys(corridorsRef.current).forEach(removeCorridorLayers);
      corridorsRef.current = {};
      statusRef.current = {};
    };

    window.addEventListener('routeCorridor:add', handleAdd);
    window.addEventListener('routeCorridor:remove', handleRemove);
    window.addEventListener('routeCorridor:setColor', handleSetColor);
    window.addEventListener('routeCorridor:clearAll', handleClearAll);
    return () => {
      window.removeEventListener('routeCorridor:add', handleAdd);
      window.removeEventListener('routeCorridor:remove', handleRemove);
      window.removeEventListener('routeCorridor:setColor', handleSetColor);
      window.removeEventListener('routeCorridor:clearAll', handleClearAll);
    };
  }, []);

  // ── Detección de desvío — corre cuando cambian posiciones ───────────
  useEffect(() => {
    Object.entries(corridorsRef.current).forEach(([cid, { lineString, color, deviceId }]) => {
      // Si el corredor no tiene camión asignado, skip
      if (!deviceId) return;
      const pos = positions[deviceId];
      if (!pos) return;

      try {
        const vehPoint = point([pos.longitude, pos.latitude]);
        const distKm = pointToLineDistance(vehPoint, lineString, { units: 'kilometers' });
        const st = statusRef.current[cid] || { alerted: false, deviated: false };

        if (distKm > DEVIATION_KM) {
          if (map.getLayer(layerBuf(cid))) {
            map.setPaintProperty(layerBuf(cid), 'line-color', '#FF0044');
          }
          if (!st.deviated) {
            statusRef.current[cid] = { ...st, deviated: true };
            window.dispatchEvent(new CustomEvent('routeCorridor:deviated', { detail: { id: cid, distMeters: Math.round(distKm * 1000) } }));
          }
        } else {
          if (st.deviated) {
            if (map.getLayer(layerBuf(cid))) {
              map.setPaintProperty(layerBuf(cid), 'line-color', color);
            }
            statusRef.current[cid] = { alerted: false, deviated: false };
            window.dispatchEvent(new CustomEvent('routeCorridor:ontrack', { detail: { id: cid } }));
          }
        }
      } catch (err) {
        console.error(`[MapRouteCorridor] Corredor ${cid}:`, err);
      }
    });
  }, [positions]);

  // ── Cleanup total al desmontar ──────────────────────────────────────
  useEffect(() => () => {
    Object.keys(corridorsRef.current).forEach(removeCorridorLayers);
  }, []);

  return null; // Sin UI — el diálogo vive en el Panel
};

export default MapRouteCorridor;
