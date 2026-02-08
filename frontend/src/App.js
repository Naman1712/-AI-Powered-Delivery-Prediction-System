import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Header from './components/Common/Header';
import Sidebar from './components/Common/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import TrackingPage from './components/Tracking/TrackingPage';
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard';
import CreateShipment from './components/Shipments/CreateShipment';
import ShipmentList from './components/Shipments/ShipmentList';
import { AppContextProvider } from './context/AppContext';

import './styles/global.css';

const theme = createTheme({
  palette: {
    primary: {
      main: '#2E86C1',
      light: '#5DADE2',
      dark: '#1B4F72',
    },
    secondary: {
      main: '#E67E22',
      light: '#F39C12',
      dark: '#A04000',
    },
    success: {
      main: '#27AE60',
    },
    background: {
      default: '#F8F9FA',
    },
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Arial', sans-serif",
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppContextProvider>
        <Router>
          <div className="app">
            <Header />
            <div className="app-body">
              <Sidebar />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/tracking/:trackingNumber?" element={<TrackingPage />} />
                  <Route path="/analytics" element={<AnalyticsDashboard />} />
                  <Route path="/shipments" element={<ShipmentList />} />
                  <Route path="/shipments/create" element={<CreateShipment />} />
                </Routes>
              </main>
            </div>
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </div>
        </Router>
      </AppContextProvider>
    </ThemeProvider>
  );
}

export default App;