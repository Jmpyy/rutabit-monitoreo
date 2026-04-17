// ==========================================
// 1. IMPORTACIONES
// ==========================================
import { useCallback } from 'react';
import { Divider, List, Typography } from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import BuildIcon from '@mui/icons-material/Build';
import PeopleIcon from '@mui/icons-material/People';
import SendIcon from '@mui/icons-material/Send';
import HelpIcon from '@mui/icons-material/Help';
import PaymentIcon from '@mui/icons-material/Payment';
import CampaignIcon from '@mui/icons-material/Campaign';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import BadgeIcon from '@mui/icons-material/Badge';
import FolderIcon from '@mui/icons-material/Folder';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import StorageIcon from '@mui/icons-material/Storage';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from '../../../../common/ui/LocalizationProvider';
import {
  useAdministrator, useManager, useRestriction,
} from '../../../../common/util/permissions';
import useFeatures from '../../../../common/util/useFeatures';
import MenuItem from '../../../../common/ui/MenuItem';

// ==========================================
// 2. COMPONENTES AUXILIARES
// ==========================================
// ── Etiqueta estandarizada para títulos de subsección en el menú ──
const SectionLabel = ({ label, color = 'rgba(0,229,255,0.5)' }) => (
  <Typography
    style={{
      fontSize: '0.62rem',
      fontFamily: '"Rajdhani", sans-serif',
      fontWeight: 700,
      color,
      letterSpacing: '2px',
      textTransform: 'uppercase',
      padding: '16px 20px 6px',
    }}
  >
    {label}
  </Typography>
);

// ==========================================
// 3. COMPONENTE PRINCIPAL (SettingsMenu)
// ==========================================
const SettingsMenu = () => {
  // --- A. Datos de Estado y Sesión ---
  const t = useTranslation();
  const location = useLocation();

  const readonly = useRestriction('readonly');
  const admin = useAdministrator();
  const manager = useManager();
  const user = useSelector((state) => state.session.user);
  const userId = user?.id;
  
  const plan = (user?.attributes?.plan || 'flotas').toLowerCase();

  // Enlaces especiales del servidor/dueño
  const supportLink = useSelector((state) => state.session.server.attributes.support);
  const billingLink = user?.attributes?.billingLink;
  const sidebarAccess = user?.attributes?.sidebarAccess || []; // Resguardo predeterminado
  const features = useFeatures();

  // Dueño de flota = manager pero no administrador general
  const isDueno = manager && !admin;

  // --- B. Helpers Transversales ---
  // Función helper memorizada para verificar si un módulo está explícitamente habilitado
  // (Si el usuario no tiene sidebarAccess definido —ej. Admin maestro— se le asume todo permitido)
  const hasAccess = useCallback((key) => {
    return !user?.attributes?.sidebarAccess || sidebarAccess.includes(key);
  }, [user?.attributes?.sidebarAccess, sidebarAccess]);

  // --- C. Renderizado Visual ---
  return (
    <>
      {/* ── MIS AJUSTES — dueños y admins ─────────────────────────── */}
      {(manager || admin) && (
        <>
          <SectionLabel label="Mis Ajustes" />
          <List dense disablePadding>
            <MenuItem
              title="Mi Cuenta"
              link={`/settings/user/${userId}`}
              icon={<PersonIcon />}
              selected={location.pathname === `/settings/user/${userId}`}
            />
            <MenuItem
              title="Preferencias"
              link="/settings/preferences"
              icon={<TuneIcon />}
              selected={location.pathname === '/settings/preferences'}
            />
          </List>
        </>
      )}

      {/* ── OTROS — todos los rangos ─────────────────────────── */}
      <List dense disablePadding>
        {billingLink && (
          <MenuItem
            title="Facturación"
            link={billingLink}
            icon={<PaymentIcon />}
          />
        )}
        {supportLink && (
          <MenuItem
            title="Soporte Técnico"
            link={supportLink}
            icon={<HelpIcon />}
          />
        )}
      </List>

      {/* ── FLOTA & OPERACIONES — Dueños y superiores y Subusuarios c/ Permiso ──────────────── */}
      {!readonly && (
        <>
          <Divider sx={{ borderColor: 'rgba(0,229,255,0.08)', my: 0.5 }} />
          <SectionLabel label="Flota & Operaciones" color="rgba(0,229,255,0.6)" />
          <List dense disablePadding>
            {/* Sub-usuarios: dueños crean cuentas para su equipo, o un sub-usuario con permiso explícito. Solo si no es personal */}
            {plan !== 'personal' && (isDueno || admin || hasAccess('subusers')) && (
              <MenuItem
                title="Sub-Usuarios"
                link="/settings/subusers"
                icon={<GroupAddIcon />}
                selected={location.pathname.startsWith('/settings/subuser')}
              />
            )}
            {/* Alertas y Notificaciones: general, pero atado a permiso explícito */}
            {hasAccess('alerts') && (
              <MenuItem
                title="Alertas y Notificaciones"
                link="/settings/notifications"
                icon={<NotificationsIcon />}
                selected={location.pathname.startsWith('/settings/notification')}
              />
            )}
            {/* Vehículos (Gestión Comercial Flota). Oculto para personal para simplificar (tienen el mapa principal) */}
            {plan !== 'personal' && hasAccess('devices') && (
              <MenuItem
                title="Vehículos"
                link="/settings/vehicles"
                icon={<DirectionsCarIcon />}
                selected={location.pathname.startsWith('/settings/vehicle')}
              />
            )}
            {/* Conductores (Solo para Flotas) */}
            {plan === 'flotas' && !features.disableDrivers && hasAccess('drivers') && (
              <MenuItem
                title="Conductores"
                link="/settings/drivers"
                icon={<BadgeIcon />}
                selected={location.pathname.startsWith('/settings/driver')}
              />
            )}
            {/* Mantenimiento (Solo para Flotas) */}
            {plan === 'flotas' && !features.disableMaintenance && hasAccess('maintenances') && (
              <MenuItem
                title="Mantenimiento"
                link="/settings/maintenances"
                icon={<BuildIcon />}
                selected={location.pathname.startsWith('/settings/maintenance')}
              />
            )}
          </List>
        </>
      )}

      {/* ── ADMINISTRACIÓN DE SISTEMA — Solo admin (RutaBit) ────────── */}
      {admin && (
        <>
          <Divider sx={{ borderColor: 'rgba(0,229,255,0.08)', my: 0.5 }} />
          <SectionLabel label="Administración del Sistema" color="rgba(255,107,53,0.75)" />
          <List dense disablePadding>
            <MenuItem
              title="Dispositivos GPS (Técnico)"
              link="/settings/devices"
              icon={<SettingsIcon />} // Usando SettingsIcon para distinguirlo
              selected={location.pathname.startsWith('/settings/device')}
            />
            {!features.disableGroups && (
              <MenuItem
                title="Grupos de Empresas"
                link="/settings/groups"
                icon={<FolderIcon />}
                selected={location.pathname.startsWith('/settings/group')}
              />
            )}
            <MenuItem
              title="Gestión de Usuarios"
              link="/settings/users"
              icon={<PeopleIcon />}
              selected={
                location.pathname.startsWith('/settings/user')
                && location.pathname !== `/settings/user/${userId}`
              }
            />
            <MenuItem
              title="Anuncio Global"
              link="/settings/announcement"
              icon={<CampaignIcon />}
              selected={location.pathname === '/settings/announcement'}
            />
            <MenuItem
              title="Configuración del Servidor"
              link="/settings/server"
              icon={<SettingsIcon />}
              selected={location.pathname === '/settings/server'}
            />
            {!features.disableSavedCommands && (
              <MenuItem
                title="Comandos Guardados"
                link="/settings/commands"
                icon={<SendIcon />}
                selected={location.pathname.startsWith('/settings/command')}
              />
            )}
          </List>
        </>
      )}
    </>
  );
};

export default SettingsMenu;
