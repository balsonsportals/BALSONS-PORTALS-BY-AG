import React, { Suspense, lazy, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/layout/LoginPage';
import type { PortalCode } from './types/eos';

// All 8 Portals lazy code-split by route (UI-Blueprint §11)
const AdminPortal = lazy(() =>
  import('./portals/admin/AdminPortal').then((m) => ({ default: m.AdminPortal })),
);
const GatePortal = lazy(() =>
  import('./portals/gate/GatePortal').then((m) => ({ default: m.GatePortal })),
);
const HrPortal = lazy(() =>
  import('./portals/hr/HrPortal').then((m) => ({ default: m.HrPortal })),
);
const PayrollPortal = lazy(() =>
  import('./portals/payroll/PayrollPortal').then((m) => ({ default: m.PayrollPortal })),
);
const StorePortal = lazy(() =>
  import('./portals/store/StorePortal').then((m) => ({ default: m.StorePortal })),
);
const PurchasePortal = lazy(() =>
  import('./portals/purchase/PurchasePortal').then((m) => ({ default: m.PurchasePortal })),
);
const OperationsPortal = lazy(() =>
  import('./portals/operations/OperationsPortal').then((m) => ({ default: m.OperationsPortal })),
);
const SafetyPortal = lazy(() =>
  import('./portals/safety/SafetyPortal').then((m) => ({ default: m.SafetyPortal })),
);

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [activePortal, setActivePortal] = useState<PortalCode>('00');

  if (loading) {
    return (
      <div className="loading-screen">
        <img src="/assets/bs-favicon.png" alt="BALSONS" style={{ width: 44, height: 44 }} />
        <div className="spinner" />
        <span className="text-small">Initialising BALSONS EOS V2…</span>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const effectivePortal: PortalCode = user.portal === 'ALL' ? activePortal : user.portal;

  const portalSwitcher =
    user.portal === 'ALL' ? (
      <select
        className="select mono"
        aria-label="Switch active portal"
        style={{ height: 32, width: 'auto', fontSize: 12, padding: '0 8px' }}
        value={effectivePortal}
        onChange={(e) => setActivePortal(e.target.value as PortalCode)}
      >
        <option value="00">00 · Admin</option>
        <option value="01">01 · Gate</option>
        <option value="02">02 · HR</option>
        <option value="03">03 · Payroll</option>
        <option value="04">04 · Store</option>
        <option value="05">05 · Purchase</option>
        <option value="06">06 · Operations</option>
        <option value="07">07 · Safety</option>
      </select>
    ) : null;

  return (
    <Suspense
      fallback={
        <div className="loading-screen">
          <div className="spinner" />
          <span className="text-small">Loading portal workspace…</span>
        </div>
      }
    >
      {effectivePortal === '01' ? (
        <GatePortal portalSwitcher={portalSwitcher} />
      ) : effectivePortal === '02' ? (
        <HrPortal portalSwitcher={portalSwitcher} />
      ) : effectivePortal === '03' ? (
        <PayrollPortal portalSwitcher={portalSwitcher} />
      ) : effectivePortal === '04' ? (
        <StorePortal portalSwitcher={portalSwitcher} />
      ) : effectivePortal === '05' ? (
        <PurchasePortal portalSwitcher={portalSwitcher} />
      ) : effectivePortal === '06' ? (
        <OperationsPortal portalSwitcher={portalSwitcher} />
      ) : effectivePortal === '07' ? (
        <SafetyPortal portalSwitcher={portalSwitcher} />
      ) : (
        <AdminPortal portalSwitcher={portalSwitcher} />
      )}
    </Suspense>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
