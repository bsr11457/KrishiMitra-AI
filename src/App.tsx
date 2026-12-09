import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.tsx';
import { AppShell } from './layouts/AppShell.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { CropsPage } from './pages/CropsPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { DiseaseDetectionPage } from './pages/DiseaseDetectionPage.tsx';
import { MarketPricesPage } from './pages/MarketPricesPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { RecommendationsPage } from './pages/RecommendationsPage.tsx';
import { WeatherPage } from './pages/WeatherPage.tsx';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/crops" element={<CropsPage />} />
            <Route path="/disease" element={<DiseaseDetectionPage />} />
            <Route path="/weather" element={<WeatherPage />} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/market" element={<MarketPricesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </AppProvider>
    </BrowserRouter>
  );
}
