import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table, TableRow, TableCell, TableHead, TableBody, Switch, TableFooter, FormControlLabel, Box, Typography, Button
} from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import LinkIcon from '@mui/icons-material/Link';
import { useCatch, useEffectAsync } from '../../../reactHelper';
import { formatTime } from '../../../common/util/formatter';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionFab from './components/CollectionFab';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../../../common/ui/TableShimmer';
import SearchHeader from './components/SearchHeader';
import { useManager, useAdministrator } from '../../../common/util/permissions';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import { makeStyles } from 'tss-react/mui';
import LockPersonIcon from '@mui/icons-material/LockPerson';

const useCyberStyles = makeStyles()((theme) => ({
  cyberRoot: {
    padding: '24px',
    backgroundColor: '#020510',
    minHeight: '100%',
    position: 'relative',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none',
      zIndex: 0,
    }
  },
  cyberContainer: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  cyberHeaderBox: {
    background: 'rgba(5, 17, 48, 0.6)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 171, 0, 0.2)',
    borderLeft: '4px solid #FFAB00',
    borderRadius: '8px',
    padding: '20px 24px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.4)',
    display: 'flex',
    flexDirection: 'column',
  },
  cyberTitlePre: {
    fontFamily: '"Rajdhani", sans-serif',
    color: '#FFAB00',
    letterSpacing: '2px',
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
  },
  cyberTitleMain: {
    fontFamily: '"Rajdhani", sans-serif',
    color: '#fff',
    fontSize: '1.8rem',
    fontWeight: 700,
    letterSpacing: '1px',
    textShadow: '0 2px 10px rgba(0,0,0,0.5)',
  },
  cyberTableCard: {
    background: 'rgba(5, 17, 48, 0.4)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(0, 229, 255, 0.15)',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  cyberHeadCell: {
    color: '#00E5FF !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important',
    letterSpacing: '1px !important',
    textTransform: 'uppercase',
    borderBottom: '1px solid rgba(0, 229, 255, 0.2) !important',
    background: 'rgba(0, 229, 255, 0.05) !important',
    padding: '16px !important',
  },
  cyberBodyCell: {
    color: '#fff !important',
    fontFamily: '"Inter", sans-serif !important',
    fontSize: '0.85rem !important',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05) !important',
    background: 'transparent !important',
    padding: '16px !important',
  },
  cyberRow: {
    transition: 'background 0.2s',
    '&:hover': {
      background: 'rgba(0, 229, 255, 0.06)',
    },
  },
  cyberSubRow: {
    background: 'rgba(0, 229, 255, 0.02)',
    '& td': {
      borderBottom: '1px solid rgba(255, 255, 255, 0.02) !important',
      paddingTop: '10px !important',
      paddingBottom: '10px !important',
    },
    '&:hover': {
      background: 'rgba(0, 229, 255, 0.08)',
    },
  },
  subUserBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'transparent',
    color: 'rgba(255,255,255,0.4)',
    fontFamily: '"Inter", sans-serif',
    fontSize: '0.75rem',
  },
  treeTrunk: {
    display: 'inline-block',
    width: '20px',
    height: '24px',
    borderLeft: '2px solid rgba(0, 229, 255, 0.3)',
    borderBottom: '2px solid rgba(0, 229, 255, 0.3)',
    marginRight: '12px',
    marginBottom: '6px',
    borderBottomLeftRadius: '4px',
  },
  superAdminBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(255, 171, 0, 0.15)',
    border: '1px solid rgba(255, 171, 0, 0.4)',
    color: '#FFAB00',
    padding: '4px 8px',
    borderRadius: '4px',
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '0.75rem',
    letterSpacing: '1px',
    boxShadow: '0 0 10px rgba(255, 171, 0, 0.2)',
  },
  standardBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: 'rgba(255,255,255,0.5)',
    padding: '4px 8px',
    borderRadius: '4px',
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 600,
    fontSize: '0.75rem',
  }
}));

const UsersPage = () => {
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const navigate = useNavigate();
  const t = useTranslation();

  const admin = useAdministrator();
  const manager = useManager();

  if (!admin) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'settingsUsers']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            La gestión global de Usuarios está reservada para el Administrador Mayor. Los dueños de flota deben gestionar cuentas desde "Sub-Usuarios".
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  const [timestamp, setTimestamp] = useState(Date.now());
  const [items, setItems] = useState([]);
  const [hierarchy, setHierarchy] = useState({ admins: [], managers: [], independents: [] });
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [temporary, setTemporary] = useState(false);

  const handleLogin = useCatch(async (userId) => {
    await fetchOrThrow(`/api/session/${userId}`);
    window.location.replace('/');
  });

  const actionLogin = {
    key: 'login',
    title: t('loginLogin'),
    icon: <LoginIcon fontSize="small" />,
    handler: handleLogin,
  };

  const actionConnections = {
    key: 'connections',
    title: t('sharedConnections'),
    icon: <LinkIcon fontSize="small" />,
    handler: (userId) => navigate(`/settings/user/${userId}/connections`),
  };

  useEffectAsync(async () => {
    setLoading(true);
    try {
      // 1. Obtener todos los usuarios
      const usersRes = await fetchOrThrow('/api/users?excludeAttributes=true');
      const allUsers = await usersRes.json();
      setItems(allUsers);

      // 2. Separar Admins, Managers potenciales y Standard
      const admins = [];
      const mgrsMap = new Map(); // id -> user object with children
      const others = [];

      allUsers.forEach(u => {
        if (u.administrator) {
          admins.push(u);
        } else if (u.userLimit > 0 || u.deviceLimit > 0 || allUsers.some(x => x.name.toLowerCase().includes(u.name.toLowerCase()) && x.id !== u.id)) {
          // Si tiene límite de usuarios o disp > 0, es Manager
          mgrsMap.set(u.id, { ...u, children: [], isManager: true });
        } else {
          others.push(u);
        }
      });

      // 3. Para cada Manager, preguntar a la API a quién maneja (solo si somos Admin)
      if (admin) {
        await Promise.all(Array.from(mgrsMap.keys()).map(async (mgrId) => {
          try {
            const res = await fetchOrThrow(`/api/users?userId=${mgrId}`);
            const managed = await res.json();
            // Filtrar y anidar solo a los que realmente controla
            const myChildren = managed.filter(m => m.id !== mgrId);
            if (myChildren.length > 0) {
              const mgrObj = mgrsMap.get(mgrId);
              mgrObj.children = myChildren;
            }
          } catch (e) {
            // ignorar si no hay permisos
          }
        }));
      }

      // 4. Limpiar los "others" eliminando los que ya cayeron dentro del children de algún manager
      const allManagedIds = Array.from(mgrsMap.values()).flatMap(m => m.children.map(c => c.id));
      const independents = others.filter(o => !mgrsMap.has(o.id) && !allManagedIds.includes(o.id));

      setHierarchy({
        admins,
        managers: Array.from(mgrsMap.values()),
        independents
      });

    } finally {
      setLoading(false);
    }
  }, [timestamp]);

  // Hook auxiliar de filtro por keyword (combinado para grupos)
  const isMatch = (item, keyword) => {
    if (!keyword) return true;
    const l = keyword.toLowerCase();
    return item.name?.toLowerCase().includes(l) || item.email?.toLowerCase().includes(l);
  };

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'settingsUsers']}>
      <Box className={classes.cyberRoot}>
        <div className={classes.cyberContainer}>
          
          <Box className={classes.cyberHeaderBox}>
            <Typography className={classes.cyberTitlePre}>Panel Maestro Global</Typography>
            <Typography className={classes.cyberTitleMain}>USUARIOS MAESTROS RUTABIT</Typography>
          </Box>

          <SearchHeader keyword={searchKeyword} setKeyword={setSearchKeyword} />
          
          <Box className={classes.cyberTableCard}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell className={classes.cyberHeadCell}>{t('sharedName')}</TableCell>
                  <TableCell className={classes.cyberHeadCell}>{t('userEmail')}</TableCell>
                  <TableCell className={classes.cyberHeadCell}>ROL GLOBAL</TableCell>
                  <TableCell className={classes.cyberHeadCell}>{t('sharedDisabled')}</TableCell>
                  <TableCell className={classes.cyberHeadCell}>{t('userExpirationTime')}</TableCell>
                  <TableCell className={classes.cyberHeadCell} align="right">ACCIONES</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {/* 1. RENDER SUPER ADMINS */}
                {!loading ? hierarchy.admins.filter((u) => temporary || !u.temporary).filter((u) => isMatch(u, searchKeyword)).map((item) => (
                  <TableRow key={`admin-${item.id}`} className={classes.cyberRow}>
                    <TableCell className={classes.cyberBodyCell}>
                      <Typography style={{ fontWeight: 700, color: '#FFAB00', textShadow: '0 0 10px rgba(255,171,0,0.5)' }}>👑 {item.name}</Typography>
                    </TableCell>
                    <TableCell className={classes.cyberBodyCell}>{item.email}</TableCell>
                    <TableCell className={classes.cyberBodyCell}>
                       <div className={classes.superAdminBadge}>PERSONAL RUTABIT</div>
                    </TableCell>
                    <TableCell className={classes.cyberBodyCell} style={{ color: item.disabled ? '#FF4757' : '#00E676' }}>
                      {item.disabled ? 'Deshabilitado' : 'Activo'}
                    </TableCell>
                    <TableCell className={classes.cyberBodyCell}>
                      {item.expirationTime ? formatTime(item.expirationTime, 'date') : <span style={{opacity:0.3}}>-</span>}
                    </TableCell>
                    <TableCell className={classes.cyberBodyCell} align="right" padding="none">
                      <CollectionActions
                        itemId={item.id} editPath="/settings/user" endpoint="users" setTimestamp={setTimestamp}
                        customActions={manager ? [actionLogin, actionConnections] : [actionConnections]}
                        style={{ '& .MuiIconButton-root': { color: '#FFAB00' } }}
                      />
                    </TableCell>
                  </TableRow>
                )) : null}

                {/* 2. RENDER MANAGERS Y SUS HIJOS */}
                {!loading ? hierarchy.managers.filter((u) => temporary || !u.temporary).filter((u) => isMatch(u, searchKeyword) || u.children.some(c => isMatch(c, searchKeyword))).map((item) => (
                  <React.Fragment key={`mgr-${item.id}`}>
                    <TableRow className={classes.cyberRow} style={{ background: 'rgba(255,107,53,0.05)' }}>
                      <TableCell className={classes.cyberBodyCell}>
                        <Typography style={{ fontWeight: 700, color: '#fff' }}>🏢 {item.name}</Typography>
                      </TableCell>
                      <TableCell className={classes.cyberBodyCell}>{item.email}</TableCell>
                      <TableCell className={classes.cyberBodyCell}>
                        <div className={classes.standardBadge} style={{color: '#FF6B35', borderColor: '#FF6B35'}}>DUEÑO / EMPRESA</div>
                      </TableCell>
                      <TableCell className={classes.cyberBodyCell} style={{ color: item.disabled ? '#FF4757' : '#00E676' }}>
                        {item.disabled ? 'Deshabilitado' : 'Activo'}
                      </TableCell>
                      <TableCell className={classes.cyberBodyCell}>
                        {item.expirationTime ? formatTime(item.expirationTime, 'date') : <span style={{opacity:0.3}}>-</span>}
                      </TableCell>
                      <TableCell className={classes.cyberBodyCell} align="right" padding="none">
                        <CollectionActions
                          itemId={item.id} editPath="/settings/user" endpoint="users" setTimestamp={setTimestamp}
                          customActions={manager ? [actionLogin, actionConnections] : [actionConnections]}
                          style={{ '& .MuiIconButton-root': { color: '#00E5FF' } }}
                        />
                      </TableCell>
                    </TableRow>
                    
                    {/* Hijos del Manager */}
                    {item.children.filter((u) => temporary || !u.temporary).filter((c) => isMatch(c, searchKeyword)).map((child) => (
                      <TableRow key={`child-${child.id}`} className={classes.cyberSubRow}>
                        <TableCell className={classes.cyberBodyCell} style={{ paddingLeft: '40px !important' }}>
                          <span className={classes.treeTrunk}></span>
                          <Typography component="span" style={{ fontWeight: 500, color: 'rgba(255,255,255,0.85)' }}>👷‍♂️ {child.name}</Typography>
                        </TableCell>
                        <TableCell className={classes.cyberBodyCell} style={{ color: 'rgba(255,255,255,0.6)' }}>{child.email}</TableCell>
                        <TableCell className={classes.cyberBodyCell}>
                          <div className={classes.subUserBadge}>Sub-usuario (Chofer / Monitor)</div>
                        </TableCell>
                        <TableCell className={classes.cyberBodyCell} style={{ color: child.disabled ? '#FF4757' : '#00E676' }}>
                          {child.disabled ? 'Deshabilitado' : 'Activo'}
                        </TableCell>
                        <TableCell className={classes.cyberBodyCell}>
                          {child.expirationTime ? formatTime(child.expirationTime, 'date') : <span style={{opacity:0.3}}>-</span>}
                        </TableCell>
                        <TableCell className={classes.cyberBodyCell} align="right" padding="none">
                          <CollectionActions
                            itemId={child.id} editPath="/settings/user" endpoint="users" setTimestamp={setTimestamp}
                            customActions={manager ? [actionLogin, actionConnections] : [actionConnections]}
                            style={{ '& .MuiIconButton-root': { color: '#00E5FF' } }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </React.Fragment>
                )) : null}

                {/* 3. RENDER INDEPENDIENTES (Sin padre ni atributos super admin) */}
                {!loading ? hierarchy.independents.filter((u) => temporary || !u.temporary).filter((u) => isMatch(u, searchKeyword)).map((item) => (
                  <TableRow key={`ind-${item.id}`} className={classes.cyberRow}>
                    <TableCell className={classes.cyberBodyCell}>
                      <Typography style={{ fontWeight: 600, color: '#fff' }}>{item.name}</Typography>
                    </TableCell>
                    <TableCell className={classes.cyberBodyCell}>{item.email}</TableCell>
                    <TableCell className={classes.cyberBodyCell}>
                      <div className={classes.standardBadge}>Usuario Estándar</div>
                    </TableCell>
                    <TableCell className={classes.cyberBodyCell} style={{ color: item.disabled ? '#FF4757' : '#00E676' }}>
                      {item.disabled ? 'Deshabilitado' : 'Activo'}
                    </TableCell>
                    <TableCell className={classes.cyberBodyCell}>
                      {item.expirationTime ? formatTime(item.expirationTime, 'date') : <span style={{opacity:0.3}}>-</span>}
                    </TableCell>
                    <TableCell className={classes.cyberBodyCell} align="right" padding="none">
                      <CollectionActions
                        itemId={item.id} editPath="/settings/user" endpoint="users" setTimestamp={setTimestamp}
                        customActions={manager ? [actionLogin, actionConnections] : [actionConnections]}
                        style={{ '& .MuiIconButton-root': { color: '#00E5FF' } }}
                      />
                    </TableCell>
                  </TableRow>
                )) : null}
                
                {loading && <TableShimmer columns={6} endAction />}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={6} align="right" className={classes.cyberBodyCell} style={{ borderBottom: 'none' }}>
                    <FormControlLabel
                      control={(
                        <Switch
                          value={temporary}
                          onChange={(e) => setTemporary(e.target.checked)}
                          size="small"
                        />
                      )}
                      label={<Typography style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{t('userTemporary')}</Typography>}
                      labelPlacement="start"
                    />
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </Box>

        </div>
      </Box>
      <CollectionFab editPath="/settings/user" />
    </PageLayout>
  );
};

export default UsersPage;
