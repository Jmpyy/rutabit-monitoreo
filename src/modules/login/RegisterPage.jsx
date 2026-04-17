import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Snackbar, IconButton } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import LoginLayout from './LoginLayout';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import { snackBarDurationShortMs } from '../../common/util/duration';
import { useCatch, useEffectAsync } from '../../reactHelper';
import { sessionActions } from '../../app/store';
import fetchOrThrow from '../../common/util/fetchOrThrow';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const t = useTranslation();

  const server = useSelector((state) => state.session.server);
  const totpForce = useSelector((state) => state.session.server.attributes.totpForce);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpKey, setTotpKey] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffectAsync(async () => {
    if (totpForce) {
      const response = await fetchOrThrow('/api/users/totp', { method: 'POST' });
      setTotpKey(await response.text());
    }
  }, [totpForce, setTotpKey]);

  const handleSubmit = useCatch(async (event) => {
    event.preventDefault();
    await fetchOrThrow('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, totpKey }),
    });
    setSnackbarOpen(true);
  });

  return (
    <LoginLayout>
      <div className="mb-4">
        <a href="https://rutabit.com.ar" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-4 hover-lift">
          <img src="/assets/img/brand/rutabit-logo.png" alt="Rutabit" height="40" onError={(e) => { e.target.style.display = 'none'; }} />
          <div className="d-flex flex-column text-start">
            <span className="font-heading fw-bold text-white fs-5 lh-1">REGISTRO</span>
            <span className="text-accent small" style={{ fontSize: '0.7rem', letterSpacing: '2px', color: '#00E5FF' }}>NUEVO USUARIO</span>
          </div>
        </a>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-3 text-start">
          <label className="form-label text-light-50 small ms-1">{t('sharedName')}</label>
          <div className="input-group">
            <span className="input-group-text"><i className="bi bi-person"></i></span>
            <input
              required
              type="text"
              className="form-control form-control-tech shadow-none"
              name="name"
              value={name}
              autoComplete="name"
              autoFocus
              onChange={(event) => setName(event.target.value)}
            />
          </div>
        </div>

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

        <div className="mb-4 text-start">
          <label className="form-label text-light-50 small ms-1">{t('userPassword')}</label>
          <div className="input-group">
            <span className="input-group-text"><i className="bi bi-lock"></i></span>
            <input
              required
              type="password"
              className="form-control form-control-tech shadow-none"
              name="password"
              value={password}
              autoComplete="new-password"
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
        </div>

        {totpForce && (
          <div className="mb-4 text-start">
            <label className="form-label text-light-50 small ms-1">{t('loginTotpKey')}</label>
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-key"></i></span>
              <input
                required
                readOnly
                type="text"
                className="form-control form-control-tech shadow-none"
                value={totpKey || ''}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-100 fw-bold mb-3"
          disabled={!name || !password || !(server.newServer || /(.+)@(.+)\.(.{2,})/.test(email))}
        >
          {t('loginRegister')}
        </button>

        {!server.newServer && (
          <div className="mt-3">
            <button type="button" className="btn btn-outline-light btn-sm" onClick={() => navigate('/login')}>
              <i className="bi bi-arrow-left me-1"></i> {t('sharedCancel')}
            </button>
          </div>
        )}
      </form>

      <Snackbar
        open={snackbarOpen}
        onClose={() => {
          dispatch(sessionActions.updateServer({ ...server, newServer: false }));
          navigate('/login');
        }}
        autoHideDuration={snackBarDurationShortMs}
        message={t('loginCreated')}
      />
    </LoginLayout>
  );
};

export default RegisterPage;
