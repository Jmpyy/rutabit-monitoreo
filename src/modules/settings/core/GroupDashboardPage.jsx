import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Typography, Box, Grid } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import PeopleIcon from '@mui/icons-material/People';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import EditIcon from '@mui/icons-material/Edit';
import MapIcon from '@mui/icons-material/Map';
import PersonPinIcon from '@mui/icons-material/PersonPin';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SettingsMenu from './components/SettingsMenu';
import PageLayout from '../../../common/ui/PageLayout';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { useAdministrator } from '../../../common/util/permissions';
import LockPersonIcon from '@mui/icons-material/LockPerson';

const useStyles = makeStyles()((theme) => ({
  root: {
    padding: '32px',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    backgroundColor: '#020510',
    overflow: 'auto',
    '&::before': { // Grid Background
      content: '""',
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.05) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none',
    },
    '&::after': { // Radial Glow
      content: '""',
      position: 'absolute',
      top: '-20%', left: '50%',
      transform: 'translateX(-50%)',
      width: '80%', height: '60%',
      background: 'radial-gradient(ellipse at center, rgba(0, 229, 255, 0.15) 0%, rgba(2, 5, 16, 0) 70%)',
      pointerEvents: 'none',
      zIndex: 0,
    }
  },
  contentWrapper: {
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
  },
  
  // ── HEADER HOLOGRÁFICO ──
  headerCard: {
    background: 'rgba(5, 17, 48, 0.4)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(0, 229, 255, 0.15)',
    borderTop: '2px solid #00E5FF',
    borderRadius: '8px',
    padding: '32px 40px',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5), inset 0 0 30px rgba(0, 229, 255, 0.05)',
    overflow: 'hidden',
    '&::after': {
      content: '""',
      position: 'absolute',
      top: 0, right: 0,
      width: '150px', height: '100%',
      background: 'linear-gradient(90deg, transparent, rgba(0, 229, 255, 0.05))',
      transform: 'skewX(-45deg) translateX(50px)',
    }
  },
  headerIconGlow: {
    width: '64px', height: '64px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.2) 0%, rgba(0, 229, 255, 0.05) 100%)',
    border: '1px solid rgba(0, 229, 255, 0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#00E5FF',
    boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)',
    flexShrink: 0,
  },
  headerTitleGroup: {
    display: 'flex', flexDirection: 'column',
  },
  titlePre: {
    fontFamily: '"Rajdhani", sans-serif',
    color: '#00E5FF',
    letterSpacing: '3px',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    fontWeight: 600,
    marginBottom: '4px',
  },
  titleMain: {
    fontFamily: '"Rajdhani", sans-serif',
    color: '#fff',
    fontSize: '2.5rem',
    fontWeight: 700,
    letterSpacing: '2px',
    lineHeight: 1.1,
    textShadow: '0 2px 10px rgba(0,0,0,0.5)',
  },
  
  // ── TARJETAS DE MÓDULOS ──
  gridContainer: {
    marginTop: '16px',
  },
  moduleCard: {
    position: 'relative',
    height: '240px',
    background: 'rgba(5, 17, 48, 0.5)',
    backdropFilter: 'blur(12px)',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    cursor: 'pointer',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '24px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&::before': { // Corner accent
      content: '""',
      position: 'absolute',
      top: 0, left: 0,
      width: '30px', height: '30px',
      borderTop: '2px solid transparent',
      borderLeft: '2px solid transparent',
      transition: 'all 0.3s ease',
    },
    '&:hover': {
      transform: 'translateY(-6px)',
      background: 'rgba(10, 25, 60, 0.8)',
      boxShadow: '0 15px 35px rgba(0, 0, 0, 0.6)',
      '& $actionArrow': {
        opacity: 1,
        transform: 'translateX(0)',
      }
    }
  },
  moduleHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  moduleIconBox: {
    width: '48px', height: '48px',
    borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'rgba(0,0,0,0.4)',
    transition: 'all 0.3s ease',
  },
  moduleTitle: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '1.4rem',
    color: '#fff',
    letterSpacing: '1px',
    lineHeight: 1.2,
    marginTop: 'auto',
  },
  moduleSubtitle: {
    fontFamily: '"Inter", sans-serif',
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.5)',
    marginTop: '6px',
    lineHeight: 1.4,
  },
  actionArrow: {
    color: '#fff',
    opacity: 0.3,
    transform: 'translateX(-10px)',
    transition: 'all 0.3s ease',
    fontSize: '1.5rem',
  },

  // ── VARIACIONES POR TIPO ──
  cardUsers: {
    '&:hover': {
      borderColor: 'rgba(140, 158, 255, 0.4)',
      '&::before': { borderColor: '#8C9EFF' },
      '& $moduleIconBox': { background: 'rgba(140, 158, 255, 0.15)', boxShadow: '0 0 15px rgba(140, 158, 255, 0.4)' }
    },
    '& $moduleIconBox': { color: '#8C9EFF', border: '1px solid rgba(140, 158, 255, 0.2)' }
  },
  cardDevices: {
    '&:hover': {
      borderColor: 'rgba(0, 180, 216, 0.4)',
      '&::before': { borderColor: '#00B4D8' },
      '& $moduleIconBox': { background: 'rgba(0, 180, 216, 0.15)', boxShadow: '0 0 15px rgba(0, 180, 216, 0.4)' }
    },
    '& $moduleIconBox': { color: '#00B4D8', border: '1px solid rgba(0, 180, 216, 0.2)' }
  },
  cardAdmins: {
    '&:hover': {
      borderColor: 'rgba(255, 171, 0, 0.4)',
      '&::before': { borderColor: '#FFAB00' },
      '& $moduleIconBox': { background: 'rgba(255, 171, 0, 0.15)', boxShadow: '0 0 15px rgba(255, 171, 0, 0.4)' }
    },
    '& $moduleIconBox': { color: '#FFAB00', border: '1px solid rgba(255, 171, 0, 0.2)' }
  },
  cardGeo: {
    '&:hover': {
      borderColor: 'rgba(0, 230, 118, 0.4)',
      '&::before': { borderColor: '#00E676' },
      '& $moduleIconBox': { background: 'rgba(0, 230, 118, 0.15)', boxShadow: '0 0 15px rgba(0, 230, 118, 0.4)' }
    },
    '& $moduleIconBox': { color: '#00E676', border: '1px solid rgba(0, 230, 118, 0.2)' }
  },
  cardDrivers: {
    '&:hover': {
      borderColor: 'rgba(255, 214, 0, 0.4)',
      '&::before': { borderColor: '#FFD600' },
      '& $moduleIconBox': { background: 'rgba(255, 214, 0, 0.15)', boxShadow: '0 0 15px rgba(255, 214, 0, 0.4)' }
    },
    '& $moduleIconBox': { color: '#FFD600', border: '1px solid rgba(255, 214, 0, 0.2)' }
  },
  cardNotif: {
    '&:hover': {
      borderColor: 'rgba(245, 0, 87, 0.4)',
      '&::before': { borderColor: '#F50057' },
      '& $moduleIconBox': { background: 'rgba(245, 0, 87, 0.15)', boxShadow: '0 0 15px rgba(245, 0, 87, 0.4)' }
    },
    '& $moduleIconBox': { color: '#F50057', border: '1px solid rgba(245, 0, 87, 0.2)' }
  },
  cardEdit: {
    minHeight: '100%',
    '&:hover': {
      borderColor: 'rgba(255, 107, 53, 0.4)',
      '&::before': { borderColor: '#FF6B35' },
      '& $moduleIconBox': { background: 'rgba(255, 107, 53, 0.15)', boxShadow: '0 0 15px rgba(255, 107, 53, 0.4)' }
    },
    '& $moduleIconBox': { color: '#FF6B35', border: '1px solid rgba(255, 107, 53, 0.2)' }
  },
}));

const GroupDashboardPage = () => {
  const { classes } = useStyles();
  const { id } = useParams();
  const navigate = useNavigate();

  const groups = useSelector((state) => state.groups.items);
  const group = Object.values(groups).find((g) => g.id === parseInt(id, 10));
  const admin = useAdministrator();

  if (!admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'settingsGroups']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2 }} />
          <h2 style={{ fontFamily: '"Rajdhani", sans-serif', color: '#FF4757' }}>ACCESO DENEGADO</h2>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'settingsGroups']}>
      <Box className={classes.root}>
        <div className={classes.contentWrapper}>
          
          {/* HEADER PRINCIPAL */}
          <Box className={classes.headerCard}>
            <div className={classes.headerIconGlow}>
              <AccountTreeIcon style={{ fontSize: '36px' }} />
            </div>
            <div className={classes.headerTitleGroup}>
              <Typography className={classes.titlePre}>CENTRO DE OPERACIONES / EMPRESA</Typography>
              <Typography className={classes.titleMain}>{group ? group.name : 'CARGANDO DATOS...'}</Typography>
            </div>
          </Box>

          {/* GRID DE MÓDULOS MULTIPLES */}
          <Grid container spacing={3} className={classes.gridContainer}>
            
            {/* ROW 1: Dispositivos y Usuarios */}
            <Grid item xs={12} md={4}>
              <Box className={`${classes.moduleCard} ${classes.cardDevices}`} onClick={() => navigate(`/settings/devices?groupId=${id}`)}>
                <div className={classes.moduleHeader}>
                  <div className={classes.moduleIconBox}>
                    <DirectionsCarIcon style={{ fontSize: '26px' }} />
                  </div>
                  <div className={classes.actionArrow}>→</div>
                </div>
                <div>
                  <Typography className={classes.moduleTitle}>ADMINISTRAR<br/>VEHÍCULOS</Typography>
                  <Typography className={classes.moduleSubtitle}>Gestión de rastreadores, telemetría y estado de la flota asignada.</Typography>
                </div>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box className={`${classes.moduleCard} ${classes.cardAdmins}`} onClick={() => navigate(`/settings/users`)}>
                <div className={classes.moduleHeader}>
                  <div className={classes.moduleIconBox}>
                    <AdminPanelSettingsIcon style={{ fontSize: '26px' }} />
                  </div>
                  <div className={classes.actionArrow}>→</div>
                </div>
                <div>
                  <Typography className={classes.moduleTitle}>USUARIOS<br/>MAESTROS</Typography>
                  <Typography className={classes.moduleSubtitle}>Administradores, gerentes y dueños de la compañía.</Typography>
                </div>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box className={`${classes.moduleCard} ${classes.cardUsers}`} onClick={() => navigate(`/settings/subusers?groupId=${id}`)}>
                <div className={classes.moduleHeader}>
                  <div className={classes.moduleIconBox}>
                    <PeopleIcon style={{ fontSize: '26px' }} />
                  </div>
                  <div className={classes.actionArrow}>→</div>
                </div>
                <div>
                  <Typography className={classes.moduleTitle}>ROLES Y<br/>SUB-CUENTAS</Typography>
                  <Typography className={classes.moduleSubtitle}>Accesos limitados, choferes y credenciales de sólo lectura.</Typography>
                </div>
              </Box>
            </Grid>

            {/* ROW 2: Conductores, Geozonas, Notificaciones */}
            <Grid item xs={12} sm={4}>
              <Box className={`${classes.moduleCard} ${classes.cardDrivers}`} onClick={() => navigate(`/settings/drivers?groupId=${id}`)}>
                <div className={classes.moduleHeader}>
                  <div className={classes.moduleIconBox}>
                    <PersonPinIcon style={{ fontSize: '26px' }} />
                  </div>
                  <div className={classes.actionArrow}>→</div>
                </div>
                <div>
                  <Typography className={classes.moduleTitle}>CONTROL DE<br/>CONDUCTORES</Typography>
                  <Typography className={classes.moduleSubtitle}>Identificación iButton, RFID y asignaciones tácticas de personal.</Typography>
                </div>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Box className={`${classes.moduleCard} ${classes.cardGeo}`} onClick={() => navigate(`/geofences`)}>
                <div className={classes.moduleHeader}>
                  <div className={classes.moduleIconBox}>
                    <MapIcon style={{ fontSize: '26px' }} />
                  </div>
                  <div className={classes.actionArrow}>→</div>
                </div>
                <div>
                  <Typography className={classes.moduleTitle}>PERÍMETROS Y<br/>GEOZONAS</Typography>
                  <Typography className={classes.moduleSubtitle}>Reglas de áreas geográficas, control de perímetros y rutas seguras.</Typography>
                </div>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Box className={`${classes.moduleCard} ${classes.cardNotif}`} onClick={() => navigate(`/settings/notifications`)}>
                <div className={classes.moduleHeader}>
                  <div className={classes.moduleIconBox}>
                    <NotificationsActiveIcon style={{ fontSize: '26px' }} />
                  </div>
                  <div className={classes.actionArrow}>→</div>
                </div>
                <div>
                  <Typography className={classes.moduleTitle}>REGLAS DE<br/>NOTIFICACIÓN</Typography>
                  <Typography className={classes.moduleSubtitle}>Alarmas de exceso de velocidad, pánico y mantenimiento.</Typography>
                </div>
              </Box>
            </Grid>

            {/* ROW 3: Settings Empresa */}
            <Grid item xs={12}>
              <Box className={`${classes.moduleCard} ${classes.cardEdit}`} style={{ height: '140px', flexDirection: 'row', alignItems: 'center' }} onClick={() => navigate(`/settings/group/${id}`)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                  <div className={classes.moduleIconBox}>
                    <EditIcon style={{ fontSize: '26px' }} />
                  </div>
                  <div>
                    <Typography className={classes.moduleTitle} style={{ fontSize: '1.2rem' }}>AJUSTES GLOBALES DE EMPRESA</Typography>
                    <Typography className={classes.moduleSubtitle}>Modificar nombre de la organización, atributos personalizados y parámetros de sistema.</Typography>
                  </div>
                </div>
                <div className={classes.actionArrow} style={{ marginLeft: 'auto' }}>→</div>
              </Box>
            </Grid>

          </Grid>
          
        </div>
      </Box>
    </PageLayout>
  );
};

export default GroupDashboardPage;
