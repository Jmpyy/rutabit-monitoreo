import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Typography,
  Container,
  TextField,
  Button,
  Box,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LinkIcon from '@mui/icons-material/Link';
import RadarIcon from '@mui/icons-material/Radar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { useTranslation } from '../../../common/ui/LocalizationProvider';
import PageLayout from '../../../common/ui/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import { useCatchCallback } from '../../../reactHelper';
import fetchOrThrow from '../../../common/util/fetchOrThrow';

const SharePage = () => {
  const navigate = useNavigate();
  const t = useTranslation();
  const { id } = useParams();

  const device = useSelector((state) => state.devices.items[id]);

  // Estados de Configuración
  const [expiration, setExpiration] = useState(dayjs().add(1, 'week').locale('en').format('YYYY-MM-DDTHH:mm'));
  const [activePreset, setActivePreset] = useState('1w');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Generador del Enlace
  const handleShare = useCatchCallback(async () => {
    setGenerating(true);
    setCopied(false);
    const expirationTime = dayjs(expiration).toISOString();
    try {
      const response = await fetchOrThrow('/api/devices/share', {
        method: 'POST',
        body: new URLSearchParams(`deviceId=${id}&expiration=${expirationTime}`),
      });
      const token = await response.text();
      setLink(`${window.location.origin}?token=${token}`);
    } finally {
      setTimeout(() => setGenerating(false), 500); // Pequeño delay para el efecto visual
    }
  }, [id, expiration, setLink]);

  // Copiar al Portapapeles
  const handleCopy = () => {
    if (!link) return;
    navigator.clipboard?.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  // Botones Rápidos
  const applyPreset = (preset, amount, unit) => {
    setActivePreset(preset);
    setExpiration(dayjs().add(amount, unit).locale('en').format('YYYY-MM-DDTHH:mm'));
    setLink(''); // Reset link when expiration changes
  };

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['deviceShare']}>
      <Container maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
        <Paper
          elevation={0}
          sx={{
            background: 'rgba(5, 17, 48, 0.95)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(0, 229, 255, 0.4)',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0, 229, 255, 0.15)',
            fontFamily: "'Rajdhani', sans-serif",
            color: '#fff',
          }}
        >
          {/* HEADER CYBERPUNK */}
          <Box sx={{ p: 3, borderBottom: '1px solid rgba(0,229,255,0.2)', display: 'flex', alignItems: 'center', background: 'linear-gradient(90deg, rgba(0,229,255,0.1) 0%, transparent 100%)' }}>
            <RadarIcon sx={{ color: '#00E5FF', mr: 2, fontSize: 32 }} />
            <Box>
              <Typography variant="h5" sx={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, color: '#00E5FF', textTransform: 'uppercase', letterSpacing: '1px' }}>
                ENLACE DE RASTREO
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontFamily: "'Inter', sans-serif" }}>
                Compartir ubicación en tiempo real de {device?.name || t('sharedDevice')}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ p: 4 }}>
            {/* Opciones de Caducidad */}
            <Typography variant="overline" sx={{ color: '#00E5FF', mb: 1, display: 'block', fontWeight: 600 }}>1. TIEMPO DE EXPIRACIÓN</Typography>
            
            <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
              {[{ id: '1h', label: '1 HORA', args: [1, 'hour'] }, { id: '12h', label: '12 HORAS', args: [12, 'hour'] }, { id: '1d', label: '1 DÍA', args: [1, 'day'] }, { id: '1w', label: '1 SEMANA', args: [1, 'week'] }].map((btn) => (
                <Button
                  key={btn.id}
                  variant={activePreset === btn.id ? "contained" : "outlined"}
                  onClick={() => applyPreset(btn.id, btn.args[0], btn.args[1])}
                  sx={{
                    flex: 1,
                    fontFamily: "'Rajdhani', sans-serif", fontWeight: 600,
                    borderColor: 'rgba(0,229,255,0.3)',
                    color: activePreset === btn.id ? '#051130' : '#00E5FF',
                    background: activePreset === btn.id ? '#00E5FF' : 'transparent',
                    '&:hover': {
                       background: activePreset === btn.id ? '#00B8D4' : 'rgba(0,229,255,0.1)',
                       borderColor: '#00E5FF',
                    }
                  }}
                >
                  {btn.label}
                </Button>
              ))}
            </Box>

            <TextField
              type="datetime-local"
              value={expiration}
              onChange={(e) => { setExpiration(e.target.value); setActivePreset('custom'); setLink(''); }}
              fullWidth
              variant="outlined"
              sx={{
                mb: 4,
                '& .MuiOutlinedInput-root': {
                   color: '#fff', fontFamily: "'Inter', sans-serif",
                   '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                   '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.5)' },
                   '&.Mui-focused fieldset': { borderColor: '#00E5FF' },
                },
                '& input::-webkit-calendar-picker-indicator': { filter: 'invert(1) sepia(1) saturate(5) hue-rotate(175deg)' }
              }}
            />

            {/* Generador de Link */}
            <Typography variant="overline" sx={{ color: '#00E5FF', mb: 1, display: 'block', fontWeight: 600 }}>2. ENLACE DE ACCESO</Typography>
            
            <Button
              fullWidth
              variant={link ? "outlined" : "contained"}
              onClick={handleShare}
              disabled={generating}
              sx={{
                 mb: 3, pt: 1.5, pb: 1.5,
                 fontFamily: "'Rajdhani', sans-serif", fontSize: '1.2rem', fontWeight: 700, letterSpacing: '2px',
                 color: link ? '#00E5FF' : '#051130',
                 background: link ? 'rgba(0,229,255,0.05)' : '#00E5FF',
                 borderColor: '#00E5FF',
                 boxShadow: link ? 'none' : '0 4px 15px rgba(0,229,255,0.4)',
                 '&:hover': {
                   background: link ? 'rgba(0,229,255,0.1)' : '#00B8D4',
                   boxShadow: link ? 'none' : '0 6px 20px rgba(0,229,255,0.6)',
                 }
              }}
            >
              {generating ? 'ENCRIPTANDO RUTA...' : (link ? 'RE-GENERAR ENLACE' : 'CREAR ENLACE DE RASTREO')}
            </Button>

            {/* Zona de Resultado */}
            {link && (
              <Box sx={{ 
                p: 2, background: 'rgba(0, 0, 0, 0.4)', borderRadius: '8px', 
                border: '1px dashed rgba(0,229,255,0.5)', display: 'flex', alignItems: 'center', gap: 2,
                animation: 'pulseBounds 2s infinite'
              }}>
                <LinkIcon sx={{ color: '#00E5FF', opacity: 0.7 }} />
                <Typography sx={{ flex: 1, fontFamily: 'monospace', fontSize: '0.85rem', color: '#fff', wordBreak: 'break-all' }}>
                  {link}
                </Typography>
                <Tooltip title={copied ? "Copiado!" : "Copiar Enlace"} placement="top">
                  <IconButton onClick={handleCopy} sx={{ color: copied ? '#00C853' : '#00E5FF', background: 'rgba(0,229,255,0.1)' }}>
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
            
            {copied && (
               <Typography variant="caption" sx={{ color: '#00C853', display: 'block', textAlign: 'center', mt: 1, fontWeight: 'bold' }}>
                  ¡Código de rastreo copiado en el Portapapeles!
               </Typography>
            )}

          </Box>
          
          {/* ACCIONES FOOTER */}
          <Box sx={{ p: 2, background: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-start' }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(-1)}
              sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff', background: 'rgba(255,255,255,0.1)' } }}
            >
              VOLVER AL RADAR
            </Button>
          </Box>

        </Paper>
      </Container>
      <style>{`
        @keyframes pulseBounds {
          0% { border-color: rgba(0,229,255,0.3); }
          50% { border-color: rgba(0,229,255,0.8); }
          100% { border-color: rgba(0,229,255,0.3); }
        }
      `}</style>
    </PageLayout>
  );
};

export default SharePage;
