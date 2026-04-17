import { useState } from 'react';
import {
  Table, TableRow, TableCell, TableHead, TableBody, Box, Typography
} from '@mui/material';
import FunctionsIcon from '@mui/icons-material/Functions';
import { useEffectAsync } from '../../../reactHelper';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import { useAdministrator } from '../../../common/util/permissions';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionFab from './components/CollectionFab';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../../../common/ui/TableShimmer';
import SearchHeader, { filterByKeyword } from './components/SearchHeader';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import { makeStyles } from 'tss-react/mui';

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
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  cyberHeaderBox: {
    background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.1) 0%, rgba(5, 17, 48, 0.8) 100%)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(0, 229, 255, 0.3)',
    borderRadius: '12px',
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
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
    background: 'rgba(5, 17, 48, 0.5)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(0, 229, 255, 0.2)',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    '& .MuiTable-root': {
      '& .MuiTableCell-head': {
        background: 'rgba(0, 229, 255, 0.05)',
        color: '#00E5FF',
        fontFamily: '"Rajdhani", sans-serif',
        fontSize: '1rem',
        fontWeight: 600,
        letterSpacing: '1px',
        borderBottom: '1px solid rgba(0, 229, 255, 0.2)',
        textTransform: 'uppercase',
      },
      '& .MuiTableRow-root': {
        transition: 'all 0.2s ease',
        '&:hover': {
          background: 'rgba(0, 229, 255, 0.03) !important',
        }
      },
      '& .MuiTableCell-body': {
        color: '#fff',
        fontFamily: '"Inter", sans-serif',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        fontSize: '0.95rem',
      },
      '& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-body': {
        borderBottom: 'none',
      }
    }
  },
  codeCell: {
    fontFamily: '"Fira Code", monospace !important',
    color: '#00ffcc !important',
    background: 'rgba(0,0,0,0.3)',
    padding: '4px 8px !important',
    borderRadius: '4px',
    display: 'inline-block',
  }
}));

const ComputedAttributesPage = () => {
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const t = useTranslation();

  const [timestamp, setTimestamp] = useState(Date.now());
  const [items, setItems] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const administrator = useAdministrator();

  useEffectAsync(async () => {
    setLoading(true);
    try {
      const response = await fetchOrThrow('/api/attributes/computed');
      setItems(await response.json());
    } finally {
      setLoading(false);
    }
  }, [timestamp]);

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['settingsTitle', 'sharedComputedAttributes']}>
      <Box className={classes.cyberRoot}>
        <div className={classes.cyberContainer}>
          
          <Box className={classes.cyberHeaderBox}>
            <div className={classes.headerIconGlow}>
              <FunctionsIcon style={{ fontSize: '32px' }} />
            </div>
            <div>
              <Typography className={classes.titlePre}>TERMINAL DE CÁLCULO</Typography>
              <Typography className={classes.titleMain}>ATRIBUTOS COMPUTADOS</Typography>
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
                  <TableCell>{t('sharedDescription')}</TableCell>
                  <TableCell>{t('sharedAttribute')}</TableCell>
                  <TableCell>{t('sharedExpression')}</TableCell>
                  <TableCell>{t('sharedType')}</TableCell>
                  {administrator && <TableCell align="right" />}
                </TableRow>
              </TableHead>
              <TableBody>
                {!loading ? items.filter(filterByKeyword(searchKeyword)).map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell><span className={classes.codeCell}>{item.attribute}</span></TableCell>
                    <TableCell><span className={classes.codeCell}>{item.expression}</span></TableCell>
                    <TableCell>{item.type}</TableCell>
                    {administrator && (
                      <TableCell align="right" padding="none">
                        <CollectionActions itemId={item.id} editPath="/settings/attribute" endpoint="attributes/computed" setTimestamp={setTimestamp} />
                      </TableCell>
                    )}
                  </TableRow>
                )) : (<TableShimmer columns={administrator ? 5 : 4} endAction={administrator} />)}
              </TableBody>
            </Table>
          </Box>
        </div>
      </Box>
      <CollectionFab editPath="/settings/attribute" disabled={!administrator} />
    </PageLayout>
  );
};

export default ComputedAttributesPage;
