import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteProvider } from './context/SiteContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CorrugatedBoxesPage } from './pages/CorrugatedBoxesPage';
import { MonoCartonsPage } from './pages/MonoCartonsPage';
import { IndustriesPage } from './pages/IndustriesPage';
import { CustomPackagingPage } from './pages/CustomPackagingPage';
import { AboutPage } from './pages/AboutPage';
import { RequestQuotePage } from './pages/RequestQuotePage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPolicyPage, TermsConditionsPage } from './pages/LegalPages';
import { ThankYouPage } from './pages/ThankYouPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function PublicShell({ children }: { children: React.ReactNode }) {
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteProvider>
        <BrowserRouter>
          <Routes>
            {/* Dedicated Secure Admin Workspace */}
            <Route path="/admin" element={<AdminDashboardPage />} />

            {/* Public B2B Storefront & Lead-Generation Routes */}
            <Route
              path="/"
              element={
                <PublicShell>
                  <HomePage />
                </PublicShell>
              }
            />
            <Route
              path="/corrugated-boxes"
              element={
                <PublicShell>
                  <CorrugatedBoxesPage />
                </PublicShell>
              }
            />
            <Route
              path="/mono-cartons"
              element={
                <PublicShell>
                  <MonoCartonsPage />
                </PublicShell>
              }
            />
            <Route
              path="/industries"
              element={
                <PublicShell>
                  <IndustriesPage />
                </PublicShell>
              }
            />
            <Route
              path="/custom-packaging"
              element={
                <PublicShell>
                  <CustomPackagingPage />
                </PublicShell>
              }
            />
            <Route
              path="/about"
              element={
                <PublicShell>
                  <AboutPage />
                </PublicShell>
              }
            />
            <Route
              path="/request-quote"
              element={
                <PublicShell>
                  <RequestQuotePage />
                </PublicShell>
              }
            />
            <Route
              path="/contact"
              element={
                <PublicShell>
                  <ContactPage />
                </PublicShell>
              }
            />
            <Route
              path="/faq"
              element={
                <PublicShell>
                  <FaqPage />
                </PublicShell>
              }
            />
            <Route
              path="/privacy-policy"
              element={
                <PublicShell>
                  <PrivacyPolicyPage />
                </PublicShell>
              }
            />
            <Route
              path="/terms-and-conditions"
              element={
                <PublicShell>
                  <TermsConditionsPage />
                </PublicShell>
              }
            />
            <Route
              path="/thank-you"
              element={
                <PublicShell>
                  <ThankYouPage />
                </PublicShell>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SiteProvider>
    </ErrorBoundary>
  );
}
