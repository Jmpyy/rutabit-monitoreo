import React from 'react';
import { Paper, IconButton, Typography, InputBase } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
    overlay: {
        position: 'absolute',
        top: theme.spacing(2),
        left: theme.spacing(2),
        width: theme.dimensions.drawerWidthDesktop,
        bottom: theme.spacing(2),
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'none',
        [theme.breakpoints.down('md')]: {
            width: '100%',
            left: 0,
            top: 0,
            bottom: 0,
        }
    },
    paper: {
        pointerEvents: 'auto',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#051130', // Solid fallback
        border: '1px solid rgba(0, 229, 255, 0.2)',
        boxShadow: '0 0 20px rgba(0, 0, 0, 0.5)',
        color: '#fff',
        borderRadius: '12px !important',
        overflow: 'hidden',
    },
    header: {
        padding: theme.spacing(2),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
        backgroundColor: 'rgba(0, 229, 255, 0.05)',
    },
    title: {
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 'bold',
        color: '#00E5FF',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing(1),
    },
    searchContainer: {
        padding: theme.spacing(2),
        borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
    },
    search: {
        display: 'flex',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 10, 30, 0.6)',
        border: '1px solid rgba(0, 229, 255, 0.2)',
        borderRadius: '4px',
        padding: '4px 12px',
        color: '#fff',
        transition: 'all 0.3s ease',
        '&:focus-within': {
            border: '1px solid #00E5FF',
            boxShadow: '0 0 10px rgba(0, 229, 255, 0.2)',
        },
    },
    input: {
        marginLeft: theme.spacing(1),
        flex: 1,
        color: '#fff',
        fontFamily: '"Inter", sans-serif',
    },
    content: {
        flex: 1,
        overflowY: 'auto',
        padding: 0,
    },
    closeBtn: {
        color: 'rgba(255,255,255,0.7)',
        '&:hover': {
            color: '#00E5FF',
            backgroundColor: 'rgba(0, 229, 255, 0.1)',
        }
    }
}));

const AdminPanel = ({ title, onClose, children, onSearch, searchPlaceholder, onAction, actionIcon }) => {
    const { classes } = useStyles();

    return (
        <div className={classes.overlay}>
            <Paper className={classes.paper} elevation={3}>
                <div className={classes.header}>
                    <Typography variant="h6" className={classes.title}>
                        {title}
                    </Typography>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        {onAction && (
                            <IconButton size="small" onClick={onAction} className={classes.closeBtn} style={{ marginRight: 8 }}>
                                {actionIcon}
                            </IconButton>
                        )}
                        <IconButton size="small" onClick={onClose} className={classes.closeBtn}>
                            <CloseIcon />
                        </IconButton>
                    </div>
                </div>

                {onSearch && (
                    <div className={classes.searchContainer}>
                        <div className={classes.search}>
                            <SearchIcon style={{ color: '#00E5FF' }} fontSize="small" />
                            <InputBase
                                placeholder={searchPlaceholder || "Search..."}
                                classes={{ root: classes.input }}
                                onChange={(e) => onSearch(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                <div className={classes.content}>
                    {children}
                </div>
            </Paper>
        </div>
    );
};

export default AdminPanel;
