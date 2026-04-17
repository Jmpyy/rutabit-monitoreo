import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useMediaQuery, useTheme } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

import SocketController from '../providers/SocketController';
import CachingController from '../providers/CachingController';
import { useCatch, useEffectAsync } from '../../reactHelper';
import { sessionActions } from '../store';
import UpdateController from '../providers/UpdateController';
import TermsDialog from '../../common/ui/TermsDialog';
import Loader from '../../common/ui/Loader';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import SuspendedPage from './SuspendedPage';
import { useEffect } from 'react';
import { groupsActions } from '../store';
import usePersistedState from '../../common/util/usePersistedState';


const useStyles = makeStyles()(() => ({
  page: {
    flexGrow: 1,
    overflow: 'auto',
  },
  menu: {
    zIndex: 4,
    '@media print': {
      display: 'none',
    },
  },
}));

const App = () => {
  const { classes } = useStyles();
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const desktop = useMediaQuery(theme.breakpoints.up('md'));

  const newServer = useSelector((state) => state.session.server.newServer);
  const termsUrl = useSelector((state) => state.session.server.attributes.termsUrl);
  const user = useSelector((state) => state.session.user);
  
  const groups = useSelector((state) => state.groups.items);
  const isSuspended = !user?.administrator && (
    user?.attributes?.accountStatus === 'suspended' || 
    user?.attributes?.accountStatus === 'cancelled' ||
    Object.values(groups || {}).some(
      (g) => g.attributes?.accountStatus === 'suspended' || g.attributes?.accountStatus === 'cancelled'
    )
  );

  const acceptTerms = useCatch(async () => {
    const response = await fetchOrThrow(`/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...user, attributes: { ...user.attributes, termsAccepted: true } }),
    });
    dispatch(sessionActions.updateUser(await response.json()));
  });

  useEffectAsync(async () => {
    if (!user) {
      const response = await fetch('/api/session');
      if (response.ok) {
        dispatch(sessionActions.updateUser(await response.json()));
      } else {
        window.sessionStorage.setItem('postLogin', pathname + search);
        navigate(newServer ? '/register' : '/login', { replace: true });
      }
    }
    return null;
  }, []);

  // Sondeo liviano en tiempo real: Revisa si fuiste suspendido sin tener que recargar la web.
  useEffect(() => {
    if (!user || user.administrator) return;
    
    // Consultar cada 30 segundos
    const interval = setInterval(async () => {
      try {
        // Chequeo de Usuario
        const response = await fetch(`/api/users/${user.id}`);
        if (response.ok) {
          const freshUser = await response.json();
          if (freshUser.attributes?.accountStatus !== user.attributes?.accountStatus) {
            dispatch(sessionActions.updateUser(freshUser));
          }
          
          // Chequeo del Grupo Base (si tiene)
          if (freshUser.attributes?.groupId) {
            const groupRes = await fetch(`/api/groups/${freshUser.attributes.groupId}`);
            if (groupRes.ok) {
              const freshGroup = await groupRes.json();
              // Actualizamos el array de grupos en Redux para que "isSuspended" se re-evalue
              const currentGroup = groups[freshGroup.id];
              if (!currentGroup || currentGroup.attributes?.accountStatus !== freshGroup.attributes?.accountStatus) {
                const groupsRes = await fetch('/api/groups');
                if (groupsRes.ok) {
                  dispatch(groupsActions.refresh(await groupsRes.json()));
                }
              }
            }
          }
        }
      } catch (e) {
        // Ignorar errores de red
      }
    }, 5000); // <-- Cambiado de 30000 a 5000 para que dispare en 5 segundos max.

    return () => clearInterval(interval);
  }, [user, dispatch]);

  const [performanceMode] = usePersistedState('performanceMode', false);
  useEffect(() => {
    if (performanceMode) {
      document.body.classList.add('performance-mode');
    } else {
      document.body.classList.remove('performance-mode');
    }
  }, [performanceMode]);

  if (user == null) {
    return <Loader />;
  }
  if (termsUrl && !user.attributes.termsAccepted) {
    return <TermsDialog open onCancel={() => navigate('/login')} onAccept={() => acceptTerms()} />;
  }

  if (isSuspended) {
    return (
      <>
        <SocketController />
        <CachingController />
        <UpdateController />
        <SuspendedPage />
      </>
    );
  }

  return (
    <>
      <SocketController />
      <CachingController />
      <UpdateController />

      <div className={classes.page}>
        <Outlet />
      </div>

    </>
  );
};

export default App;
