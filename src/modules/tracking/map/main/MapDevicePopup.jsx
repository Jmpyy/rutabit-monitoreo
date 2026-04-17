import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import maplibregl from 'maplibre-gl';
import { map } from '../core/MapView';
import { formatSpeed, formatTime } from '../../../../common/util/formatter';
import { useTranslation } from '../../../../common/ui/LocalizationProvider';
import { devicesActions, driversActions } from '../../../../app/store';
import fetchOrThrow from '../../../../common/util/fetchOrThrow';
import { useCatchCallback } from '../../../../reactHelper';

// Funciones Helper para estilizar nuestro Globo Táctico
const createCyberPopupHTML = (device, position, speed, lastUpdate, driverName, addressText, canShare) => {
  const battery = position?.attributes?.batteryLevel;
  const showBattery = battery !== undefined ? `${battery}%` : 'N/A';
  const batteryColor = battery < 20 ? '#FF4757' : '#00C853';
  const isMoving = position?.speed > 0;
  
  const ignition = position?.attributes?.ignition;
  const ignitionText = ignition ? 'ON' : 'OFF';
  const ignitionColor = ignition ? '#00E5FF' : '#aaaaaa';
  
  const odometer = position?.attributes?.totalDistance ? (position.attributes.totalDistance / 1000).toFixed(1) + ' km' : 'N/A';
  
  const lat = position?.latitude?.toFixed(5) || '0.00000';
  const lon = position?.longitude?.toFixed(5) || '0.00000';
  
  const mapsLink = `http://maps.google.com/?q=${position?.latitude},${position?.longitude}`;
  
  return `
    <div style="font-family: 'Rajdhani', sans-serif; background: rgba(5, 17, 48, 0.95); backdrop-filter: blur(10px); 
                border: 1px solid rgba(0, 229, 255, 0.4); border-radius: 8px; padding: 12px; color: #fff;
                box-shadow: 0 5px 20px rgba(0, 229, 255, 0.2); min-width: 260px;">
      <div style="font-weight: 700; font-size: 1.2rem; color: #00E5FF; border-bottom: 1px solid rgba(0,229,255,0.2); padding-bottom: 6px; margin-bottom: 10px; text-transform: uppercase;">
        ${device?.name || 'DESCONOCIDO'}
      </div>
      
      <!-- Cuadrícula de Datos Tácticos -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
        <div>
          <div style="color: rgba(255,255,255,0.5); font-size: 0.65rem; font-family: 'Inter', sans-serif; letter-spacing: 0.5px;">VELOCIDAD</div>
          <div style="font-weight: bold; font-size: 1rem; color: ${isMoving ? '#00E5FF' : '#fff'}">${speed}</div>
        </div>
        <div>
          <div style="color: rgba(255,255,255,0.5); font-size: 0.65rem; font-family: 'Inter', sans-serif; letter-spacing: 0.5px;">IGNICIÓN</div>
          <div style="font-weight: bold; font-size: 1rem; color: ${ignitionColor}">${ignitionText}</div>
        </div>
        
        <div style="grid-column: span 2;">
          <div style="color: rgba(255,255,255,0.5); font-size: 0.65rem; font-family: 'Inter', sans-serif; letter-spacing: 0.5px;">CONDUCTOR</div>
          <div style="font-weight: bold; font-size: 1rem; color: ${driverName !== 'No Identificado' ? '#fff' : 'rgba(255,255,255,0.5)'}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;" title="${driverName}">
            ${driverName}
          </div>
        </div>
        
        <div>
          <div style="color: rgba(255,255,255,0.5); font-size: 0.65rem; font-family: 'Inter', sans-serif; letter-spacing: 0.5px;">BATERÍA</div>
          <div style="font-weight: bold; font-size: 0.95rem; color: ${batteryColor}">${showBattery}</div>
        </div>
        <div>
          <div style="color: rgba(255,255,255,0.5); font-size: 0.65rem; font-family: 'Inter', sans-serif; letter-spacing: 0.5px;">ODÓMETRO</div>
          <div style="font-weight: bold; font-size: 0.95rem; color: #fff">${odometer}</div>
        </div>
      </div>
      
      <!-- Footer del Globo con Ubicación/Coords -->
      <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 8px; margin-bottom: 12px;">
         <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 4px;">
            <span style="color: rgba(255,255,255,0.5)">COORDENADAS</span>
            <span style="font-weight: bold; color: rgba(255,255,255,0.8); font-family: monospace;">${lat}, ${lon}</span>
         </div>
         <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 4px;">
            <span style="color: rgba(255,255,255,0.5)">ACTUALIZADO</span>
            <span style="font-weight: bold; color: #fff">${lastUpdate}</span>
         </div>
         <div style="display: flex; flex-direction: column; font-size: 0.75rem;">
            <span style="color: rgba(255,255,255,0.5)">UBICACIÓN</span>
            <span style="font-weight: bold; color: rgba(0, 229, 255, 0.9); line-height: 1.2; max-height: 48px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical;" title="${addressText}">
              ${addressText}
            </span>
         </div>
      </div>
      
      <!-- Botones de Acción -->
      <div style="display: flex; gap: 8px; border-top: 1px solid rgba(0,229,255,0.2); padding-top: 8px;">
        <a href="${mapsLink}" target="_blank" style="flex: 1; text-align: center; text-decoration: none; padding: 6px; background: rgba(255,255,255,0.1); border-radius: 4px; color: #fff; font-size: 0.75rem; border: 1px solid rgba(255,255,255,0.2); transition: all 0.2s;">
          MAPS
        </a>
        <button id="cyber-btn-geofence" style="flex: 1; cursor: pointer; padding: 6px; background: rgba(0,229,255,0.1); border-radius: 4px; color: #00E5FF; font-size: 0.75rem; border: 1px solid rgba(0,229,255,0.3); transition: all 0.2s;">
          GEOCERCA
        </button>
        ${canShare ? `
        <button id="cyber-btn-share" style="flex: 1; cursor: pointer; padding: 6px; background: rgba(0,229,255,0.1); border-radius: 4px; color: #00E5FF; font-size: 0.75rem; border: 1px solid rgba(0,229,255,0.3); transition: all 0.2s;">
          COMPARTIR
        </button>
        ` : ''}
      </div>
    </div>
  `;
};

const MapDevicePopup = ({ mapReady }) => {
  const t = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentId = useSelector((state) => state.devices.selectedId);
  const position = useSelector((state) => state.session.positions[currentId]);
  const device = useSelector((state) => state.devices.items[currentId]);
  
  const drivers = useSelector((state) => state.drivers.items);
  const shareDisabled = useSelector((state) => state.session.server.attributes.disableShare);
  const user = useSelector((state) => state.session.user);
  const geocoderEnabled = useSelector((state) => state.session.server.geocoderEnabled);

  const canShare = !shareDisabled && !user?.temporary;

  const [address, setAddress] = useState('');

  // Efecto para buscar la dirección si no está en la DB
  useEffect(() => {
    let active = true;
    if (position && !position.address && geocoderEnabled) {
      setAddress('Buscando dirección vía Satélite...');
      const lat = position.latitude;
      const lon = position.longitude;
      const query = new URLSearchParams({ latitude: lat, longitude: lon });
      fetchOrThrow(`/api/server/geocode?${query.toString()}`)
        .then(res => res.text())
        .then(text => {
          if (active) setAddress(text);
        })
        .catch(() => {
          if (active) setAddress('Error de Geolocalización');
        });
    } else {
      setAddress(position?.address || 'Sin Servidor de Geocoding');
    }
    return () => { active = false; };
  }, [position?.latitude, position?.longitude, position?.address, geocoderEnabled]);

  // Manejador para iniciar creación de geocerca
  const handleGeofence = () => {
    // Te lleva a la ventana de crear nueva geocerca sin crear la redonda de 50m sucia.
    if (currentId) navigate('/settings/geofence');
  };

  // Manejador para compartir
  const handleShare = () => {
    if (currentId) navigate(`/settings/device/${currentId}/share`);
  };

  useEffect(() => {
    if (Object.keys(drivers).length === 0) {
      fetchOrThrow('/api/drivers')
        .then(response => response.json())
        .then(data => dispatch(driversActions.refresh(data)))
        .catch(() => { });
    }
  }, [dispatch, drivers]);

  const popupRef = useRef(null);

  // Efecto para ocultar el popup a distancias lejanas (Zoom del Mapa)
  useEffect(() => {
    if (!mapReady || !map) return;
    
    const handleZoom = () => {
      const popupNode = document.querySelector('.cyber-popup');
      if (popupNode) {
         // Si el zoom está muy alejado (ej. < 11), lo escondemos
         if (map.getZoom() < 11) {
             popupNode.style.display = 'none';
         } else {
             popupNode.style.display = 'block';
         }
      }
    };
    
    // Escuchar cambios de zoom
    map.on('zoom', handleZoom);
    return () => map.off('zoom', handleZoom);
  }, [mapReady]);

  // Mantenimiento y HTML injection optimizado (Sin Destrucción)
  useEffect(() => {
    if (!mapReady || !map) return;

    // Si deseleccionamos todos, matamos al globo si existe
    if (!currentId || !position || !device) {
      if (popupRef.current) {
        popupRef.current.remove();
        popupRef.current = null;
      }
      return;
    }

    const speed = formatSpeed(position.speed, 'kmh', t);
    const lastUpdate = formatTime(position.serverTime, 'time');
    
    // Buscar conductor
    const driverUniqueId = position.attributes?.driverUniqueId || device.attributes?.driverUniqueId;
    let driverName = 'No Identificado';
    if (driverUniqueId) {
       const foundDriver = Object.values(drivers).find(d => d.uniqueId === driverUniqueId || d.id === driverUniqueId);
       driverName = foundDriver ? foundDriver.name : driverUniqueId;
    }

    const htmlContent = createCyberPopupHTML(device, position, speed, lastUpdate, driverName, address, canShare);

    // Creamos el popup si aún no existe, UNA SOLA VEZ
    if (!popupRef.current) {
      popupRef.current = new maplibregl.Popup({
        closeButton: true,
        closeOnClick: true,
        offset: [0, -15],
        className: 'cyber-popup',
      });

      // Al destruir el Popup (incluyendo si hacen click en la 'X') limpiamos el Selection state
      popupRef.current.on('close', () => {
        dispatch(devicesActions.selectId(0));
      });
    }

    // SIEMPRE actualizamos posición y contenido y abrimos si no está abierto
    popupRef.current
      .setLngLat([position.longitude, position.latitude])
      .setHTML(htmlContent);
    if (!popupRef.current.isOpen()) {
      popupRef.current.addTo(map);
    }

    // Ocultar proactivamente si se inserta el HTML estando con un zoom lejano
    const popupDOM = document.querySelector('.cyber-popup');
    if (popupDOM && map.getZoom() < 11) {
        popupDOM.style.display = 'none';
    }

    // Adjuntar Event Listeners a los botones inyectados cada vez que cambia el HTML
    setTimeout(() => {
      const btnGeo = document.getElementById('cyber-btn-geofence');
      if (btnGeo) btnGeo.onclick = () => navigate('/settings/geofence');
      
      const btnShare = document.getElementById('cyber-btn-share');
      if (btnShare) btnShare.onclick = () => navigate(`/settings/device/${currentId}/share`);
      
      if (popupDOM) {
        popupDOM.onclick = (e) => e.stopPropagation();
      }
    }, 50);

  }, [currentId, position, device, drivers, t, mapReady, dispatch, address, canShare, navigate]);

  return null;
};

MapDevicePopup.handlesMapReady = true;

export default MapDevicePopup;

