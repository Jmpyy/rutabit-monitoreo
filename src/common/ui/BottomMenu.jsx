import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, MenuItem, Badge } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

import MapIcon from '@mui/icons-material/Map';
import DescriptionIcon from '@mui/icons-material/Description';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonIcon from '@mui/icons-material/Person';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';

import { sessionActions } from '../../app/store';
import { useTranslation } from './LocalizationProvider';
import { useRestriction } from '../util/permissions';
import { nativePostMessage } from './NativeInterface';

const useStyles = makeStyles()(() => ({
  nav: {
    position: 'relative',
    display: 'flex',
    alignItems: 'stretch',
    background: 'rgba(4, 10, 30, 0.96)',
    borderTop: '1px solid rgba(0, 229, 255, 0.2)',
    backdropFilter: 'blur(20px)',
    boxShadow: '0 -4px 30px rgba(0, 0, 0, 0.6)',
    // Safe-area para iPhone con notch
    paddingBottom: 'env(safe-area-inset-bottom)',
  },
  tab: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: '10px 4px',
    cursor: 'pointer',
    position: 'relative',
    border: 'none',
    background: 'transparent',
    color: 'rgba(255,255,255,0.35)',
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 600,
    fontSize: '0.68rem',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    transition: 'color 0.2s',
    '-webkit-tap-highlight-color': 'transparent',
    '& .MuiSvgIcon-root': {
      fontSize: '22px',
      transition: 'transform 0.2s, filter 0.2s',
    },
    '&:hover': {
      color: 'rgba(0,229,255,0.6)',
    },
  },
  tabActive: {
    color: '#00E5FF !important',
    '& .MuiSvgIcon-root': {
      transform: 'translateY(-2px)',
      filter: 'drop-shadow(0 0 6px rgba(0,229,255,0.7))',
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: '20%',
      right: '20%',
      height: '2px',
      borderRadius: '2px 2px 0 0',
      background: 'linear-gradient(90deg, transparent, #00E5FF, transparent)',
    },
  },
  badge: {
    '& .MuiBadge-badge': {
      background: '#FF4757',
      boxShadow: '0 0 8px rgba(255,71,87,0.6)',
      minWidth: '8px',
      height: '8px',
      padding: 0,
      top: 2,
      right: 2,
    },
  },
  menu: {
    '& .MuiPaper-root': {
      background: 'rgba(4,10,30,0.98) !important',
      border: '1px solid rgba(0,229,255,0.25) !important',
      borderRadius: '12px !important',
      boxShadow: '0 10px 40px rgba(0,0,0,0.6) !important',
      minWidth: '160px',
    },
    '& .MuiMenuItem-root': {
      fontFamily: '"Rajdhani", sans-serif',
      fontWeight: 600,
      color: 'rgba(255,255,255,0.8)',
      fontSize: '0.95rem',
      letterSpacing: '0.5px',
      gap: '10px',
      '&:hover': { background: 'rgba(0,229,255,0.08)', color: '#00E5FF' },
    },
  },
  menuDanger: {
    color: 'rgba(255,71,87,0.85) !important',
    '&:hover': { background: 'rgba(255,71,87,0.08) !important', color: '#FF4757 !important' },
  },
}));

const BottomMenu = () => {
  const { classes, cx } = useStyles();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const t = useTranslation();

  const readonly = useRestriction('readonly');
  const disableReports = useRestriction('disableReports');
  const devices = useSelector((state) => state.devices.items);
  const user = useSelector((state) => state.session.user);
  const socket = useSelector((state) => state.session.socket);
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);

  const [anchorEl, setAnchorEl] = useState(null);

  const currentSection = () => {
    if (location.pathname === `/settings/user/${user?.id}`) return 'account';
    if (location.pathname.startsWith('/settings')) return 'settings';
    if (location.pathname.startsWith('/reports')) return 'reports';
    if (location.pathname === '/') return 'map';
    return null;
  };

  const handleLogout = async () => {
    setAnchorEl(null);
    const notificationToken = window.localStorage.getItem('notificationToken');
    if (notificationToken && !user.readonly) {
      window.localStorage.removeItem('notificationToken');
      const tokens = user.attributes.notificationTokens?.split(',') || [];
      if (tokens.includes(notificationToken)) {
        const updatedUser = {
          ...user,
          attributes: {
            ...user.attributes,
            notificationTokens: tokens.length > 1 ? tokens.filter((it) => it !== notificationToken).join(',') : undefined,
          },
        };
        await fetch(`/api/users/${user.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedUser),
        });
      }
    }
    await fetch('/api/session', { method: 'DELETE' });
    nativePostMessage('logout');
    navigate('/login');
    dispatch(sessionActions.updateUser(null));
  };

  const sel = currentSection();

  const tabs = [
    {
      key: 'map',
      label: t('mapTitle'),
      icon: (
        <Badge className={classes.badge} color="error" variant="dot" overlap="circular" invisible={socket !== false}>
          <MapIcon />
        </Badge>
      ),
      onClick: () => navigate('/'),
    },
    !disableReports && {
      key: 'reports',
      label: t('reportTitle'),
      icon: <DescriptionIcon />,
      onClick: () => {
        let id = selectedDeviceId;
        if (id == null) {
          const deviceIds = Object.keys(devices);
          if (deviceIds.length === 1) id = deviceIds[0];
        }
        navigate(id != null ? `/reports/combined?deviceId=${id}` : '/reports/combined');
      },
    },
    {
      key: 'settings',
      label: t('settingsTitle'),
      icon: <SettingsIcon />,
      onClick: () => navigate('/settings/preferences?menu=true'),
    },
    readonly
      ? {
          key: 'logout',
          label: t('loginLogout'),
          icon: <ExitToAppIcon />,
          onClick: handleLogout,
        }
      : {
          key: 'account',
          label: t('settingsUser'),
          icon: <PersonIcon />,
          onClick: (e) => setAnchorEl(e.currentTarget),
        },
  ].filter(Boolean);

  return (
    <>
      <nav className={classes.nav}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={cx(classes.tab, sel === tab.key && classes.tabActive)}
            onClick={tab.onClick}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        className={classes.menu}
        transformOrigin={{ horizontal: 'center', vertical: 'bottom' }}
        anchorOrigin={{ horizontal: 'center', vertical: 'top' }}
      >
        <MenuItem onClick={() => { setAnchorEl(null); navigate(`/settings/user/${user?.id}`); }}>
          <PersonIcon fontSize="small" />
          {t('settingsUser')}
        </MenuItem>
        <MenuItem className={classes.menuDanger} onClick={handleLogout}>
          <ExitToAppIcon fontSize="small" />
          {t('loginLogout')}
        </MenuItem>
      </Menu>
    </>
  );
};

export default BottomMenu;
