import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Divider, Typography, IconButton, Toolbar, Box } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import { makeStyles } from 'tss-react/mui';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import RadarIcon from '@mui/icons-material/Radar';
import { useNavigate } from 'react-router-dom';
import MapView from '../tracking/map/core/MapView';
import MapCurrentLocation from '../tracking/map/MapCurrentLocation';
import MapGeofenceEdit from '../tracking/map/draw/MapGeofenceEdit';
import GeofencesList from './GeofencesList';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import MapGeocoder from '../tracking/map/geocoder/MapGeocoder';
import { errorsActions } from '../../app/store';
import MapScale from '../tracking/map/MapScale';
import BackIcon from '../../common/ui/BackIcon';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import { useAdministrator } from '../../common/util/permissions';
import LockPersonIcon from '@mui/icons-material/LockPerson';

const useCyberStyles = makeStyles()((theme) => ({
  cyberRoot: {
    height: '100%', display: 'flex', flexDirection: 'column',
    backgroundColor: '#020510',
    '&::before': {
      content: '""', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0,
    }
  },
  content: {
    flexGrow: 1, overflow: 'hidden', display: 'flex', flexDirection: 'row', position: 'relative', zIndex: 1,
    [theme.breakpoints.down('sm')]: { flexDirection: 'column-reverse' },
  },
  cyberDrawer: {
    display: 'flex', flexDirection: 'column',
    background: 'rgba(5, 17, 48, 0.85) !important', backdropFilter: 'blur(20px)',
    borderRight: '1px solid rgba(0, 229, 255, 0.3)',
    boxShadow: '5px 0 25px rgba(0,0,0,0.6)',
    [theme.breakpoints.up('sm')]: { width: theme.dimensions.drawerWidthDesktop },
    [theme.breakpoints.down('sm')]: { height: theme.dimensions.drawerHeightPhone, borderRight: 'none', borderTop: '1px solid rgba(0, 229, 255, 0.3)' },
  },
  cyberToolbar: {
    background: 'linear-gradient(180deg, rgba(0, 229, 255, 0.1) 0%, transparent 100%)',
    borderBottom: '1px solid rgba(0, 229, 255, 0.15)',
    padding: '12px 16px', minHeight: '64px',
  },
  headerIconGlow: {
    width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(0, 229, 255, 0.15)',
    border: '1px solid rgba(0, 229, 255, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#00E5FF', boxShadow: '0 0 15px rgba(0, 229, 255, 0.3)', marginRight: '16px',
  },
  title: {
    flexGrow: 1, fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1.2rem', fontWeight: 700, letterSpacing: '1px', textShadow: '0 2px 10px rgba(0,0,0,0.5)',
  },
  actionBtn: {
    color: '#00E5FF !important',
    background: 'rgba(0, 229, 255, 0.05) !important',
    borderRadius: '8px !important',
    padding: '8px !important',
    marginLeft: '8px !important',
    border: '1px solid rgba(0, 229, 255, 0.2) !important',
    transition: 'all 0.2s',
    '&:hover': { background: 'rgba(0, 229, 255, 0.15) !important', boxShadow: '0 0 10px rgba(0, 229, 255, 0.3) !important' },
  },
  fileInput: { display: 'none' },
  mapContainer: { flexGrow: 1, position: 'relative' },
}));

const GeofencesPage = () => {
  const { classes: cyber } = useCyberStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const t = useTranslation();
  
  const admin = useAdministrator();
  const user = useSelector((state) => state.session.user);
  const isDueno = user?.attributes?.role === 'manager';
  
  const hasAccess = (module) => {
    if (admin) return true;
    if (isDueno) return true;
    return user?.attributes?.sidebarAccess?.[module] === true;
  };

  const [selectedGeofenceId, setSelectedGeofenceId] = useState();

  const handleFile = (event) => {
    const files = Array.from(event.target.files);
    const [file] = files;
    const reader = new FileReader();
    reader.onload = async () => {
      const xml = new DOMParser().parseFromString(reader.result, 'text/xml');
      const segment = xml.getElementsByTagName('trkseg')[0];
      const coordinates = Array.from(segment.getElementsByTagName('trkpt'))
        .map((point) => `${point.getAttribute('lat')} ${point.getAttribute('lon')}`)
        .join(', ');
      const area = `LINESTRING (${coordinates})`;
      const newItem = { name: t('sharedGeofence'), area };
      try {
        const response = await fetchOrThrow('/api/geofences', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newItem),
        });
        const item = await response.json();
        navigate(`/settings/geofence/${item.id}`);
      } catch (error) {
        dispatch(errorsActions.push(error.message));
      }
    };
    reader.onerror = (event) => {
      dispatch(errorsActions.push(event.target.error));
    };
    reader.readAsText(file);
  };

  if (!hasAccess('geofences')) {
    return (
      <div className={cyber.cyberRoot}>
        <div className={cyber.content} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px', width: '100%' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2 }} />
          <h2 style={{ fontFamily: '"Rajdhani", sans-serif', color: '#FF4757' }}>ACCESO DENEGADO</h2>
        </div>
      </div>
    );
  }

  return (
    <div className={cyber.cyberRoot}>
      <div className={cyber.content}>
        
        {/* Panel Izquierdo Cyberpunk */}
        <Box className={cyber.cyberDrawer}>
          <Toolbar className={cyber.cyberToolbar}>
            <IconButton edge="start" onClick={() => navigate(-1)} style={{ color: 'rgba(255,255,255,0.7)', marginRight: '8px' }}>
              <BackIcon />
            </IconButton>
            
            <div className={cyber.headerIconGlow}>
              <RadarIcon />
            </div>

            <Typography variant="h6" className={cyber.title}>{t('sharedGeofences').toUpperCase()}</Typography>
            
            <label htmlFor="upload-gpx">
              <input accept=".gpx" id="upload-gpx" type="file" className={cyber.fileInput} onChange={handleFile} />
              <Tooltip title={t('sharedUpload')}>
                <IconButton edge="end" component="span" className={cyber.actionBtn} onClick={() => {}}>
                  <UploadFileIcon size="small" />
                </IconButton>
              </Tooltip>
            </label>
          </Toolbar>
          <GeofencesList onGeofenceSelected={setSelectedGeofenceId} />
        </Box>

        {/* Zona Del Mapa */}
        <div className={cyber.mapContainer}>
          <MapView>
            <MapGeofenceEdit selectedGeofenceId={selectedGeofenceId} />
          </MapView>
          <MapScale />
          <MapCurrentLocation />
          <MapGeocoder />
        </div>
      </div>
    </div>
  );
};

export default GeofencesPage;
