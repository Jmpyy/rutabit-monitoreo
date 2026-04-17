import { useState } from 'react';
import {
  Checkbox, IconButton, InputAdornment,
  FormControlLabel, TextField, Box, Button, Chip, Divider, Tooltip,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import TuneIcon from '@mui/icons-material/Tune';
import CodeIcon from '@mui/icons-material/Code';
import StraightenIcon from '@mui/icons-material/Straighten';
import SpeedIcon from '@mui/icons-material/Speed';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import NumbersIcon from '@mui/icons-material/Numbers';
import AddAttributeDialog from './AddAttributeDialog';
import { useTranslation } from '../../../../common/ui/LocalizationProvider';
import { useAttributePreference } from '../../../../common/util/preferences';
import {
  distanceFromMeters, distanceToMeters, distanceUnitString,
  speedFromKnots, speedToKnots, speedUnitString,
  volumeFromLiters, volumeToLiters, volumeUnitString,
} from '../../../../common/util/converter';
import useFeatures from '../../../../common/util/useFeatures';

// ── Ícono por tipo de atributo ─────────────────────────────────────────
const typeIcon = (type, subtype) => {
  if (subtype === 'speed') return <SpeedIcon style={{ fontSize: '13px' }} />;
  if (subtype === 'distance') return <StraightenIcon style={{ fontSize: '13px' }} />;
  if (subtype === 'volume') return <LocalGasStationIcon style={{ fontSize: '13px' }} />;
  if (type === 'boolean') return <ToggleOnIcon style={{ fontSize: '13px' }} />;
  if (type === 'number') return <NumbersIcon style={{ fontSize: '13px' }} />;
  return <TextFieldsIcon style={{ fontSize: '13px' }} />;
};

const typeColor = (type, subtype) => {
  if (subtype === 'speed') return '#FF6B35';
  if (subtype === 'distance') return '#00C853';
  if (subtype === 'volume') return '#FFC107';
  if (type === 'boolean') return '#E040FB';
  if (type === 'number') return '#00B4D8';
  return '#8C9EFF';
};

const useStyles = makeStyles()(() => ({
  wrapper: {
    background: 'rgba(4,14,42,0.65)',
    border: '1px solid rgba(0,229,255,0.12)',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'border-color 0.2s',
    '&:hover': { borderColor: 'rgba(0,229,255,0.22)' },
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '13px 18px', cursor: 'pointer',
    background: 'rgba(0,229,255,0.02)', transition: 'background 0.2s',
    '&:hover': { background: 'rgba(0,229,255,0.045)' },
    userSelect: 'none',
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  iconBox: {
    width: '32px', height: '32px', borderRadius: '8px',
    background: 'rgba(140,158,255,0.1)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  title: {
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.86rem',
    color: '#fff', letterSpacing: '1.5px', textTransform: 'uppercase',
  },
  count: {
    background: 'rgba(140,158,255,0.12)', border: '1px solid rgba(140,158,255,0.2)',
    color: '#8C9EFF', borderRadius: '10px', padding: '1px 8px',
    fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '0.72rem',
  },
  body: {
    padding: '14px 16px',
    display: 'flex', flexDirection: 'column', gap: '8px',
    borderTop: '1px solid rgba(0,229,255,0.07)',
  },
  // ── Fila de atributo ────────────────────────────────────────────────
  attrRow: {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: 'rgba(255,255,255,0.02)', borderRadius: '10px',
    padding: '6px 10px',
    border: '1px solid rgba(255,255,255,0.05)',
    transition: 'all 0.15s',
    '&:hover': {
      background: 'rgba(0,229,255,0.04)',
      borderColor: 'rgba(0,229,255,0.15)',
    },
  },
  attrKey: {
    display: 'flex', alignItems: 'center', gap: '5px',
    minWidth: 0, flex: '0 0 auto',
  },
  keyBadge: {
    fontFamily: '"Courier New", monospace', fontSize: '0.72rem',
    color: 'rgba(255,255,255,0.45)', letterSpacing: '0.3px',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    maxWidth: '160px',
  },
  // ── Campo de texto ───────────────────────────────────────────────────
  valueField: {
    flex: 1,
    '& .MuiOutlinedInput-root': {
      background: 'rgba(0,10,30,0.5)', borderRadius: '8px', color: '#fff', height: '34px',
      fontFamily: '"Inter"', fontSize: '0.84rem',
      '& fieldset': { borderColor: 'transparent' },
      '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
      '&.Mui-focused fieldset': { borderColor: '#00E5FF', boxShadow: '0 0 8px rgba(0,229,255,0.06)' },
    },
    '& input': { padding: '6px 10px' },
  },
  // ── Checkbox booleano ─────────────────────────────────────────────────
  boolRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: 'rgba(224,64,251,0.04)', borderRadius: '10px',
    padding: '6px 10px',
    border: '1px solid rgba(224,64,251,0.1)',
    '&:hover': { borderColor: 'rgba(224,64,251,0.25)', background: 'rgba(224,64,251,0.08)' },
    transition: 'all 0.15s',
  },
  boolLabel: {
    '& .MuiFormControlLabel-label': {
      fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, fontSize: '0.87rem',
      color: 'rgba(255,255,255,0.65)',
    },
    '& .MuiCheckbox-root': {
      color: 'rgba(224,64,251,0.3)',
      '&.Mui-checked': { color: '#E040FB' },
      padding: '4px',
    },
  },
  deleteBtn: {
    color: 'rgba(255,71,87,0.3) !important', width: '26px !important', height: '26px !important',
    '&:hover': { color: '#FF4757 !important', background: 'rgba(255,71,87,0.08) !important' },
  },
  divider: { borderColor: 'rgba(0,229,255,0.06)', margin: '2px 0' },
  // ── Botón añadir ──────────────────────────────────────────────────────
  addBtn: {
    border: '1px dashed rgba(0,229,255,0.2) !important',
    color: 'rgba(0,229,255,0.55) !important',
    background: 'rgba(0,229,255,0.02) !important',
    borderRadius: '10px !important',
    fontFamily: '"Rajdhani", sans-serif !important',
    fontWeight: '700 !important', letterSpacing: '1px !important',
    fontSize: '0.8rem !important', height: '36px !important',
    transition: 'all 0.2s !important',
    '&:hover': {
      border: '1px dashed rgba(0,229,255,0.5) !important',
      color: '#00E5FF !important',
      background: 'rgba(0,229,255,0.06) !important',
    },
  },
  emptyHint: {
    textAlign: 'center', padding: '12px 0 4px',
    fontSize: '0.72rem', color: 'rgba(255,255,255,0.2)', fontFamily: '"Inter"',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
  },
}));

const EditAttributesAccordion = ({
  attribute, attributes, setAttributes, definitions, focusAttribute,
}) => {
  const { classes } = useStyles();
  const t = useTranslation();
  const features = useFeatures();

  const speedUnit = useAttributePreference('speedUnit');
  const distanceUnit = useAttributePreference('distanceUnit');
  const volumeUnit = useAttributePreference('volumeUnit');
  const [open, setOpen] = useState(!!attribute);
  const [addDialogShown, setAddDialogShown] = useState(false);

  const updateAttribute = (key, value, type, subtype) => {
    const updated = { ...attributes };
    switch (subtype) {
      case 'speed': updated[key] = speedToKnots(Number(value), speedUnit); break;
      case 'distance': updated[key] = distanceToMeters(Number(value), distanceUnit); break;
      case 'volume': updated[key] = volumeToLiters(Number(value), volumeUnit); break;
      default: updated[key] = type === 'number' ? Number(value) : value; break;
    }
    setAttributes(updated);
  };

  const deleteAttribute = (key) => {
    const updated = { ...attributes };
    delete updated[key];
    setAttributes(updated);
  };

  const getAttributeName = (key, subtype) => {
    const def = definitions[key];
    const name = def ? def.name : key;
    switch (subtype) {
      case 'speed': return `${name} (${speedUnitString(speedUnit, t)})`;
      case 'distance': return `${name} (${distanceUnitString(distanceUnit, t)})`;
      case 'volume': return `${name} (${volumeUnitString(volumeUnit, t)})`;
      default: return name;
    }
  };

  const getType = (v) => {
    if (typeof v === 'number') return 'number';
    if (typeof v === 'boolean') return 'boolean';
    return 'string';
  };

  const getSubtype = (k) => definitions[k]?.subtype;

  const getDisplay = (v, sub) => {
    if (!v && v !== 0) return '';
    switch (sub) {
      case 'speed': return speedFromKnots(v, speedUnit);
      case 'distance': return distanceFromMeters(v, distanceUnit);
      case 'volume': return volumeFromLiters(v, volumeUnit);
      default: return v;
    }
  };

  const exclude = ['speedUnit', 'distanceUnit', 'altitudeUnit', 'volumeUnit', 'timezone'];
  const list = Object.keys(attributes || {})
    .filter((k) => !exclude.includes(k))
    .map((k) => ({ key: k, value: attributes[k], type: getType(attributes[k]), subtype: getSubtype(k) }))
    .sort((a, b) => (a.type === 'boolean' ? 1 : 0) - (b.type === 'boolean' ? 1 : 0));

  const handleAddResult = (def) => {
    setAddDialogShown(false);
    if (!def) return;
    switch (def.type) {
      case 'number': updateAttribute(def.key, 0); break;
      case 'boolean': updateAttribute(def.key, false); break;
      default: updateAttribute(def.key, ''); break;
    }
  };

  if (features.disableAttributes) return null;

  return (
    <div className={classes.wrapper}>
      {/* ── Header colapsable ── */}
      <div className={classes.header} onClick={() => setOpen((v) => !v)}>
        <div className={classes.headerLeft}>
          <div className={classes.iconBox}>
            <TuneIcon style={{ fontSize: '17px', color: '#8C9EFF' }} />
          </div>
          <div>
            <div className={classes.title}>
              Atributos Avanzados
            </div>
            <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)', fontFamily: '"Inter"', marginTop: '1px' }}>
              Configuración técnica y propiedades personalizadas
            </div>
          </div>
          {list.length > 0 && (
            <span className={classes.count}>{list.length}</span>
          )}
        </div>
        {open
          ? <ExpandLessIcon style={{ color: 'rgba(0,229,255,0.5)', fontSize: '19px' }} />
          : <ExpandMoreIcon style={{ color: 'rgba(255,255,255,0.22)', fontSize: '19px' }} />}
      </div>

      {/* ── Cuerpo ── */}
      {open && (
        <div className={classes.body}>
          {list.length === 0 ? (
            <div className={classes.emptyHint}>
              <CodeIcon style={{ fontSize: '30px', opacity: 0.3 }} />
              <span>Sin atributos configurados</span>
            </div>
          ) : (
            list.map(({ key, value, type, subtype }, idx) => {
              const color = typeColor(type, subtype);
              const Icon = () => typeIcon(type, subtype);
              const label = getAttributeName(key, subtype);

              if (type === 'boolean') {
                return (
                  <div key={key} className={classes.boolRow}>
                    <FormControlLabel
                      className={classes.boolLabel}
                      control={
                        <Checkbox
                          checked={value}
                          onChange={(e) => updateAttribute(key, e.target.checked)}
                          size="small"
                        />
                      }
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Chip
                            icon={<Icon />}
                            label="bool"
                            size="small"
                            sx={{ height: '18px', background: `${color}12`, color, border: `1px solid ${color}30`, fontFamily: '"Courier New"', fontSize: '0.6rem', '& .MuiChip-icon': { color: `${color} !important`, fontSize: '11px !important', ml: '3px' } }}
                          />
                          {label}
                        </Box>
                      }
                    />
                    <Tooltip title="Eliminar">
                      <IconButton size="small" className={classes.deleteBtn} onClick={() => deleteAttribute(key)}>
                        <CloseIcon style={{ fontSize: '14px' }} />
                      </IconButton>
                    </Tooltip>
                  </div>
                );
              }

              return (
                <div key={key} className={classes.attrRow}>
                  {/* Tipo badge */}
                  <Tooltip title={subtype || type}>
                    <Chip
                      icon={<Icon />}
                      label={subtype || type}
                      size="small"
                      sx={{
                        height: '20px', flexShrink: 0,
                        background: `${color}10`, color, border: `1px solid ${color}25`,
                        fontFamily: '"Courier New"', fontSize: '0.6rem', letterSpacing: '0.2px',
                        '& .MuiChip-icon': { color: `${color} !important`, fontSize: '11px !important', ml: '3px' },
                      }}
                    />
                  </Tooltip>

                  {/* Key */}
                  <div className={classes.keyBadge} title={label}>{label}</div>

                  <Box sx={{ color: 'rgba(0,229,255,0.2)', fontSize: '12px', flexShrink: 0 }}>→</Box>

                  {/* Value field */}
                  <TextField
                    className={classes.valueField}
                    type={type === 'number' ? 'number' : 'text'}
                    value={getDisplay(value, subtype)}
                    onChange={(e) => updateAttribute(key, e.target.value, type, subtype)}
                    autoFocus={focusAttribute === key}
                    size="small"
                    variant="outlined"
                  />

                  {/* Borrar */}
                  <Tooltip title="Eliminar atributo">
                    <IconButton size="small" className={classes.deleteBtn} onClick={() => deleteAttribute(key)}>
                      <CloseIcon style={{ fontSize: '14px' }} />
                    </IconButton>
                  </Tooltip>
                </div>
              );
            })
          )}

          {list.length > 0 && <Divider className={classes.divider} />}

          <Button
            className={classes.addBtn}
            fullWidth
            startIcon={<AddIcon style={{ fontSize: '16px' }} />}
            onClick={() => setAddDialogShown(true)}
          >
            Añadir atributo
          </Button>

          <AddAttributeDialog
            open={addDialogShown}
            onResult={handleAddResult}
            definitions={definitions}
          />
        </div>
      )}
    </div>
  );
};

export default EditAttributesAccordion;
