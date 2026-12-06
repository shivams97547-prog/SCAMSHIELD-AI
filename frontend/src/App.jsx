import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ReportProvider } from './context/ReportContext';
import CyberBackground from './components/CyberBackground';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import MessageScannerPage from './pages/MessageScannerPage';
import UrlScannerPage from './pages/UrlScannerPage';
import EmailScannerPage from './pages/EmailScannerPage';
import FakeOfferPage from './pages/FakeOfferPage';
import AnalysisReportPage from './pages/AnalysisReportPage';
import SafetyCenterPage from './pages/SafetyCenterPage';

export default function App() {
  return (
    <ReportProvider>
      <CyberBackground />
      <div className="relative z-10">
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/scan/message" element={<MessageScannerPage />} />
            <Route path="/scan/url" element={<UrlScannerPage />} />
            <Route path="/scan/email" element={<EmailScannerPage />} />
            <Route path="/scan/offer" element={<FakeOfferPage />} />
            <Route path="/report" element={<AnalysisReportPage />} />
            <Route path="/safety-center" element={<SafetyCenterPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </div>
    </ReportProvider>
  );
}
