import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import SlowNotice from './components/SlowNotice.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';
import './reloadOnUpdate.js';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
      <SlowNotice />
    </ErrorBoundary>
  </StrictMode>,
);
