import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ClipboardCheck,
  FileText,
  GitCompare,
  Hash,
  LayoutDashboard,
  Printer,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { ToastContainer, type ToastItem } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../services/apiClient';
import { EOS_CONFIG } from '../../config/constants';
import { AdminDashboard } from './AdminDashboard';
import { RiskControlCentre } from './RiskControlCentre';
import { UsersAndExitPage } from './UsersAndExitPage';
import { NumberingControlPage } from './NumberingControlPage';
import { HandoverReconPage } from './HandoverReconPage';
import { ApprovalsQueuePage } from './ApprovalsQueuePage';
import { AuditTrailPage } from './AuditTrailPage';
import { SystemHealthPage } from './SystemHealthPage';
import { ReportsPrintPage } from './ReportsPrintPage';
import type { AdminSnapshot } from './types';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  risk: 'Risk & Emergency Control',
  approvals: 'Approvals Queue',
  users: 'Users & Access Revocation',
  numbering: 'ID & Numbering Control',
  reconciliation: 'Handover Reconciliation',
  audit: 'Audit Trail',
  health: 'System Health & Backups',
  reports: 'Reports & Print Centre',
};

export const AdminPortal: React.FC<{ portalSwitcher?: React.ReactNode }> = ({ portalSwitcher }) => {
  const { user, setConnectivity, refreshSession } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const loadSnapshot = useCallback(async () => {
    setConnectivity('SYNCING');
    const res = await callApi<AdminSnapshot>('ADMIN_SNAPSHOT', '00');
    if (res.ok && res.data) {
      setSnapshot(res.data);
      setConnectivity('CONNECTED');
    } else {
      setConnectivity('SYNC_ERROR');
      if (res.status === 'DENIED') {
        await refreshSession();
      }
    }
  }, [setConnectivity, refreshSession]);

  useEffect(() => {
    loadSnapshot();
    const timer = window.setInterval(loadSnapshot, EOS_CONFIG.syncTargetSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [loadSnapshot]);

  const handleAction = useCallback(
    async (
      action: string,
      payload: Record<string, unknown>,
      options?: { idempotencyKey?: string; expectedVersion?: number },
    ): Promise<boolean> => {
      setConnectivity('SYNCING');
      const res = await callApi(action, '00', payload, options);
      if (res.ok) {
        setConnectivity('SAVED');
        pushToast(res.message, 'success');
        await loadSnapshot();
        window.setTimeout(() => setConnectivity('CONNECTED'), 1500);
        return true;
      }
      setConnectivity('CONNECTED');
      pushToast(res.message, res.status === 'LOCKED' || res.status === 'DENIED' ? 'warning' : 'error');
      await loadSnapshot();
      return false;
    },
    [loadSnapshot, pushToast, setConnectivity],
  );

  if (!snapshot) {
    return (
      <div className="loading-screen">
        <img src="/assets/bs-favicon.png" alt="BALSONS" style={{ width: 42, height: 42 }} />
        <div className="spinner" />
        <span className="text-small">Loading Portal 00 · Admin Master Control…</span>
      </div>
    );
  }

  const openExcCount = snapshot.exceptions.filter((e) => e.status !== 'RESOLVED').length;
  const mismatchCount = snapshot.handovers.filter((h) => h.status !== 'RECONCILED').length;
  const pendingApprovalCount = snapshot.approvals.filter(
    (a) => a.status === 'PENDING_APPROVAL' || a.status === 'BLOCKED',
  ).length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    {
      id: 'risk',
      label: 'Risk & Emergency',
      icon: <ShieldAlert size={17} />,
      group: 'Command',
      badge: openExcCount,
      dangerAccent: true,
    },
    {
      id: 'approvals',
      label: 'Approvals Queue',
      icon: <ClipboardCheck size={17} />,
      group: 'Command',
      badge: pendingApprovalCount,
    },
    {
      id: 'reconciliation',
      label: 'Reconciliation (12)',
      icon: <GitCompare size={17} />,
      group: 'Command',
      badge: mismatchCount,
    },
    { id: 'users', label: 'Users & Exit', icon: <Users size={17} />, group: 'Governance' },
    { id: 'numbering', label: 'Numbering Control', icon: <Hash size={17} />, group: 'Governance' },
    { id: 'audit', label: 'Audit Trail', icon: <FileText size={17} />, group: 'Governance' },
    { id: 'health', label: 'Health & Backups', icon: <Activity size={17} />, group: 'System' },
    { id: 'reports', label: 'Reports & Print', icon: <Printer size={17} />, group: 'System' },
  ];

  return (
    <>
      <AppShell
        portalCode="00"
        portalLabel="Admin / Master Control"
        navItems={navItems}
        activeNav={activePage}
        onSelectNav={setActivePage}
        pageTitle={PAGE_TITLES[activePage] || 'Dashboard'}
        notifications={snapshot.notifications}
        onMarkNotificationsRead={() => handleAction('NOTIFICATIONS_MARK_READ', {})}
        onSyncNow={loadSnapshot}
        topBarExtra={portalSwitcher}
      >
        {activePage === 'dashboard' && (
          <AdminDashboard snapshot={snapshot} onNavigate={setActivePage} />
        )}
        {activePage === 'risk' && (
          <RiskControlCentre snapshot={snapshot} onAction={handleAction} />
        )}
        {activePage === 'approvals' && (
          <ApprovalsQueuePage snapshot={snapshot} onAction={handleAction} />
        )}
        {activePage === 'users' && (
          <UsersAndExitPage
            snapshot={snapshot}
            currentUserId={user?.id || ''}
            onAction={handleAction}
          />
        )}
        {activePage === 'numbering' && (
          <NumberingControlPage snapshot={snapshot} onAction={handleAction} />
        )}
        {activePage === 'reconciliation' && (
          <HandoverReconPage snapshot={snapshot} onAction={handleAction} />
        )}
        {activePage === 'audit' && <AuditTrailPage snapshot={snapshot} />}
        {activePage === 'health' && (
          <SystemHealthPage snapshot={snapshot} onAction={handleAction} />
        )}
        {activePage === 'reports' && <ReportsPrintPage snapshot={snapshot} />}
      </AppShell>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </>
  );
};
