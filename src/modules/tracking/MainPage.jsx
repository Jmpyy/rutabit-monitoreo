import {
  useState, useCallback, useEffect,
} from 'react';
import { useNavigate } from 'react-router-dom';
import GeofenceNewDialog from '../geofencing/GeofenceNewDialog';
import { geometryToArea } from './map/core/mapUtil';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import CyberSidebar from './CyberSidebar';
import { Paper, IconButton, Typography, Snackbar, Alert } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import AdminPanel from '../settings/AdminPanel';
import GeofencesList from '../geofencing/GeofencesList';
import GeofenceEdit from '../geofencing/GeofenceEdit';
import MapGeofenceEdit from './map/draw/MapGeofenceEdit';
import AddIcon from '@mui/icons-material/Add';
import { makeStyles } from 'tss-react/mui';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useDispatch, useSelector } from 'react-redux';
import DeviceList from '../fleet/DeviceList';
import CyberStatusCard from '../fleet/CyberStatusCard';
import StatusCard from '../../common/ui/StatusCard';
import { devicesActions, geofencesActions } from '../../app/store';
import usePersistedState from '../../common/util/usePersistedState';
import EventsDrawer from './EventsDrawer';
import useFilter from './useFilter';
import MainToolbar from './MainToolbar';
import MainMap from './MainMap';
import { useAttributePreference } from '../../common/util/preferences';
import DeviceStatusGrid from '../fleet/DeviceStatusGrid';
import EventsLog from '../analytics/ActivityLogPanel';
import RouteHistory from '../analytics/RouteHistory';
import TacticalReports from '../analytics/TacticalReports';
import RouteCorridorPanel from './RouteCorridorPanel';
import LegajoPanel from './LegajoPanel';
import CalculatorPanel from './CalculatorPanel';
import useDriverExpiryAlerts from '../../common/util/useDriverExpiryAlerts';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const useStyles = makeStyles()((theme) => ({
  root: {
    height: '100%',
    display: 'flex',
    overflow: 'hidden',
    backgroundColor: '#020510',
  },
  contentContainer: {
    flexGrow: 1,
    position: 'relative',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  deviceListOverlay: {
    position: 'absolute',
    top: theme.spacing(1),
    left: theme.spacing(1),
    width: theme.dimensions.drawerWidthDesktop,
    maxHeight: `calc(100% - ${theme.spacing(2)})`,
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    pointerEvents: 'none', // Allow clicks to pass through spacer areas if any
    [theme.breakpoints.down('md')]: {
      width: '100%',
      left: 0,
      top: 0,
      height: '100%',
      maxHeight: '100%',
      // On mobile, if open, it covers everything, so pointerEvents should be auto for the whole overlay if we want interactions
      // But we handled that in devicePaper
    }
  },
  devicePaper: {
    pointerEvents: 'auto',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'rgba(5, 17, 48, 0.9) !important', // Styled to match
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(0, 229, 255, 0.2)',
    boxShadow: '0 0 20px rgba(0, 0, 0, 0.5)',
    color: '#fff',
    borderRadius: '12px !important',
    overflow: 'hidden',
  },
  mapContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 0,
  },
  mobileBtnGroup: {
    position: 'absolute',
    top: theme.spacing(2),
    left: theme.spacing(2),
    zIndex: 20,
    display: 'flex',
    gap: theme.spacing(1),
    [theme.breakpoints.up('md')]: {
      display: 'none',
    }
  },
  mobileBtn: {
    backgroundColor: 'rgba(5, 17, 48, 0.8)',
    backdropFilter: 'blur(5px)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '8px',
    color: '#00E5FF',
    width: '40px',
    height: '40px',
    '&:hover': {
      backgroundColor: 'rgba(0, 229, 255, 0.2)',
      boxShadow: '0 0 10px rgba(0, 229, 255, 0.4)',
    },
  }
}));

const MainPage = () => {
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();

  const desktop = useMediaQuery(theme.breakpoints.up('md'));


  const authenticated = useSelector((state) => Boolean(state.session.user));
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);
  const positions = useSelector((state) => state.session.positions);
  const [filteredPositions, setFilteredPositions] = useState([]);
  const selectedPosition = filteredPositions.find((position) => selectedDeviceId && position.deviceId === selectedDeviceId);

  const [filteredDevices, setFilteredDevices] = useState([]);

  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = usePersistedState('filter', {
    statuses: [],
    groups: [],
  });
  const [filterSort, setFilterSort] = usePersistedState('filterSort', '');
  const [filterMap, setFilterMap] = usePersistedState('filterMap', false);

  const [activeView, setActiveView] = useState('map'); // 'map', 'geofences', 'users'
  const [editingGeofenceId, setEditingGeofenceId] = useState(null);
  const [viewGeofenceId, setViewGeofenceId] = useState(null);
  const [devicesOpen, setDevicesOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [drawTrigger, setDrawTrigger] = useState(0);
  const [filterCategory, setFilterCategory] = useState('TODAS');
  const [snackError, setSnackError] = useState('');

  // Alertas de vencimiento de documentos de choferes
  const { alerts: driverAlerts, open: driverAlertOpen, dismiss: dismissDriverAlert } = useDriverExpiryAlerts(authenticated);

  // En móvil: cerrar el panel de dispositivos automáticamente al seleccionar uno
  useEffect(() => {
    if (!desktop && selectedDeviceId) {
      setDevicesOpen(false);
    }
  }, [desktop, selectedDeviceId]);

  const onEventsClick = useCallback(() => setEventsOpen(true), [setEventsOpen]);

  useFilter(keyword, filter, filterSort, filterMap, positions, setFilteredDevices, setFilteredPositions);

  const handleSidebarItemClick = (key) => {
    if (key === 'settings') {
      navigate('/settings/preferences');
      return;
    }
    if (key === 'users') {
      navigate('/settings/users');
      return;
    }
    if (key === 'drivers') {
      setActiveView('drivers');
      setDevicesOpen(false);
      return;
    }
    if (key === 'calculator') {
      setActiveView('calculator');
      setDevicesOpen(false);
      return;
    }
    if (key === 'map') {
      if (activeView === 'map') {
        setDevicesOpen(!devicesOpen);
      } else {
        setActiveView(key);
        setDevicesOpen(true);
      }
    } else {
      setActiveView(key);
      setEditingGeofenceId(null);
      setDevicesOpen(false);
    }
  };

  const [newGeofenceGeometry, setNewGeofenceGeometry] = useState(null);

  const handleGeofenceCreated = useCallback((feature) => {
    setNewGeofenceGeometry(feature.geometry);
  }, []);

  // Esta función ahora será la encargada de limpiar todo al cerrar
  const handleCloseNewGeofence = useCallback(() => {
    setNewGeofenceGeometry(null);
    setDrawTrigger(0); // Reseteamos a 0 para indicar "parar/limpiar"
  }, [setNewGeofenceGeometry, setDrawTrigger]);

  const handleSaveNewGeofence = async ({ name, category }) => {
    try {
      const area = newGeofenceGeometry ? geometryToArea(newGeofenceGeometry) : 0;
      const newItem = {
        name,
        area,
        attributes: { category }
      };
      const response = await fetchOrThrow('/api/geofences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
      const savedItem = await response.json();
      dispatch(geofencesActions.update([savedItem]));

      // Limpiamos después de guardar exitosamente
      handleCloseNewGeofence();
    } catch (error) {
      console.error(error);
      setSnackError('Error guardando geocerca: ' + error.message);
    }
  };

  return (
    <div className={classes.root}>
      <CyberSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        variant={desktop ? 'permanent' : 'temporary'}
        onItemClick={handleSidebarItemClick}
        selectedView={activeView}
      />

      <div className={classes.contentContainer}>
        <div className={classes.mapContainer}>
          <MainMap
            // SI ESTAMOS EN HISTORIAL, PASAMOS LISTA VACÍA PARA LIMPIAR EL MAPA
            filteredPositions={activeView === 'history' ? [] : filteredPositions}
            selectedPosition={selectedPosition}
            onEventsClick={onEventsClick}
            filterCategory={filterCategory}
            viewGeofenceId={viewGeofenceId}
          />
          {/* Panel flotante de Corredor de Ruta — siempre visible cuando está activo */}
          {activeView === 'corridor' && (
            <RouteCorridorPanel onClose={() => setActiveView('map')} />
          )}
        </div>

        {/* --- AGREGAR ESTO: MÓDULO HISTORIAL DE RUTAS --- */}
        {activeView === 'history' && (
          <RouteHistory onClose={() => setActiveView('map')} />
        )}

        {/* --- NUEVO: VISTA DE PANEL DE ESTADO (Cubre el mapa) --- */}
        {activeView === 'devices' && (
          <DeviceStatusGrid />
        )}

        {/* --- LEGAJO DE CHOFERES --- */}
        {activeView === 'drivers' && (
          <LegajoPanel onClose={() => setActiveView('map')} />
        )}

        {/* --- COTIZADOR DE VIAJES --- */}
        {activeView === 'calculator' && (
          <CalculatorPanel onClose={() => setActiveView('map')} />
        )}

        {/* --- MÓDULO DE EVENTOS (BITÁCORA) --- */}
        {activeView === 'events' && (
          <EventsLog />
        )}

        {/* --- MÓDULO REPORTES TÁCTICOS --- */}
        {activeView === 'reports' && (
          <TacticalReports onClose={() => setActiveView('map')} />
        )}


        {/* MAP DRAWING TOOLS (Geocercas personalizadas) */}
        {activeView === 'geofences' && (
          <MapGeofenceEdit
            selectedGeofenceId={editingGeofenceId}
            onGeofenceCreated={handleGeofenceCreated}
            drawTrigger={drawTrigger}
            filterCategory={filterCategory}
          />
        )}

        <GeofenceNewDialog
          open={!!newGeofenceGeometry}
          onClose={handleCloseNewGeofence}
          onSave={handleSaveNewGeofence}
        />

        {/* Mobile Buttons */}
        {!desktop && (
          <div className={classes.mobileBtnGroup}>
            <IconButton
              className={classes.mobileBtn}
              onClick={() => setSidebarOpen(true)}
            >
              <MenuIcon />
            </IconButton>
            {/* Only show List button if we are in Map view but list is closed */}
            {activeView === 'map' && !devicesOpen && (
              <IconButton
                className={classes.mobileBtn}
                onClick={() => setDevicesOpen(true)}
              >
                <FormatListBulletedIcon />
              </IconButton>
            )}
          </div>
        )}

        {/* DEVICE LIST OVERLAY (Map View) */}
        {activeView === 'map' && devicesOpen && (
          <div className={classes.deviceListOverlay}>
            <Paper className={classes.devicePaper} elevation={3}>
              <MainToolbar
                filteredDevices={filteredDevices}
                devicesOpen={devicesOpen}
                setDevicesOpen={setDevicesOpen}
                keyword={keyword}
                setKeyword={setKeyword}
                filter={filter}
                setFilter={setFilter}
                filterSort={filterSort}
                setFilterSort={setFilterSort}
                filterMap={filterMap}
                setFilterMap={setFilterMap}
                onMenuClick={() => setSidebarOpen(true)}
              />
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <DeviceList devices={filteredDevices} />
              </div>
            </Paper>
          </div>
        )}

        {/* GEOFENCES OVERLAY */}
        {activeView === 'geofences' && (
          <AdminPanel
            title={editingGeofenceId ? "Editar Geocerca" : "Geocercas"}
            onClose={() => setActiveView('map')}
          >
            {editingGeofenceId ? (
              <GeofenceEdit
                id={editingGeofenceId}
                onSave={() => setEditingGeofenceId(null)}
                onCancel={() => setEditingGeofenceId(null)}
              />
            ) : (
              <GeofencesList
                onGeofenceSelected={(id) => setViewGeofenceId(id)}
                onGeofenceEdit={(id) => setEditingGeofenceId(id)}
                onStartDraw={() => setDrawTrigger(Date.now())}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
              />
            )}
          </AdminPanel>
        )}

        {/* USERS OVERLAY */}
        {activeView === 'users' && (
          <AdminPanel
            title="Usuarios"
            onClose={() => setActiveView('map')}
          >
            <div style={{ padding: '20px', color: '#fff', textAlign: 'center' }}>
              <Typography style={{ fontFamily: 'Rajdhani', fontSize: '1.2rem', color: '#00E5FF' }}>
                Módulo de Usuarios
              </Typography>
              <Typography variant="body2" style={{ opacity: 0.7, marginTop: '8px' }}>
                Funcionalidad completa en desarrollo.
              </Typography>
            </div>
          </AdminPanel>
        )}

        <EventsDrawer open={eventsOpen} onClose={() => setEventsOpen(false)} />

      </div>

      {/* Alerta global de vencimientos de choferes */}
      <Snackbar
        open={driverAlertOpen}
        onClose={dismissDriverAlert}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 80, md: 24 } }}
      >
        <Alert
          severity="warning"
          onClose={dismissDriverAlert}
          sx={{
            fontFamily: '"Rajdhani", sans-serif',
            background: 'rgba(25, 12, 0, 0.95)',
            border: '1px solid rgba(255,140,0,0.4)',
            color: '#fff',
            display: 'flex',
            alignItems: 'flex-start',
            boxShadow: '0 8px 32px rgba(255,140,0,0.15)',
            backdropFilter: 'blur(10px)',
          }}
          icon={<WarningAmberIcon sx={{ color: '#FF8C00', mt: 0.5 }} />}
        >
          <div style={{ fontWeight: 700, marginBottom: '4px', letterSpacing: '0.5px' }}>
            ATENCIÓN: DOCUMENTOS POR VENCER
          </div>
          <div style={{ fontSize: '0.85rem', fontFamily: '"Inter", sans-serif', opacity: 0.85, lineHeight: 1.5 }}>
            {driverAlerts.slice(0, 2).map((a, i) => (
              <div key={i}>• {a.driverName}: {a.fields.map(f => f.label).join(', ')}</div>
            ))}
            {driverAlerts.length > 2 && <div>• Y {driverAlerts.length - 2} conductor(es) más...</div>}
          </div>
          <div
            onClick={() => {
              setActiveView('drivers');
              setDevicesOpen(false);
              dismissDriverAlert();
            }}
            style={{
              marginTop: '6px', fontSize: '0.8rem', color: '#FF8C00',
              cursor: 'pointer', textDecoration: 'underline', fontWeight: 600
            }}
          >
            Ver panel de Legajos
          </div>
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!snackError}
        autoHideDuration={5000}
        onClose={() => setSnackError('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="error"
          onClose={() => setSnackError('')}
          sx={{ fontFamily: 'Rajdhani', background: 'rgba(20,5,5,0.97)', border: '1px solid rgba(255,71,87,0.4)', color: '#fff' }}
        >
          {snackError}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default MainPage;
