import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import DeleteIcon from '@mui/icons-material/Delete';
import { formatNotificationTitle, formatTime } from '../../common/util/formatter';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import { eventsActions } from '../../app/store';

const useStyles = makeStyles()((theme) => ({
  drawer: {
    width: theme.dimensions.eventsDrawerWidth,
  },
  drawerPaper: {
    width: theme.dimensions.eventsDrawerWidth,
    backgroundColor: 'rgba(5, 17, 48, 0.95)',
    backdropFilter: 'blur(10px)',
    borderLeft: '1px solid rgba(0, 229, 255, 0.2)',
    color: '#fff',
  },
  toolbar: {
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(2),
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
  },
  title: {
    flexGrow: 1,
    fontFamily: '"Rajdhani", sans-serif',
    fontWeight: 'bold',
    letterSpacing: '1px',
    color: '#00E5FF',
  },
  listItem: {
    margin: '4px 8px',
    borderRadius: '4px',
    transition: 'all 0.2s',
    '&:hover': {
      backgroundColor: 'rgba(0, 229, 255, 0.08)',
    }
  },
  primaryText: {
    color: '#fff',
    fontSize: '0.9rem',
    fontWeight: 500,
  },
  secondaryText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.75rem',
  },
  deleteIcon: {
    color: 'rgba(255, 68, 68, 0.7)',
    '&:hover': {
      color: '#ff4444',
    }
  }
}));

const EventsDrawer = ({ open, onClose }) => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const t = useTranslation();

  const devices = useSelector((state) => state.devices.items);

  const events = useSelector((state) => state.events.items);

  const formatType = (event) =>
    formatNotificationTitle(t, {
      type: event.type,
      attributes: {
        alarms: event.attributes.alarm,
      },
    });

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      classes={{ paper: classes.drawerPaper }}
    >
      <Toolbar className={classes.toolbar} disableGutters>
        <Typography variant="h6" className={classes.title}>
          {t('reportEvents')}
        </Typography>
        <IconButton size="small" color="inherit" onClick={() => dispatch(eventsActions.deleteAll())}>
          <DeleteIcon fontSize="small" className={classes.deleteIcon} />
        </IconButton>
      </Toolbar>
      <List className={classes.drawer} dense>
        {events.map((event, index) => (
          <ListItemButton
            key={event.id || `test-${index}`}
            onClick={() => event.id && navigate(`/event/${event.id}`)}
            disabled={!event.id && event.type !== 'test'}
            className={classes.listItem}
            style={{ cursor: event.id ? 'pointer' : 'default' }}
          >
            <ListItemText
              primary={<Typography className={classes.primaryText}>{`${event.deviceId && devices[event.deviceId] ? devices[event.deviceId].name : 'Sistema'} • ${formatType(event)}`}</Typography>}
              secondary={<Typography className={classes.secondaryText}>{formatTime(event.eventTime || new Date(), 'seconds')}</Typography>}
            />
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                dispatch(eventsActions.delete(event));
              }}
            >
              <DeleteIcon fontSize="small" className={classes.deleteIcon} />
            </IconButton>
          </ListItemButton>
        ))}
      </List>
    </Drawer>
  );
};

export default EventsDrawer;
