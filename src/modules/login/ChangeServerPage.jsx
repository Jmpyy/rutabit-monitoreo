import { useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Autocomplete,
  TextField,
  Dialog,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material';
import { createFilterOptions } from '@mui/material/useAutocomplete';
import { useNavigate } from 'react-router-dom';
import { Scanner } from '@yudiel/react-qr-scanner';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import Loader from '../../common/ui/Loader';
import { errorsActions } from '../../app/store';
import LoginLayout from './LoginLayout';

const currentServer = `${window.location.protocol}//${window.location.host}`;

const officialServers = [
  currentServer,
  'http://localhost:8082',
  'http://localhost:3000',
].filter((value, index, self) => self.indexOf(value) === index);

const ChangeServerPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const t = useTranslation();

  const filter = createFilterOptions();
  const [loading, setLoading] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [inputValue, setInputValue] = useState(currentServer);
  const [scannerOpen, setScannerOpen] = useState(false);

  const validateUrl = (url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleSubmit = (url) => {
    setLoading(true);
    if (window.webkit && window.webkit.messageHandlers.appInterface) {
      window.webkit.messageHandlers.appInterface.postMessage(`server|${url}`);
    } else if (window.appInterface) {
      window.appInterface.postMessage(`server|${url}`);
    } else {
      window.location.replace(url);
    }
  };

  const handleScanResult = (codes) => {
    if (codes && codes.length) {
      const value = codes[0].rawValue || codes[0].value || '';
      if (value) {
        setInputValue(value);
        setInvalid(!validateUrl(value));
        setScannerOpen(false);
      }
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <LoginLayout>
      <div className="mb-4">
        <a href="https://rutabit.com.ar" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-4 hover-lift">
          <img src="/assets/img/brand/rutabit-logo.png" alt="Rutabit" height="40" onError={(e) => { e.target.style.display = 'none'; }} />
          <div className="d-flex flex-column text-start">
            <span className="font-heading fw-bold text-white fs-5 lh-1">SERVIDOR</span>
            <span className="text-accent small" style={{ fontSize: '0.7rem', letterSpacing: '2px', color: '#00E5FF' }}>CONFIGURACIÓN</span>
          </div>
        </a>
      </div>

      <div className="mb-4 text-start">
        <label className="form-label text-light-50 small ms-1">{t('settingsServer')}</label>
        {/* Note: MUI Autocomplete is complex to replace, keeping it but styled to match dark theme via sx */}
        <Autocomplete
          freeSolo
          options={officialServers}
          renderInput={(params) => (
            <TextField
              {...params}
              error={invalid}
              variant="filled"
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '4px',
                '& .MuiFilledInput-root': { color: 'white' },
                '& .MuiInputLabel-root': { color: '#aaa' },
                '& .MuiFilledInput-underline:before': { borderBottomColor: 'rgba(0, 229, 255, 0.3)' },
                '& .MuiFilledInput-underline:after': { borderBottomColor: '#00E5FF' },
              }}
            />
          )}
          value={currentServer}
          onChange={(_, value) =>
            value && validateUrl(value) ? handleSubmit(value) : setInvalid(true)
          }
          inputValue={inputValue}
          onInputChange={(_, value) => {
            setInputValue(value);
            setInvalid(false);
          }}
          filterOptions={filter}
        />
      </div>

      <div className="d-grid gap-2">
        <button
          className="btn btn-primary fw-bold"
          onClick={() => (inputValue && validateUrl(inputValue) ? handleSubmit(inputValue) : setInvalid(true))}
          disabled={!inputValue || invalid}
        >
          {t('sharedSave')}
        </button>

        {Boolean(navigator?.mediaDevices?.getUserMedia) && (
          <button className="btn btn-outline-info" onClick={() => setScannerOpen(true)}>
            <i className="bi bi-qr-code me-2"></i> {t('sharedQrCode')}
          </button>
        )}

        <button className="btn btn-outline-light btn-sm mt-2" onClick={() => navigate(-1)}>
          {t('sharedCancel')}
        </button>
      </div>


      <Dialog fullWidth maxWidth="sm" open={scannerOpen} onClose={() => setScannerOpen(false)}>
        <DialogContent>
          <Scanner
            constraints={{ facingMode: 'environment' }}
            onScan={handleScanResult}
            onError={(error) => dispatch(errorsActions.push(String(error)))}
            styles={{ container: { width: '100%' } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setScannerOpen(false)}>{t('sharedCancel')}</Button>
        </DialogActions>
      </Dialog>
    </LoginLayout>
  );
};

export default ChangeServerPage;
