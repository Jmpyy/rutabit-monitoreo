import { makeStyles } from 'tss-react/mui';
import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Link } from 'react-router-dom';

const useStyles = makeStyles()(() => ({
  item: {
    margin: '2px 8px',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
    '& .MuiListItemIcon-root': {
      color: 'rgba(255,255,255,0.45)',
      minWidth: '40px',
      transition: 'color 0.2s',
    },
    '& .MuiListItemText-primary': {
      fontFamily: '"Rajdhani", sans-serif',
      fontWeight: 600,
      fontSize: '0.88rem',
      letterSpacing: '0.5px',
      color: 'rgba(255,255,255,0.7)',
      transition: 'color 0.2s',
    },
    '&:hover': {
      background: 'rgba(0, 229, 255, 0.07)',
      '& .MuiListItemIcon-root': { color: '#00E5FF' },
      '& .MuiListItemText-primary': { color: '#fff' },
    },
    '&.Mui-selected': {
      background: 'rgba(0, 229, 255, 0.12)',
      borderLeft: '3px solid #00E5FF',
      paddingLeft: '13px',
      '& .MuiListItemIcon-root': { color: '#00E5FF' },
      '& .MuiListItemText-primary': {
        color: '#00E5FF',
        fontWeight: 700,
      },
      '&:hover': {
        background: 'rgba(0, 229, 255, 0.16)',
      },
    },
  },
}));

const MenuItem = ({ title, link, icon, selected }) => {
  const { classes } = useStyles();
  return (
    <ListItemButton
      key={link}
      component={Link}
      to={link}
      selected={selected}
      className={classes.item}
    >
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText primary={title} />
    </ListItemButton>
  );
};

export default MenuItem;
