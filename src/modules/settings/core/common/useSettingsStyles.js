import { makeStyles } from 'tss-react/mui';

// Estilos globales para los formularios y listas de la sección Ajustes
export default makeStyles()((theme) => ({
  // ── Tablas (listas: DevicesPage, UsersPage, etc.) ─────────────────
  table: {
    marginBottom: theme.spacing(10),
    '& .MuiTableHead-root': {
      '& .MuiTableCell-root': {
        background: 'rgba(0,229,255,0.06)',
        borderBottom: '1px solid rgba(0,229,255,0.15)',
        color: '#00E5FF',
        fontFamily: '"Rajdhani", sans-serif',
        fontWeight: 700,
        fontSize: '0.78rem',
        letterSpacing: '1.5px',
        textTransform: 'uppercase',
        padding: '10px 16px',
      },
    },
    '& .MuiTableBody-root': {
      '& .MuiTableRow-root': {
        transition: 'background 0.15s',
        '&:hover': {
          background: 'rgba(0,229,255,0.04)',
        },
        '& .MuiTableCell-root': {
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          color: 'rgba(255,255,255,0.82)',
          fontFamily: '"Rajdhani", sans-serif',
          fontSize: '0.88rem',
          padding: '10px 16px',
        },
      },
    },
  },
  columnAction: {
    width: '1%',
    paddingRight: theme.spacing(1),
  },
  // ── Formularios de edición (EditItemView) ─────────────────────────
  container: {
    marginTop: theme.spacing(3),
    marginBottom: theme.spacing(3),
  },
  buttons: {
    marginTop: theme.spacing(2),
    marginBottom: theme.spacing(2),
    display: 'flex',
    justifyContent: 'space-evenly',
    gap: theme.spacing(2),
    '& > *': {
      flexBasis: '45%',
      fontFamily: '"Rajdhani", sans-serif',
      fontWeight: 700,
      letterSpacing: '1px',
      borderRadius: '8px',
    },
    '& .MuiButton-outlined': {
      borderColor: 'rgba(0,229,255,0.35)',
      color: 'rgba(255,255,255,0.7)',
      '&:hover': {
        borderColor: '#00E5FF',
        background: 'rgba(0,229,255,0.06)',
        color: '#fff',
      },
    },
    '& .MuiButton-contained': {
      background: 'linear-gradient(135deg, #00B4D8 0%, #0077B6 100%)',
      boxShadow: '0 4px 15px rgba(0,180,216,0.3)',
      color: '#fff',
      '&:hover': {
        background: 'linear-gradient(135deg, #00E5FF 0%, #0096C7 100%)',
        boxShadow: '0 4px 20px rgba(0,229,255,0.4)',
      },
    },
  },
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2),
    paddingBottom: theme.spacing(3),
    // Accordions cyberpunk
    '& .MuiAccordion-root': {
      background: 'rgba(4,14,42,0.6)',
      border: '1px solid rgba(0,229,255,0.12)',
      borderRadius: '10px !important',
      boxShadow: 'none',
      '&:before': { display: 'none' },
      '&.Mui-expanded': {
        border: '1px solid rgba(0,229,255,0.25)',
        boxShadow: '0 0 20px rgba(0,229,255,0.06)',
      },
    },
    '& .MuiAccordionSummary-root': {
      background: 'rgba(0,229,255,0.04)',
      borderRadius: '10px',
      borderBottom: '1px solid rgba(0,229,255,0.1)',
      minHeight: '48px',
      '&.Mui-expanded': { minHeight: '48px' },
      '& .MuiAccordionSummary-content': {
        '& .MuiTypography-root': {
          fontFamily: '"Rajdhani", sans-serif',
          fontWeight: 700,
          fontSize: '0.85rem',
          color: '#00E5FF',
          letterSpacing: '1px',
          textTransform: 'uppercase',
        },
      },
      '& .MuiAccordionSummary-expandIconWrapper': {
        color: 'rgba(0,229,255,0.6)',
      },
    },
    '& .MuiAccordionDetails-root': {
      padding: theme.spacing(2),
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
    },
    // TextFields dentro de accordions
    '& .MuiTextField-root, & .MuiFormControl-root': {
      '& .MuiOutlinedInput-root': {
        background: 'rgba(0,10,30,0.4)',
        borderRadius: '8px',
        color: '#fff',
        fontFamily: '"Inter", sans-serif',
        '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
        '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.5)' },
        '&.Mui-focused fieldset': {
          borderColor: '#00E5FF',
          boxShadow: '0 0 8px rgba(0,229,255,0.15)',
        },
      },
      '& .MuiInputLabel-root': {
        color: 'rgba(255,255,255,0.45)',
        fontFamily: '"Inter", sans-serif',
        '&.Mui-focused': { color: '#00E5FF' },
      },
      '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.4)' },
      '& .MuiInputBase-input': { color: '#fff' },
      '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.4)' },
    },
    '& .MuiCheckbox-root': {
      color: 'rgba(0,229,255,0.4)',
      '&.Mui-checked': { color: '#00E5FF' },
    },
    '& .MuiFormControlLabel-label': {
      fontFamily: '"Rajdhani", sans-serif',
      color: 'rgba(255,255,255,0.7)',
    },
    '& .MuiSwitch-root': {
      '& .MuiSwitch-thumb': { color: '#fff' },
      '& .MuiSwitch-track': { backgroundColor: 'rgba(255,255,255,0.2)' },
      '& .Mui-checked': {
        '& .MuiSwitch-thumb': { color: '#00E5FF' },
        '& + .MuiSwitch-track': { backgroundColor: 'rgba(0,229,255,0.4) !important' },
      },
    },
  },
  verticalActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1),
  },
}));
