import { useState, useEffect } from 'react';
import {
  Button, Link, Snackbar, IconButton, Box, Typography, TextField, InputAdornment, Paper, CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { sessionActions } from '../../app/store';
import { useTranslation } from '../../common/ui/LocalizationProvider';
import usePersistedState from '../../common/util/usePersistedState';
import {
  generateLoginToken, handleLoginTokenListeners, nativeEnvironment, nativePostMessage,
} from '../../common/ui/NativeInterface';
import { useCatch } from '../../reactHelper';
import QrCodeDialog from '../../common/ui/QrCodeDialog';
import fetchOrThrow from '../../common/util/fetchOrThrow';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const t = useTranslation();

  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = usePersistedState('loginEmail', '');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showQr, setShowQr] = useState(false);

  // Server/Config selectors
  const registrationEnabled = useSelector((state) => state.session.server.registration);
  const emailEnabled = useSelector((state) => state.session.server.emailEnabled);
  const openIdEnabled = useSelector((state) => state.session.server.openIdEnabled);
  const openIdForced = useSelector((state) => state.session.server.openIdEnabled && state.session.server.openIdForce);
  const [codeEnabled, setCodeEnabled] = useState(false);

  const [announcementShown, setAnnouncementShown] = useState(false);
  const announcement = useSelector((state) => state.session.server.announcement);

  const handlePasswordLogin = async (event) => {
    event.preventDefault();
    setFailed(false);
    setLoading(true);
    try {
      const query = `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
      const response = await fetch('/api/session', {
        method: 'POST',
        body: new URLSearchParams(code.length ? `${query}&code=${code}` : query),
      });
      if (response.ok) {
        const user = await response.json();
        generateLoginToken();
        dispatch(sessionActions.updateUser(user));
        const target = window.sessionStorage.getItem('postLogin') || '/';
        window.sessionStorage.removeItem('postLogin');
        navigate(target, { replace: true });
      } else if (response.status === 401 && response.headers.get('WWW-Authenticate') === 'TOTP') {
        setCodeEnabled(true);
        setLoading(false);
      } else {
        throw Error(await response.text());
      }
    } catch {
      setFailed(true);
      setPassword('');
      setLoading(false);
    }
  };

  const handleTokenLogin = useCatch(async (token) => {
    const response = await fetchOrThrow(`/api/session?token=${encodeURIComponent(token)}`);
    const user = await response.json();
    dispatch(sessionActions.updateUser(user));
    navigate('/');
  });

  const handleOpenIdLogin = () => {
    document.location = '/api/session/openid/auth';
  };

  useEffect(() => nativePostMessage('authentication'), []);

  useEffect(() => {
    const listener = (token) => handleTokenLogin(token);
    handleLoginTokenListeners.add(listener);
    return () => handleLoginTokenListeners.delete(listener);
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#020813',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Rajdhani', sans-serif"
      }}
    >
      {/* BACKGROUND EFFECTS */}
      <Box sx={{
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        background: 'radial-gradient(circle at 50% 50%, rgba(0, 229, 255, 0.05) 0%, transparent 60%)',
        zIndex: 0
      }} />
      <Box sx={{
        position: 'absolute', top: '20%', left: '20%', width: '400px', height: '400px',
        background: 'rgba(0, 229, 255, 0.08)', filter: 'blur(100px)', borderRadius: '50%', zIndex: 0
      }} />
      <Box sx={{
        position: 'absolute', bottom: '10%', right: '20%', width: '300px', height: '300px',
        background: 'rgba(0, 229, 255, 0.05)', filter: 'blur(80px)', borderRadius: '50%', zIndex: 0
      }} />

      <Box sx={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '420px', px: 2 }}>
        <Paper
          elevation={24}
          sx={{
            background: 'rgba(5, 17, 48, 0.7)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            borderRadius: '16px',
            p: { xs: 3, sm: 5 },
            boxShadow: '0 8px 32px rgba(0, 229, 255, 0.2)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* SCANNER LINE */}
          <Box
            sx={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '2px',
              background: 'linear-gradient(90deg, transparent, #00E5FF, transparent)',
              animation: 'scan 3s linear infinite',
              opacity: 0.6
            }}
          />

          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <img src="/assets/img/brand/rutabit-logo.png" alt="Rutabit" style={{ height: '45px' }} onError={(e) => { e.target.style.display = 'none'; }} />
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="h5" sx={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, color: '#fff', lineHeight: 1 }}>
                  RUTABIT
                </Typography>
                <Typography variant="caption" sx={{ color: '#00E5FF', letterSpacing: '2px', fontSize: '0.65rem', fontWeight: 600 }}>
                  SECURE ACCESS
                </Typography>
              </Box>
            </Box>
          </Box>

          <form onSubmit={handlePasswordLogin}>
            {failed && (
              <Box sx={{
                mb: 3, p: 1.5, borderRadius: '8px', background: 'rgba(255, 71, 87, 0.1)',
                border: '1px solid rgba(255, 71, 87, 0.5)', color: '#FF4757',
                display: 'flex', alignItems: 'center', gap: 1, fontSize: '0.85rem'
              }}>
                <CloseIcon fontSize="small" />
                <span>Credenciales inválidas. Acceso denegado.</span>
              </Box>
            )}

            {!openIdForced && (
              <>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', display: 'block', mb: 1, fontFamily: "'Inter', sans-serif" }}>
                    IDENTIFICADOR
                  </Typography>
                  <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="operador@rutabit.net"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus={!email}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><PersonIcon sx={{ color: '#00E5FF' }} /></InputAdornment>,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: '#fff', background: 'rgba(0,0,0,0.2)', fontFamily: "'Inter', sans-serif",
                        '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
                        '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.5)' },
                        '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
                      },
                      '& input:-webkit-autofill': {
                         WebkitBoxShadow: '0 0 0 1000px rgba(5, 17, 48, 1) inset',
                         WebkitTextFillColor: '#fff',
                      }
                    }}
                  />
                </Box>

                <Box sx={{ mb: 4 }}>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', display: 'block', mb: 1, fontFamily: "'Inter', sans-serif" }}>
                    CÓDIGO DE ACCESO
                  </Typography>
                  <TextField
                    fullWidth
                    variant="outlined"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: '#00E5FF' }} /></InputAdornment>,
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'rgba(0,229,255,0.7)' }}>
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: '#fff', background: 'rgba(0,0,0,0.2)', fontFamily: "'Inter', sans-serif",
                        '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
                        '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.5)' },
                        '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
                      },
                      '& input:-webkit-autofill': {
                         WebkitBoxShadow: '0 0 0 1000px rgba(5, 17, 48, 1) inset',
                         WebkitTextFillColor: '#fff',
                      }
                    }}
                  />
                </Box>

                {codeEnabled && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', display: 'block', mb: 1, fontFamily: "'Inter', sans-serif" }}>
                      {t('loginTotpCode').toUpperCase()}
                    </Typography>
                    <TextField
                      fullWidth
                      variant="outlined"
                      type="number"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      required
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><VpnKeyIcon sx={{ color: '#00E5FF' }} /></InputAdornment>,
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          color: '#fff', background: 'rgba(0,0,0,0.2)', fontFamily: "'Inter', sans-serif",
                          '& fieldset': { borderColor: 'rgba(0,229,255,0.2)' },
                          '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.5)' },
                          '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
                        }
                      }}
                    />
                  </Box>
                )}

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={!email || !password || (codeEnabled && !code) || loading}
                  sx={{
                    pt: 1.5, pb: 1.5,
                    background: loading ? 'rgba(0,229,255,0.2)' : '#00E5FF',
                    color: loading ? '#00E5FF' : '#051130',
                    fontFamily: "'Rajdhani', sans-serif", fontSize: '1.2rem', fontWeight: 700, letterSpacing: '2px',
                    boxShadow: loading ? 'none' : '0 4px 15px rgba(0,229,255,0.4)',
                    '&:hover': {
                      background: '#00B8D4',
                      boxShadow: '0 6px 20px rgba(0,229,255,0.6)',
                    },
                    '&.Mui-disabled': {
                      background: 'rgba(255,255,255,0.05)',
                      color: 'rgba(255,255,255,0.3)'
                    }
                  }}
                >
                  {loading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                       <CircularProgress size={24} sx={{ color: '#00E5FF' }} />
                       <span>AUTENTICANDO...</span>
                    </Box>
                  ) : (
                    "INICIAR CONEXIÓN"
                  )}
                </Button>
              </>
            )}

            {openIdEnabled && (
              <Button
                onClick={() => handleOpenIdLogin()}
                variant="outlined"
                fullWidth
                sx={{
                  mt: 2, pt: 1.2, pb: 1.2,
                  borderColor: 'rgba(0,229,255,0.3)', color: '#00E5FF',
                  fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, letterSpacing: '1px',
                  '&:hover': { background: 'rgba(0,229,255,0.1)', borderColor: '#00E5FF' }
                }}
              >
                {t('loginOpenId')}
              </Button>
            )}
          </form>

        </Paper>

        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Link href="https://rutabit.com.ar" underline="none" sx={{ color: 'rgba(255,255,255,0.5)', fontFamily: "'Inter', sans-serif", fontSize: '0.85rem', '&:hover': { color: '#00E5FF' } }}>
            ← VOLVER AL PROTOCOLO PRINCIPAL
          </Link>
          {registrationEnabled && !openIdForced && (
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center', gap: 2, color: 'rgba(255,255,255,0.3)' }}>
              <Link onClick={() => navigate('/register')} component="button" underline="none" sx={{ color: 'rgba(0,229,255,0.7)', fontSize: '0.85rem', '&:hover': { color: '#00E5FF' } }}>
                REGISTRAR OPERADOR
              </Link>
              {emailEnabled && <span>|</span>}
              {emailEnabled && (
                <Link onClick={() => navigate('/reset-password')} component="button" underline="none" sx={{ color: 'rgba(0,229,255,0.7)', fontSize: '0.85rem', '&:hover': { color: '#00E5FF' } }}>
                  RECUPERAR ACCESO
                </Link>
              )}
            </Box>
          )}
          {!registrationEnabled && emailEnabled && !openIdForced && (
            <Box sx={{ mt: 2 }}>
              <Link onClick={() => navigate('/reset-password')} component="button" underline="none" sx={{ color: 'rgba(0,229,255,0.7)', fontSize: '0.85rem', '&:hover': { color: '#00E5FF' } }}>
                RECUPERAR ACCESO
              </Link>
            </Box>
          )}
        </Box>
      </Box>

      <QrCodeDialog open={showQr} onClose={() => setShowQr(false)} />
      <Snackbar
        open={!!announcement && !announcementShown}
        message={announcement}
        action={(
          <IconButton size="small" color="inherit" onClick={() => setAnnouncementShown(true)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      />
      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(400px); }
        }
      `}</style>
    </Box>
  );
};

export default LoginPage;
