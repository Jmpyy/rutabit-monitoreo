import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector, connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Snackbar, Box, Typography } from '@mui/material';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { devicesActions, sessionActions } from '../store';
import { useCatchCallback, useEffectAsync } from '../../reactHelper';
import { snackBarDurationLongMs } from '../../common/util/duration';
import alarm from '../../assets/media/alarm.mp3';
import { eventsActions } from '../store/events';
import useFeatures from '../../common/util/useFeatures';
import { useAttributePreference } from '../../common/util/preferences';
import { handleNativeNotificationListeners, nativePostMessage } from '../../common/ui/NativeInterface';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import { formatNotificationTitle } from '../../common/util/formatter';
import { useTranslation } from '../../common/ui/LocalizationProvider';

const logoutCode = 4000;

const SocketController = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const t = useTranslation();

  const authenticated = useSelector((state) => Boolean(state.session.user));
  const devices = useSelector((state) => state.devices.items);
  const includeLogs = useSelector((state) => state.session.includeLogs);

  const socketRef = useRef();
  const reconnectTimeoutRef = useRef();

  const clearReconnectTimeout = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  };

  const [notifications, setNotifications] = useState([]);

  const soundEvents = useAttributePreference('soundEvents', '');
  const soundAlarms = useAttributePreference('soundAlarms', 'sos');

  const features = useFeatures();

  const handleEvents = useCallback((events) => {
    if (!features.disableEvents) {
      dispatch(eventsActions.add(events));
    }
    if (events.some((e) => soundEvents.includes(e.type)
      || (e.type === 'alarm' && soundAlarms.includes(e.attributes.alarm)))) {
      new Audio(alarm).play();
    }

    // Notificación nativa del SO cuando el tab está en background
    events.forEach((event) => {
      const message = event.attributes.message || formatNotificationTitle(t, event);
      const deviceName = devices[event.deviceId]?.name || '';

      if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
        const notif = new Notification(
          deviceName ? `🚗 ${deviceName}` : '🔔 RutaBit',
          {
            body: message,
            icon: '/assets/img/brand/rutabit-logo.png',
            badge: '/assets/img/brand/rutabit-logo.png',
            tag: `rutabit-event-${event.id || Date.now()}`,
            renotify: true,
            requireInteraction: event.type === 'alarm', // alarmas requieren interacción
          },
        );
        // Al hacer click: enfocar la ventana
        notif.onclick = () => {
          window.focus();
          notif.close();
        };
      }
    });

    setNotifications((prev) => [
      ...prev,
      ...events.map((event, index) => ({
        id: event.id || `temp-${Date.now()}-${index}`,
        message: event.attributes.message || formatNotificationTitle(t, event),
        show: true,
      })),
    ]);
  }, [features, dispatch, soundEvents, soundAlarms, t, devices]);

  const connectSocket = () => {
    clearReconnectTimeout();
    if (socketRef.current && socketRef.current.readyState !== WebSocket.CLOSED) {
      socketRef.current.close();
    }
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}/api/socket`);
    socketRef.current = socket;

    socket.onopen = () => {
      dispatch(sessionActions.updateSocket(true));
    };

    socket.onclose = async (event) => {
      dispatch(sessionActions.updateSocket(false));
      if (event.code !== logoutCode) {
        try {
          const devicesResponse = await fetch('/api/devices');
          if (devicesResponse.ok) {
            dispatch(devicesActions.update(await devicesResponse.json()));
          }
          const positionsResponse = await fetch('/api/positions');
          if (positionsResponse.ok) {
            dispatch(sessionActions.updatePositions(await positionsResponse.json()));
          }
          if (devicesResponse.status === 401 || positionsResponse.status === 401) {
            navigate('/login');
          }
        } catch {
          // ignore errors
        }
        clearReconnectTimeout();
        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectTimeoutRef.current = null;
          connectSocket();
        }, 5000);
      }
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.devices) {
        dispatch(devicesActions.update(data.devices));
      }
      if (data.positions) {
        dispatch(sessionActions.updatePositions(data.positions));
      }
      if (data.events) {
        handleEvents(data.events);
      }
      if (data.logs) {
        dispatch(sessionActions.updateLogs(data.logs));
      }
    };
  };

  useEffect(() => {
    socketRef.current?.send(JSON.stringify({ logs: includeLogs }));
  }, [includeLogs]);

  useEffectAsync(async () => {
    if (authenticated) {
      // Solicitar permiso de notificaciones push al autenticarse
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
      const response = await fetchOrThrow('/api/devices');
      dispatch(devicesActions.refresh(await response.json()));
      nativePostMessage('authenticated');
      connectSocket();
      return () => {
        clearReconnectTimeout();
        socketRef.current?.close(logoutCode);
      };
    }
    return null;
  }, [authenticated]);

  const handleNativeNotification = useCatchCallback(
    async (message) => {
      const eventId = message.data.eventId;
      if (eventId) {
        const response = await fetch(`/api/events/${eventId}`);
        if (response.ok) {
          const event = await response.json();
          const eventWithMessage = {
            ...event,
            attributes: { ...event.attributes, message: message.notification.body },
          };
          handleEvents([eventWithMessage]);
        }
      }
    },
    [handleEvents],
  );

  useEffect(() => {
    handleNativeNotificationListeners.add(handleNativeNotification);
    return () => handleNativeNotificationListeners.delete(handleNativeNotification);
  }, [handleNativeNotification]);

  useEffect(() => {
    if (!authenticated) return;
    const reconnectIfNeeded = () => {
      const socket = socketRef.current;
      if (!socket || socket.readyState === WebSocket.CLOSED) {
        connectSocket();
      } else if (socket.readyState === WebSocket.OPEN) {
        try {
          socket.send('{}');
        } catch {
          // test connection
        }
      }
    };
    const onVisibility = () => {
      if (!document.hidden) {
        reconnectIfNeeded();
      }
    };
    window.addEventListener('online', reconnectIfNeeded);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('online', reconnectIfNeeded);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authenticated]);

  return (
    <>
      {notifications.map((notification) => (
        <Snackbar
          key={notification.id}
          open={notification.show}
          autoHideDuration={snackBarDurationLongMs}
          onClose={() => setNotifications(notifications.filter((e) => e.id !== notification.id))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        >
          <Box sx={{
            background: 'rgba(5, 17, 48, 0.95)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            borderRadius: '12px',
            padding: '12px 20px',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxShadow: '0 8px 32px rgba(0, 229, 255, 0.15)',
            backdropFilter: 'blur(10px)',
          }}>
            <Box sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '36px', height: '36px', borderRadius: '8px',
              background: 'rgba(0, 229, 255, 0.12)', border: '1px solid rgba(0, 229, 255, 0.25)',
              flexShrink: 0
            }}>
              <NotificationsActiveIcon sx={{ color: '#00E5FF', fontSize: '1.2rem' }} />
            </Box>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Typography sx={{ fontFamily: '"Rajdhani", sans-serif', fontWeight: 700, fontSize: '1rem', letterSpacing: '0.5px' }}>
                {notification.message}
              </Typography>
              <Typography sx={{ fontFamily: '"Inter", sans-serif', fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>
                Notificación del sistema
              </Typography>
            </div>
          </Box>
        </Snackbar>
      ))}
    </>
  );
};

export default connect()(SocketController);
