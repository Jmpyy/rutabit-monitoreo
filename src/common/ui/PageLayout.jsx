import { useState } from 'react';
import {
  AppBar, Breadcrumbs, Divider, Drawer, IconButton,
  Toolbar, Typography, useMediaQuery, useTheme,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import MenuIcon from '@mui/icons-material/Menu';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from './LocalizationProvider';
import BackIcon from './BackIcon';

const DRAWER_WIDTH = 240;
const DRAWER_MINI = 64;

const useStyles = makeStyles()((theme, { miniVariant }) => ({
  root: {
    height: '100%',
    display: 'flex',
    background: 'linear-gradient(135deg, #020B1E 0%, #030D2A 100%)',
    [theme.breakpoints.down('md')]: {
      flexDirection: 'column',
    },
  },
  // ── Drawer lateral cyberpunk ──────────────────────────────────────────
  desktopDrawer: {
    width: miniVariant ? DRAWER_MINI : DRAWER_WIDTH,
    flexShrink: 0,
    transition: theme.transitions.create('width', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    '& .MuiDrawer-paper': {
      width: miniVariant ? DRAWER_MINI : DRAWER_WIDTH,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
      background: 'linear-gradient(180deg, rgba(4,14,42,0.98) 0%, rgba(2,8,26,0.98) 100%)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(0, 229, 255, 0.15)',
      boxShadow: '4px 0 30px rgba(0,0,0,0.5)',
      color: '#fff',
      overflowX: 'hidden',
    },
    '@media print': { display: 'none' },
  },
  mobileDrawer: {
    width: theme.dimensions.drawerWidthTablet,
    '& .MuiDrawer-paper': {
      background: 'linear-gradient(180deg, rgba(4,14,42,0.99) 0%, rgba(2,8,26,0.99) 100%)',
      borderRight: '1px solid rgba(0, 229, 255, 0.15)',
      color: '#fff',
    },
    '@media print': { display: 'none' },
  },
  // ── Toolbar del drawer ──────────────────────────────────────────────
  toolbar: {
    background: 'linear-gradient(90deg, rgba(0,229,255,0.08) 0%, transparent 100%)',
    borderBottom: '1px solid rgba(0,229,255,0.1)',
    minHeight: '56px !important',
    padding: '0 12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  sectionTitle: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#00E5FF',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
  },
  toggleBtn: {
    color: 'rgba(0,229,255,0.7) !important',
    '&:hover': {
      color: '#00E5FF !important',
      background: 'rgba(0,229,255,0.08) !important',
    },
  },
  // ── Divider ─────────────────────────────────────────────────────────
  divider: {
    borderColor: 'rgba(0,229,255,0.08) !important',
  },
  // ── AppBar mobile ──────────────────────────────────────────────────
  mobileAppBar: {
    background: 'rgba(4,14,42,0.98) !important',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(0,229,255,0.15)',
    boxShadow: '0 2px 20px rgba(0,0,0,0.5) !important',
    '@media print': { display: 'none' },
  },
  mobileToolbar: {
    minHeight: '52px !important',
  },
  breadcrumbTitle: {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    color: '#00E5FF',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    fontSize: '1rem',
  },
  // ── Contenido principal ─────────────────────────────────────────────
  content: {
    flexGrow: 1,
    alignItems: 'stretch',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    background: 'transparent',
    // scrollbar personalizado
    '&::-webkit-scrollbar': { width: '6px' },
    '&::-webkit-scrollbar-track': { background: 'rgba(0,0,0,0.2)' },
    '&::-webkit-scrollbar-thumb': { background: 'rgba(0,229,255,0.2)', borderRadius: '3px' },
  },
}));

// ── Título de la página ────────────────────────────────────────────
const PageTitle = ({ breadcrumbs }) => {
  const theme = useTheme();
  const t = useTranslation();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));

  const titleStyle = {
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 700,
    color: '#fff',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    fontSize: desktop ? '0.9rem' : '1rem',
  };

  if (desktop) {
    return <Typography variant="h6" noWrap style={titleStyle}>{t(breadcrumbs[0])}</Typography>;
  }
  return (
    <Breadcrumbs>
      {breadcrumbs.slice(0, -1).map((b) => (
        <Typography variant="h6" color="inherit" key={b} style={titleStyle}>{t(b)}</Typography>
      ))}
      <Typography variant="h6" style={{ ...titleStyle, color: '#00E5FF' }}>
        {t(breadcrumbs[breadcrumbs.length - 1])}
      </Typography>
    </Breadcrumbs>
  );
};

// ── Layout principal ──────────────────────────────────────────────
const PageLayout = ({ menu, breadcrumbs, children }) => {
  const [miniVariant, setMiniVariant] = useState(false);
  const { classes } = useStyles({ miniVariant });
  const theme = useTheme();
  const navigate = useNavigate();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const [searchParams] = useSearchParams();
  const [openDrawer, setOpenDrawer] = useState(!desktop && searchParams.has('menu'));

  const toggleDrawer = () => setMiniVariant((v) => !v);

  return (
    <div className={classes.root}>
      {desktop ? (
        <Drawer
          variant="permanent"
          className={classes.desktopDrawer}
        >
          {/* Header del drawer */}
          <div className={classes.toolbar}>
            {!miniVariant && (
              <>
                <IconButton
                  size="small"
                  edge="start"
                  onClick={() => navigate('/')}
                  style={{ color: 'rgba(255,255,255,0.6)', marginRight: '8px' }}
                >
                  <BackIcon />
                </IconButton>
                <PageTitle breadcrumbs={breadcrumbs} />
              </>
            )}
            <IconButton
              size="small"
              onClick={toggleDrawer}
              className={classes.toggleBtn}
              style={{ marginLeft: miniVariant ? 0 : 'auto' }}
            >
              {(miniVariant !== (theme.direction === 'rtl'))
                ? <ChevronRightIcon fontSize="small" />
                : <ChevronLeftIcon fontSize="small" />}
            </IconButton>
          </div>
          <Divider className={classes.divider} />
          {menu}
        </Drawer>
      ) : (
        <Drawer
          variant="temporary"
          open={openDrawer}
          onClose={() => setOpenDrawer(false)}
          className={classes.mobileDrawer}
        >
          {menu}
        </Drawer>
      )}

      {/* AppBar mobile */}
      {!desktop && (
        <AppBar className={classes.mobileAppBar} position="static">
          <Toolbar className={classes.mobileToolbar}>
            <IconButton
              color="inherit"
              edge="start"
              sx={{ mr: 2, color: '#00E5FF' }}
              onClick={() => setOpenDrawer(true)}
            >
              <MenuIcon />
            </IconButton>
            <PageTitle breadcrumbs={breadcrumbs} />
          </Toolbar>
        </AppBar>
      )}

      <div className={classes.content}>{children}</div>
    </div>
  );
};

export default PageLayout;
