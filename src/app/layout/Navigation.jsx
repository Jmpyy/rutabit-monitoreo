import React, { Suspense } from 'react';
import {
  Route, Routes,
  useSearchParams,
} from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useEffectAsync } from '../../reactHelper';
import { devicesActions } from '../store';
import App from './App';
import Loader from '../../common/ui/Loader';
import { generateLoginToken } from '../../common/ui/NativeInterface';
import { useLocalization } from '../../common/ui/LocalizationProvider';
import fetchOrThrow from '../../common/util/fetchOrThrow';

// Lazy loading components
const MainPage = React.lazy(() => import('../../modules/tracking/MainPage'));
const CombinedReportPage = React.lazy(() => import('../../modules/analytics/reports/CombinedReportPage'));
const PositionsReportPage = React.lazy(() => import('../../modules/analytics/reports/PositionsReportPage'));
const ServerPage = React.lazy(() => import('../../modules/settings/core/ServerPage'));
const UsersPage = React.lazy(() => import('../../modules/settings/core/UsersPage'));
const DevicePage = React.lazy(() => import('../../modules/settings/core/DevicePage'));
const UserPage = React.lazy(() => import('../../modules/settings/core/UserPage'));
const NotificationsPage = React.lazy(() => import('../../modules/settings/core/NotificationsPage'));
const NotificationPage = React.lazy(() => import('../../modules/settings/core/NotificationPage'));
const GroupsPage = React.lazy(() => import('../../modules/settings/core/GroupsPage'));
const GroupDashboardPage = React.lazy(() => import('../../modules/settings/core/GroupDashboardPage'));
const GroupPage = React.lazy(() => import('../../modules/settings/core/GroupPage'));
const PositionPage = React.lazy(() => import('../../modules/telemetry/PositionPage'));
const NetworkPage = React.lazy(() => import('../../modules/telemetry/NetworkPage'));
const EventReportPage = React.lazy(() => import('../../modules/analytics/reports/EventReportPage'));
const ReplayPage = React.lazy(() => import('../../modules/telemetry/ReplayPage'));
const TripReportPage = React.lazy(() => import('../../modules/analytics/reports/TripReportPage'));
const StopReportPage = React.lazy(() => import('../../modules/analytics/reports/StopReportPage'));
const SummaryReportPage = React.lazy(() => import('../../modules/analytics/reports/SummaryReportPage'));
const ChartReportPage = React.lazy(() => import('../../modules/analytics/reports/ChartReportPage'));
const DriversPage = React.lazy(() => import('../../modules/settings/core/DriversPage'));
const DriverPage = React.lazy(() => import('../../modules/settings/core/DriverPage'));
const CalendarsPage = React.lazy(() => import('../../modules/settings/core/CalendarsPage'));
const CalendarPage = React.lazy(() => import('../../modules/settings/core/CalendarPage'));
const ComputedAttributesPage = React.lazy(() => import('../../modules/settings/core/ComputedAttributesPage'));
const ComputedAttributePage = React.lazy(() => import('../../modules/settings/core/ComputedAttributePage'));
const MaintenancesPage = React.lazy(() => import('../../modules/settings/core/MaintenancesPage'));
const MaintenancePage = React.lazy(() => import('../../modules/settings/core/MaintenancePage'));
const CommandsPage = React.lazy(() => import('../../modules/settings/core/CommandsPage'));
const CommandPage = React.lazy(() => import('../../modules/settings/core/CommandPage'));
const StatisticsPage = React.lazy(() => import('../../modules/analytics/reports/StatisticsPage'));
const LoginPage = React.lazy(() => import('../../modules/login/LoginPage'));
const RegisterPage = React.lazy(() => import('../../modules/login/RegisterPage'));
const ResetPasswordPage = React.lazy(() => import('../../modules/login/ResetPasswordPage'));
const GeofencesPage = React.lazy(() => import('../../modules/geofencing/GeofencesPage'));
const GeofencePage = React.lazy(() => import('../../modules/settings/core/GeofencePage'));
const EventPage = React.lazy(() => import('../../modules/telemetry/EventPage'));
const PreferencesPage = React.lazy(() => import('../../modules/settings/core/PreferencesPage'));
const AccumulatorsPage = React.lazy(() => import('../../modules/settings/core/AccumulatorsPage'));
const CommandDevicePage = React.lazy(() => import('../../modules/settings/core/CommandDevicePage'));
const CommandGroupPage = React.lazy(() => import('../../modules/settings/core/CommandGroupPage'));
const ChangeServerPage = React.lazy(() => import('../../modules/login/ChangeServerPage'));
const DevicesPage = React.lazy(() => import('../../modules/settings/core/DevicesPage'));
const VehiclesPage = React.lazy(() => import('../../modules/settings/core/VehiclesPage'));
const VehiclePage = React.lazy(() => import('../../modules/settings/core/VehiclePage'));
const ScheduledPage = React.lazy(() => import('../../modules/analytics/reports/ScheduledPage'));
const DeviceConnectionsPage = React.lazy(() => import('../../modules/settings/core/DeviceConnectionsPage'));
const GroupConnectionsPage = React.lazy(() => import('../../modules/settings/core/GroupConnectionsPage'));
const UserConnectionsPage = React.lazy(() => import('../../modules/settings/core/UserConnectionsPage'));
const LogsPage = React.lazy(() => import('../../modules/analytics/reports/LogsPage'));
const SharePage = React.lazy(() => import('../../modules/settings/core/SharePage'));
const AnnouncementPage = React.lazy(() => import('../../modules/settings/core/AnnouncementPage'));
const EmulatorPage = React.lazy(() => import('../../modules/telemetry/EmulatorPage'));
const AuditPage = React.lazy(() => import('../../modules/analytics/reports/AuditPage'));
const SubUsersPage = React.lazy(() => import('../../modules/settings/core/SubUsersPage'));

const Navigation = () => {
  const dispatch = useDispatch();
  const { setLocalLanguage } = useLocalization();

  const [searchParams, setSearchParams] = useSearchParams();

  const hasQueryParams = ['locale', 'token', 'uniqueId', 'openid'].some(key => searchParams.has(key));

  useEffectAsync(async () => {
    if (!hasQueryParams) {
      return;
    }

    const newParams = new URLSearchParams(searchParams);

    if (searchParams.has('locale')) {
      setLocalLanguage(searchParams.get('locale'));
      newParams.delete('locale');
    }

    if (searchParams.has('token')) {
      const token = searchParams.get('token');
      await fetch(`/api/session?token=${encodeURIComponent(token)}`);
      newParams.delete('token');
    }

    if (searchParams.has('uniqueId')) {
      const response = await fetchOrThrow(`/api/devices?uniqueId=${searchParams.get('uniqueId')}`);
      const items = await response.json();
      if (items.length > 0) {
        dispatch(devicesActions.selectId(items[0].id));
      }
      newParams.delete('uniqueId');
    }

    if (searchParams.has('openid')) {
      if (searchParams.get('openid') === 'success') {
        generateLoginToken();
      }
      newParams.delete('openid');
    }

    setSearchParams(newParams, { replace: true });
  }, [hasQueryParams, searchParams, setSearchParams]);

  if (hasQueryParams) {
    return (<Loader />);
  }
  return (
    <Routes>
      <Route path="/login" element={<Suspense fallback={<Loader />}><LoginPage /></Suspense>} />
      <Route path="/register" element={<Suspense fallback={<Loader />}><RegisterPage /></Suspense>} />
      <Route path="/reset-password" element={<Suspense fallback={<Loader />}><ResetPasswordPage /></Suspense>} />
      <Route path="/change-server" element={<Suspense fallback={<Loader />}><ChangeServerPage /></Suspense>} />
      <Route path="/" element={<App />}>
        <Route index element={<Suspense fallback={<Loader />}><MainPage /></Suspense>} />

        <Route path="position/:id" element={<Suspense fallback={<Loader />}><PositionPage /></Suspense>} />
        <Route path="network/:positionId" element={<Suspense fallback={<Loader />}><NetworkPage /></Suspense>} />
        <Route path="event/:id" element={<Suspense fallback={<Loader />}><EventPage /></Suspense>} />
        <Route path="replay" element={<Suspense fallback={<Loader />}><ReplayPage /></Suspense>} />
        <Route path="geofences" element={<Suspense fallback={<Loader />}><GeofencesPage /></Suspense>} />
        <Route path="emulator" element={<Suspense fallback={<Loader />}><EmulatorPage /></Suspense>} />

        <Route path="settings">
          <Route path="accumulators/:deviceId" element={<Suspense fallback={<Loader />}><AccumulatorsPage /></Suspense>} />
          <Route path="announcement" element={<Suspense fallback={<Loader />}><AnnouncementPage /></Suspense>} />
          <Route path="calendars" element={<Suspense fallback={<Loader />}><CalendarsPage /></Suspense>} />
          <Route path="calendar/:id" element={<Suspense fallback={<Loader />}><CalendarPage /></Suspense>} />
          <Route path="calendar" element={<Suspense fallback={<Loader />}><CalendarPage /></Suspense>} />
          <Route path="commands" element={<Suspense fallback={<Loader />}><CommandsPage /></Suspense>} />
          <Route path="command/:id" element={<Suspense fallback={<Loader />}><CommandPage /></Suspense>} />
          <Route path="command" element={<Suspense fallback={<Loader />}><CommandPage /></Suspense>} />
          <Route path="attributes" element={<Suspense fallback={<Loader />}><ComputedAttributesPage /></Suspense>} />
          <Route path="attribute/:id" element={<Suspense fallback={<Loader />}><ComputedAttributePage /></Suspense>} />
          <Route path="attribute" element={<Suspense fallback={<Loader />}><ComputedAttributePage /></Suspense>} />
          <Route path="devices" element={<Suspense fallback={<Loader />}><DevicesPage /></Suspense>} />
          <Route path="vehicles" element={<Suspense fallback={<Loader />}><VehiclesPage /></Suspense>} />
          <Route path="vehicle/:id" element={<Suspense fallback={<Loader />}><VehiclePage /></Suspense>} />
          <Route path="vehicle" element={<Suspense fallback={<Loader />}><VehiclePage /></Suspense>} />
          <Route path="subusers" element={<Suspense fallback={<Loader />}><SubUsersPage /></Suspense>} />
          <Route path="device/:id/connections" element={<Suspense fallback={<Loader />}><DeviceConnectionsPage /></Suspense>} />
          <Route path="device/:id/command" element={<Suspense fallback={<Loader />}><CommandDevicePage /></Suspense>} />
          <Route path="device/:id/share" element={<Suspense fallback={<Loader />}><SharePage /></Suspense>} />
          <Route path="device/:id" element={<Suspense fallback={<Loader />}><DevicePage /></Suspense>} />
          <Route path="device" element={<Suspense fallback={<Loader />}><DevicePage /></Suspense>} />
          <Route path="drivers" element={<Suspense fallback={<Loader />}><DriversPage /></Suspense>} />
          <Route path="driver/:id" element={<Suspense fallback={<Loader />}><DriverPage /></Suspense>} />
          <Route path="driver" element={<Suspense fallback={<Loader />}><DriverPage /></Suspense>} />
          <Route path="geofence/:id" element={<Suspense fallback={<Loader />}><GeofencePage /></Suspense>} />
          <Route path="geofence" element={<Suspense fallback={<Loader />}><GeofencePage /></Suspense>} />
          <Route path="groups" element={<Suspense fallback={<Loader />}><GroupsPage /></Suspense>} />
          <Route path="group/:id/connections" element={<Suspense fallback={<Loader />}><GroupConnectionsPage /></Suspense>} />
          <Route path="group/:id/command" element={<Suspense fallback={<Loader />}><CommandGroupPage /></Suspense>} />
          <Route path="group/:id/dashboard" element={<Suspense fallback={<Loader />}><GroupDashboardPage /></Suspense>} />
          <Route path="group/:id" element={<Suspense fallback={<Loader />}><GroupPage /></Suspense>} />
          <Route path="group" element={<Suspense fallback={<Loader />}><GroupPage /></Suspense>} />
          <Route path="maintenances" element={<Suspense fallback={<Loader />}><MaintenancesPage /></Suspense>} />
          <Route path="maintenance/:id" element={<Suspense fallback={<Loader />}><MaintenancePage /></Suspense>} />
          <Route path="maintenance" element={<Suspense fallback={<Loader />}><MaintenancePage /></Suspense>} />
          <Route path="notifications" element={<Suspense fallback={<Loader />}><NotificationsPage /></Suspense>} />
          <Route path="notification/:id" element={<Suspense fallback={<Loader />}><NotificationPage /></Suspense>} />
          <Route path="notification" element={<Suspense fallback={<Loader />}><NotificationPage /></Suspense>} />
          <Route path="preferences" element={<Suspense fallback={<Loader />}><PreferencesPage /></Suspense>} />
          <Route path="server" element={<Suspense fallback={<Loader />}><ServerPage /></Suspense>} />
          <Route path="users" element={<Suspense fallback={<Loader />}><UsersPage /></Suspense>} />
          <Route path="user/:id/connections" element={<Suspense fallback={<Loader />}><UserConnectionsPage /></Suspense>} />
          <Route path="user/:id" element={<Suspense fallback={<Loader />}><UserPage /></Suspense>} />
          <Route path="user" element={<Suspense fallback={<Loader />}><UserPage /></Suspense>} />
        </Route>

        <Route path="reports">
          <Route path="combined" element={<Suspense fallback={<Loader />}><CombinedReportPage /></Suspense>} />
          <Route path="chart" element={<Suspense fallback={<Loader />}><ChartReportPage /></Suspense>} />
          <Route path="events" element={<Suspense fallback={<Loader />}><EventReportPage /></Suspense>} />
          <Route path="route" element={<Suspense fallback={<Loader />}><PositionsReportPage /></Suspense>} />
          <Route path="stops" element={<Suspense fallback={<Loader />}><StopReportPage /></Suspense>} />
          <Route path="summary" element={<Suspense fallback={<Loader />}><SummaryReportPage /></Suspense>} />
          <Route path="trips" element={<Suspense fallback={<Loader />}><TripReportPage /></Suspense>} />
          <Route path="scheduled" element={<Suspense fallback={<Loader />}><ScheduledPage /></Suspense>} />
          <Route path="statistics" element={<Suspense fallback={<Loader />}><StatisticsPage /></Suspense>} />
          <Route path="audit" element={<Suspense fallback={<Loader />}><AuditPage /></Suspense>} />
          <Route path="logs" element={<Suspense fallback={<Loader />}><LogsPage /></Suspense>} />
        </Route>
      </Route>
    </Routes>
  );
};

export default Navigation;
