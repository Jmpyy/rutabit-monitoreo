import { useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  createFilterOptions,
  Autocomplete,
  Button,
  Snackbar,
  Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DataObjectIcon from '@mui/icons-material/DataObject';
import SettingsEthernetIcon from '@mui/icons-material/SettingsEthernet';
import BugReportIcon from '@mui/icons-material/BugReport';
import EditItemView from './components/EditItemView';
import { useTranslation } from '../../../common/ui/LocalizationProvider';
import usePositionAttributes from '../../../common/attributes/usePositionAttributes';
import SettingsMenu from './components/SettingsMenu';
import SelectField from '../../../common/ui/SelectField';
import { useCatch } from '../../../reactHelper';
import { snackBarDurationLongMs } from '../../../common/util/duration';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../../../common/util/fetchOrThrow';
import { makeStyles } from 'tss-react/mui';

const useCyberStyles = makeStyles()((theme) => ({
  cyberAccordion: {
    background: 'rgba(5, 17, 48, 0.5) !important',
    backdropFilter: 'blur(12px) !important',
    border: '1px solid rgba(255, 255, 255, 0.08) !important',
    borderRadius: '12px !important',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5) !important',
    overflow: 'hidden',
    marginBottom: '20px',
    '&:before': { display: 'none' },
  },
  accordionSummary: {
    borderBottom: '1px solid rgba(0, 229, 255, 0.1)',
    background: 'rgba(0, 229, 255, 0.03)',
    padding: '16px 24px !important',
    '& .MuiTypography-root': {
      fontFamily: '"Rajdhani", sans-serif',
      color: '#fff',
      fontSize: '1.2rem',
      fontWeight: 600,
      letterSpacing: '1px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    '& .MuiSvgIcon-root': { color: '#00E5FF' }
  },
  accordionDetails: {
    padding: '24px !important',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    '& .MuiTextField-root, & .MuiFormControl-root, & .MuiAutocomplete-root': {
      width: '100%',
      '& .MuiInputBase-root': {
        background: 'rgba(0, 10, 30, 0.4)',
        borderRadius: '8px',
      },
      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.2)' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 229, 255, 0.5)' },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { 
        borderColor: '#00E5FF', boxShadow: '0 0 10px rgba(0,229,255,0.2)' 
      },
      '& .MuiInputBase-input': { color: '#fff', fontFamily: '"Inter", sans-serif', fontSize: '0.95rem' },
      '& .MuiInputLabel-root': { color: 'rgba(0,229,255,0.7)', fontFamily: '"Rajdhani", sans-serif', fontWeight: 600, letterSpacing: '1px' },
      '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
      '& .MuiSelect-icon': { color: '#00E5FF' },
      '& .MuiTypography-root': { color: '#fff' },
      '& .MuiIconButton-root': { color: '#00E5FF' }
    }
  },
  codeEditor: {
    '& .MuiInputBase-root': {
      fontFamily: '"Fira Code", monospace !important',
      color: '#00ffcc !important',
      background: 'rgba(0, 0, 0, 0.6) !important',
      borderLeft: '4px solid #00E5FF',
    }
  },
  btnTest: {
    background: 'rgba(0, 229, 255, 0.1) !important',
    border: '1px solid rgba(0, 229, 255, 0.4) !important',
    color: '#00E5FF !important',
    fontFamily: '"Rajdhani", sans-serif',
    letterSpacing: '1px',
    fontWeight: 600,
    boxShadow: '0 4px 15px rgba(0,229,255,0.2)',
    '&:hover': { background: 'rgba(0, 229, 255, 0.2) !important', boxShadow: '0 6px 20px rgba(0,229,255,0.4)' },
    '&.Mui-disabled': { opacity: 0.5, border: '1px solid rgba(255,255,255,0.1) !important' }
  }
}));

const allowedProperties = [
  'valid',
  'latitude',
  'longitude',
  'altitude',
  'speed',
  'course',
  'address',
  'accuracy',
];

const ComputedAttributePage = () => {
  const { classes: baseClasses } = useSettingsStyles();
  const { classes } = useCyberStyles();
  const t = useTranslation();

  const positionAttributes = usePositionAttributes(t);

  const [item, setItem] = useState();
  const [deviceId, setDeviceId] = useState();
  const [result, setResult] = useState();

  const options = Object.entries(positionAttributes)
    .filter(([key, value]) => !value.property || allowedProperties.includes(key))
    .map(([key, value]) => ({
      key,
      name: value.name,
      type: value.type,
    }));

  const filter = createFilterOptions({
    stringify: (option) => option.name,
  });

  const testAttribute = useCatch(async () => {
    const query = new URLSearchParams({ deviceId });
    const url = `/api/attributes/computed/test?${query.toString()}`;
    const response = await fetchOrThrow(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    setResult(await response.text());
  });

  const validate = () => item && item.description && item.expression;

  return (
    <EditItemView
      endpoint="attributes/computed"
      item={item}
      setItem={setItem}
      validate={validate}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedComputedAttribute']}
    >
      {item && (
        <Box sx={{ pb: 4 }}>
          {/* Requerido */}
          <Accordion defaultExpanded elevation={0} className={classes.cyberAccordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
              <Typography><DataObjectIcon /> {t('sharedRequired')}</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <TextField
                value={item.description || ''}
                onChange={(e) => setItem({ ...item, description: e.target.value })}
                label={t('sharedDescription')}
              />
              <Autocomplete
                freeSolo
                value={
                  options.find((option) => option.key === item.attribute) || item.attribute || null
                }
                onChange={(_, option) => {
                  const attribute = option ? option.key || option.inputValue || option : null;
                  if (option && (option.type || option.inputValue)) {
                    setItem({ ...item, attribute, type: option.type });
                  } else {
                    setItem({ ...item, attribute });
                  }
                }}
                filterOptions={(options, params) => {
                  const filtered = filter(options, params);
                  if (
                    params.inputValue &&
                    !options.some((x) => (typeof x === 'object' ? x.key : x) === params.inputValue)
                  ) {
                    filtered.push({
                      inputValue: params.inputValue,
                      name: `${t('sharedAdd')} "${params.inputValue}"`,
                    });
                  }
                  return filtered;
                }}
                options={options}
                getOptionLabel={(option) =>
                  typeof option === 'object' ? option.inputValue || option.name : option
                }
                renderOption={(props, option) => <li {...props}>{option.name || option}</li>}
                renderInput={(params) => <TextField {...params} label={t('sharedAttribute')} />}
              />
              <TextField
                className={classes.codeEditor}
                value={item.expression || ''}
                onChange={(e) => setItem({ ...item, expression: e.target.value })}
                label={t('sharedExpression')}
                placeholder={`id ? result_true : result_false`}
                multiline
                rows={4}
              />
              <FormControl disabled={item.attribute in positionAttributes}>
                <InputLabel>{t('sharedType')}</InputLabel>
                <Select
                  label={t('sharedType')}
                  value={item.type || ''}
                  onChange={(e) => setItem({ ...item, type: e.target.value })}
                >
                  <MenuItem value="string">{t('sharedTypeString')}</MenuItem>
                  <MenuItem value="number">{t('sharedTypeNumber')}</MenuItem>
                  <MenuItem value="boolean">{t('sharedTypeBoolean')}</MenuItem>
                </Select>
              </FormControl>
            </AccordionDetails>
          </Accordion>

          {/* Extra */}
          <Accordion elevation={0} className={classes.cyberAccordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
              <Typography><SettingsEthernetIcon /> {t('sharedExtra')}</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <TextField
                type="number"
                value={item.priority || 0}
                onChange={(e) => setItem({ ...item, priority: Number(e.target.value) })}
                label={t('sharedPriority')}
              />
            </AccordionDetails>
          </Accordion>

          {/* Testing */}
          <Accordion elevation={0} className={classes.cyberAccordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} className={classes.accordionSummary}>
              <Typography><BugReportIcon /> {t('sharedTest')}</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <Typography style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                Ejecuta el bloque de código para compilar la expresión simulando un dispositivo conectado real.
              </Typography>
              <SelectField
                value={deviceId}
                onChange={(e) => setDeviceId(Number(e.target.value))}
                endpoint="/api/devices"
                label={t('sharedDevice')}
              />
              <Button
                variant="outlined"
                className={classes.btnTest}
                startIcon={<BugReportIcon />}
                onClick={testAttribute}
                disabled={!deviceId}
              >
                {t('sharedTestExpression').toUpperCase()}
              </Button>
              <Snackbar
                open={!!result}
                onClose={() => setResult(null)}
                autoHideDuration={snackBarDurationLongMs}
                message={result}
                ContentProps={{ sx: { background: '#020510', border: '1px solid #00ffcc', color: '#00ffcc', fontFamily: '"Fira Code", monospace' } }}
              />
            </AccordionDetails>
          </Accordion>
        </Box>
      )}
    </EditItemView>
  );
};

export default ComputedAttributePage;
