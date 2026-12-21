import React from 'react';
import { BaghitoProvider, useBaghito } from './lib/store';
import { LandingPage } from './components/LandingPage';
import { CustomerPanel } from './components/CustomerPanel';
import { GardenerPanel } from './components/GardenerPanel';
import { SupervisorPanel } from './components/SupervisorPanel';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { CheckoutModal } from './components/CheckoutModal';
import { ToastStack } from './components/ToastStack';
import { OfflineIndicator } from './components/PWAInstallBanner';

const BaghitoShell: React.FC = () => {
  const { activeView } = useBaghito();

  return (
    <>
      {activeView === 'landing' && <LandingPage />}
      {activeView === 'customer' && <CustomerPanel />}
      {activeView === 'gardener' && <GardenerPanel />}
      {activeView === 'supervisor' && <SupervisorPanel />}
      {activeView === 'admin' && <AdminPanel />}
      <AuthModal />
      <CheckoutModal />
      <ToastStack />
      <OfflineIndicator />
    </>
  );
};

export default function App() {
  return (
    <BaghitoProvider>
      <BaghitoShell />
    </BaghitoProvider>
  );
}
