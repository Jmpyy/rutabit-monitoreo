import { useState } from 'react';
import dayjs from 'dayjs';
import {
  Table, TableRow, TableCell, TableHead, TableBody, Box, Typography
} from '@mui/material';
import EngineeringIcon from '@mui/icons-material/Engineering';
import { useEffectAsync } from '../../../reactHelper';
import usePositionAttributes from '../../../common/attributes/usePositionAttributes';
import { formatDistance, formatSpeed } from '../../../common/util/formatter';
import { useAttributePreference } from '../../../common/util/preferences';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionFab from './components/CollectionFab';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../../../common/ui/TableShimmer';
import SearchHeader, { filterByKeyword } from './components/SearchHeader';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import { makeStyles } from 'tss-react/mui';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import { useSelector } from 'react-redux';
import { useAdministrator, useManager } from '../../../common/util/permissions';
import { Button } from '@mui/material';

const useCyberStyles = makeStyles()((theme) => ({
  cyberRoot: {
    padding: '24px',
    backgroundColor: '#020510',
    minHeight: '100%',
    position: 'relative',
    '&::before': {
      content: '""', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0,
    }
  },
  cyberContainer: {
    position: 'relative', zIndex: 1, maxWidth: '1200px', margin: '0 auto',
    display: 'flex', flexDirection: 'column', gap: '24px',
  },
  cyberHeaderBox: {
    background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.1) 0%, rgba(5, 17, 48, 0.8) 100%)',
    backdropFilter: 'blur(12px)', border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '12px', padding: '24px', display: 'flex', alignItems: 'center', gap: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
  },
  headerIconGlow: {
    width: '60px', height: '60px', borderRadius: '12px',
    background: 'rgba(0, 229, 255, 0.15)', border: '1px solid rgba(0, 229, 255, 0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00E5FF',
    boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)', flexShrink: 0,
  },
  titlePre: { fontFamily: '"Rajdhani", sans-serif', color: '#00E5FF', letterSpacing: '2px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' },
  titleMain: { fontFamily: '"Rajdhani", sans-serif', color: '#fff', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '1px', textShadow: '0 2px 10px rgba(0,0,0,0.5)' },
  
  cyberTableCard: {
    background: 'rgba(5, 17, 48, 0.5)', backdropFilter: 'blur(12px)',
    border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '12px', overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    '& .MuiTable-root': {
      '& .MuiTableCell-head': {
        background: 'rgba(0, 229, 255, 0.05)', color: '#00E5FF', fontFamily: '"Rajdhani", sans-serif',
        fontSize: '1rem', fontWeight: 600, letterSpacing: '1px', borderBottom: '1px solid rgba(0, 229, 255, 0.2)',
        textTransform: 'uppercase',
      },
      '& .MuiTableRow-root': {
        transition: 'all 0.2s ease', '&:hover': { background: 'rgba(0, 229, 255, 0.03) !important' }
      },
      '& .MuiTableCell-body': {
        color: '#fff', fontFamily: '"Inter", sans-serif', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.95rem',
      },
      '& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-body': { borderBottom: 'none' }
    }
  },
  badgePrimary: {
    display: 'inline-block', padding: '4px 10px', background: 'rgba(0, 255, 204, 0.1)',
    border: '1px solid rgba(0, 255, 204, 0.3)', borderRadius: '4px', color: '#00ffcc',
    fontFamily: '"Fira Code", monospace', fontSize: '0.85rem',
  },
  badgeSecondary: {
    display: 'inline-block', padding: '4px 10px', background: 'rgba(255, 107, 53, 0.1)',
    border: '1px solid rgba(255, 107, 53, 0.3)', borderRadius: '4px', color: '#ff6b35',
    fontFamily: '"Fira Code", monospace', fontSize: '0.85rem',
  },
}));

const MaintenacesPage = () => {
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const t = useTranslation();

  const user = useSelector((state) => state.session.user);
  const manager = useManager();
  const admin = useAdministrator();
  const sidebarAccess = user?.attributes?.sidebarAccess || [];
  const hasAccess = (key) => !user?.attributes?.sidebarAccess || sidebarAccess.includes(key);

  if (!hasAccess('maintenances')) {
    return (
      <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedMaintenance']}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', padding: '20px' }}>
          <LockPersonIcon sx={{ fontSize: 80, color: '#FF4757', mb: 2, filter: 'drop-shadow(0 0 10px rgba(255,71,87,0.5))' }} />
          <Typography variant="h4" sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, color: '#FF4757', mb: 1, letterSpacing: '2px' }}>
            ACCESO DENEGADO
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 4, fontFamily: '"Inter", sans-serif' }}>
            No tenés permiso para acceder a Mantenimiento de Flota.
          </Typography>
          <Button variant="outlined" sx={{ color: '#00E5FF', borderColor: 'rgba(0,229,255,0.5)', borderRadius: '8px', '&:hover': { background: 'rgba(0,229,255,0.1)' } }} onClick={() => window.history.back()}>
            VOLVER AL INICIO
          </Button>
        </div>
      </PageLayout>
    );
  }

  const positionAttributes = usePositionAttributes(t);

  const [timestamp, setTimestamp] = useState(Date.now());
  const [items, setItems] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const speedUnit = useAttributePreference('speedUnit');
  const distanceUnit = useAttributePreference('distanceUnit');

  useEffectAsync(async () => {
    setLoading(true);
    try {
      const response = await fetchOrThrow('/api/maintenance');
      setItems(await response.json());
    } finally {
      setLoading(false);
    }
  }, [timestamp]);

  const convertAttribute = (key, start, value) => {
    const attribute = positionAttributes[key];
    if (key.endsWith('Time')) {
      if (start) {
        return dayjs(value).locale('en').format('YYYY-MM-DD');
      }
      return `${value / 86400000} ${t('sharedDays')}`;
    }
    if (attribute && attribute.dataType) {
      switch (attribute.dataType) {
        case 'speed':
          return formatSpeed(value, speedUnit, t);
        case 'distance':
          return formatDistance(value, distanceUnit, t);
        case 'hours':
          return `${value / 3600000} ${t('sharedHours')}`;
        default:
          return value;
      }
    }

    return value;
  };

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedMaintenance']}>
      <Box className={classes.cyberRoot}>
        <div className={classes.cyberContainer}>
          
          <Box className={classes.cyberHeaderBox}>
            <div className={classes.headerIconGlow}>
              <EngineeringIcon style={{ fontSize: '32px' }} />
            </div>
            <div>
              <Typography className={classes.titlePre}>GESTIÓN DE FLOTA</Typography>
              <Typography className={classes.titleMain}>MANTENIMIENTO</Typography>
            </div>
            <Box flexGrow={1} />
            <Box sx={{ width: '300px' }}>
              <SearchHeader keyword={searchKeyword} setKeyword={setSearchKeyword} />
            </Box>
          </Box>

          <Box className={classes.cyberTableCard}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('sharedName')}</TableCell>
                  <TableCell>{t('sharedType')}</TableCell>
                  <TableCell>{t('maintenanceStart')}</TableCell>
                  <TableCell>{t('maintenancePeriod')}</TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {!loading ? items.filter(filterByKeyword(searchKeyword)).map((item) => (
                  <TableRow key={item.id}>
                    <TableCell style={{ fontWeight: 600 }}>{item.name}</TableCell>
                    <TableCell>
                      <span className={classes.badgeSecondary}>{item.type}</span>
                    </TableCell>
                    <TableCell>
                      <span className={classes.badgePrimary}>{convertAttribute(item.type, true, item.start)}</span>
                    </TableCell>
                    <TableCell style={{ color: 'rgba(255,255,255,0.7)' }}>
                      {convertAttribute(item.type, false, item.period)}
                    </TableCell>
                    <TableCell align="right" padding="none">
                      <CollectionActions itemId={item.id} editPath="/settings/maintenance" endpoint="maintenance" setTimestamp={setTimestamp} />
                    </TableCell>
                  </TableRow>
                )) : (<TableShimmer columns={5} endAction />)}
              </TableBody>
            </Table>
          </Box>

        </div>
      </Box>
      <CollectionFab editPath="/settings/maintenance" />
    </PageLayout>
  );
};

export default MaintenacesPage;
