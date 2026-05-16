import React from 'react';
import ReactDOM from 'react-dom/client';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { AppThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { ConfirmProvider } from './components/ui';
import reportWebVitals from './reportWebVitals';
//import { registerServiceWorker } from './pwa';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AppThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <ConfirmProvider>
            <App />
            <ToastContainer position="top-right" autoClose={4000} newestOnTop pauseOnHover theme="colored" />
          </ConfirmProvider>
        </NotificationProvider>
      </AuthProvider>
    </AppThemeProvider>
  </React.StrictMode>
);

reportWebVitals();
//registerServiceWorker();
