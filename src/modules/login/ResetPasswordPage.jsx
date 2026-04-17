import { useState } from 'react';
import { Snackbar } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import LoginLayout from './LoginLayout';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import { snackBarDurationShortMs } from '../../common/util/duration';
import { useCatch } from '../../reactHelper';
import fetchOrThrow from '../../common/util/fetchOrThrow';

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const t = useTranslation();

  const [searchParams] = useSearchParams();
  const token = searchParams.get('passwordReset');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const handleSubmit = useCatch(async (event) => {
    event.preventDefault();
    if (!token) {
      await fetchOrThrow('/api/password/reset', {
        method: 'POST',
        body: new URLSearchParams(`email=${encodeURIComponent(email)}`),
      });
    } else {
      await fetchOrThrow('/api/password/update', {
        method: 'POST',
        body: new URLSearchParams(`token=${encodeURIComponent(token)}&password=${encodeURIComponent(password)}`),
      });
    }
    setSnackbarOpen(true);
  });

  return (
    <LoginLayout>
      <div className="mb-4">
        <a href="https://rutabit.com.ar" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-4 hover-lift">
          <img src="/assets/img/brand/rutabit-logo.png" alt="Rutabit" height="40" onError={(e) => { e.target.style.display = 'none'; }} />
          <div className="d-flex flex-column text-start">
            <span className="font-heading fw-bold text-white fs-5 lh-1">RUTABIT</span>
            <span className="text-accent small" style={{ fontSize: '0.7rem', letterSpacing: '2px', color: '#00E5FF' }}>RESTORE</span>
          </div>
        </a>
      </div>

      <form onSubmit={handleSubmit}>
        {!token ? (
          <div className="mb-3 text-start">
            <label className="form-label text-light-50 small ms-1">{t('userEmail')}</label>
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-envelope"></i></span>
              <input
                required
                type="email"
                className="form-control form-control-tech shadow-none"
                name="email"
                value={email}
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>
        ) : (
          <div className="mb-3 text-start">
            <label className="form-label text-light-50 small ms-1">{t('userPassword')}</label>
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-lock"></i></span>
              <input
                required
                type="password"
                className="form-control form-control-tech shadow-none"
                name="password"
                value={password}
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-100 fw-bold mb-3"
          disabled={!/(.+)@(.+)\.(.{2,})/.test(email) && !password}
        >
          {t('loginReset')}
        </button>

        <div className="mt-3">
          <button type="button" className="btn btn-outline-light btn-sm" onClick={() => navigate('/login')}>
            <i className="bi bi-arrow-left me-1"></i> {t('sharedCancel')}
          </button>
        </div>

      </form>
      <Snackbar
        open={snackbarOpen}
        onClose={() => navigate('/login')}
        autoHideDuration={snackBarDurationShortMs}
        message={!token ? t('loginResetSuccess') : t('loginUpdateSuccess')}
      />
    </LoginLayout>
  );
};

export default ResetPasswordPage;
