import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { CssBaseline, StyledEngineProvider } from '@mui/material';
import store from './app/store';
import { LocalizationProvider } from './common/ui/LocalizationProvider';
import ErrorHandler from './common/ui/ErrorHandler';
import Navigation from './app/layout/Navigation';
import preloadImages from './modules/tracking/map/core/preloadImages';
import NativeInterface from './common/ui/NativeInterface';
import ServerProvider from './app/layout/ServerProvider';
import ErrorBoundary from './app/layout/ErrorBoundary';
import AppThemeProvider from './app/layout/AppThemeProvider';
import './assets/styles/RutaSyles.css'; // Importamos los estilos globales Cyberpunk
import 'bootstrap-icons/font/bootstrap-icons.css'; // Iconos locales (sin CDN externo)

preloadImages();

const root = createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <Provider store={store}>
      <LocalizationProvider>
        <StyledEngineProvider injectFirst>
          <AppThemeProvider>
            <CssBaseline />
            <ServerProvider>
              <BrowserRouter>
                <Navigation />
              </BrowserRouter>
              <ErrorHandler />
              <NativeInterface />
            </ServerProvider>
          </AppThemeProvider>
        </StyledEngineProvider>
      </LocalizationProvider>
    </Provider>
  </ErrorBoundary>,
);
