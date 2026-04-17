/**
 * useDriverExpiryAlerts
 * Al montar (cuando el usuario se autentica), busca todos los choferes
 * y notifica si alguno tiene documentos vencidos o próximos a vencer.
 *
 * Retorna { alerts, dismiss } donde:
 *  - alerts: array de { driverName, fields: [{ label, daysLeft }] }
 *  - dismiss: función para cerrar la alerta
 */
import { useState, useEffect } from 'react';
import fetchOrThrow from '../util/fetchOrThrow';

const EXPIRY_FIELDS = [
  { key: 'licenseExpiry', label: 'Licencia de conducir' },
  { key: 'medicalExpiry', label: 'Psicofísico' },
  { key: 'vtvExpiry', label: 'VTV' },
];

const getDaysUntil = (dateStr) => {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
};

const useDriverExpiryAlerts = (authenticated) => {
  const [alerts, setAlerts] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!authenticated) return;

    const check = async () => {
      try {
        const res = await fetch('/api/drivers');
        if (!res.ok) return;
        const drivers = await res.json();

        const found = [];

        drivers.forEach((driver) => {
          const attrs = driver.attributes || {};
          const alertDays = Number(attrs.alertDaysBefore || 30);
          const expiredFields = [];

          EXPIRY_FIELDS.forEach(({ key, label }) => {
            const days = getDaysUntil(attrs[key]);
            if (days !== null && days <= alertDays) {
              expiredFields.push({
                label,
                daysLeft: days,
                expired: days < 0,
              });
            }
          });

          if (expiredFields.length > 0) {
            found.push({ driverName: driver.name, fields: expiredFields });
          }
        });

        if (found.length > 0) {
          setAlerts(found);
          setOpen(true);
        }
      } catch {
        // silencioso
      }
    };

    // Pequeño delay para no bloquear la carga inicial
    const t = setTimeout(check, 4000);
    return () => clearTimeout(t);
  }, [authenticated]);

  const dismiss = () => setOpen(false);

  return { alerts, open, dismiss };
};

export default useDriverExpiryAlerts;
