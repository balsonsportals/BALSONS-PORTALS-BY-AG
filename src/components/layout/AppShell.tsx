import React, { useEffect, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EOS_CONFIG, formatDateTimeIN } from '../../config/constants';
import { ConnectivityPill } from '../ui/ConnectivityPill';
import { Drawer } from '../ui/Drawer';
import { SeverityBadge } from '../ui/StatusBadge';
import type { NotificationItem } from '../../types/eos';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  group?: string;
  badge?: number;
  dangerAccent?: boolean;
}

interface AppShellProps {
  portalLabel: string;
  portalCode: string;
  navItems: NavItem[];
  activeNav: string;
  onSelectNav: (id: string) => void;
  pageTitle: string;
  notifications: NotificationItem[];
  onMarkNotificationsRead: () => void;
  onSyncNow?: () => void;
  topBarExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  portalLabel,
  portalCode,
  navItems,
  activeNav,
  onSelectNav,
  pageTitle,
  notifications,
  onMarkNotificationsRead,
  onSyncNow,
  topBarExtra,
  children,
}) => {
  const { user, connectivity, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [clock, setClock] = useState(() => formatDateTimeIN(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatDateTimeIN(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const grouped: Array<{ group: string; items: NavItem[] }> = [];
  for (const item of navItems) {
    const g = item.group || 'General';
    let entry = grouped.find((x) => x.group === g);
    if (!entry) {
      entry = { group: g, items: [] };
      grouped.push(entry);
    }
    entry.items.push(item);
  }

  const handleNavClick = (id: string) => {
    onSelectNav(id);
    setMobileOpen(false);
  };

  const initials = (user?.fullName || user?.loginId || 'AD')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          {collapsed ? (
            <img src="/assets/bs-favicon.png" alt="BALSONS" className="sidebar-logo-mark" />
          ) : (
            <>
              <img src="/assets/balsons-logo.jpg" alt="BALSONS" className="sidebar-logo-full" />
              <span className="sidebar-portal-badge">{portalCode}</span>
            </>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Portal Navigation">
          {grouped.map((section) => (
            <React.Fragment key={section.group}>
              {!collapsed && <div className="sidebar-group-label">{section.group}</div>}
              {section.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={collapsed ? item.label : undefined}
                  className={`sidebar-link ${activeNav === item.id ? 'active' : ''} ${item.dangerAccent ? 'danger-accent' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <span style={{ flexShrink: 0, display: 'inline-flex' }}>{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                  {!collapsed && item.badge !== undefined && item.badge > 0 && (
                    <span className="sidebar-link-badge">{item.badge}</span>
                  )}
                </button>
              ))}
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-avatar" aria-hidden="true">
            {initials}
          </div>
          {!collapsed && (
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.loginId}</div>
              <div className="sidebar-user-role">{user?.role.replace(/_/g, ' ')}</div>
            </div>
          )}
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'rgba(255,255,255,0.78)' }}
            onClick={() => logout()}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <div className={`app-main ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="topbar no-print">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                if (window.innerWidth <= 1024) setMobileOpen((o) => !o);
                else setCollapsed((c) => !c);
              }}
              aria-label="Toggle navigation"
              title="Toggle navigation"
            >
              {mobileOpen ? (
                <X size={18} />
              ) : window.innerWidth <= 1024 ? (
                <Menu size={18} />
              ) : collapsed ? (
                <ChevronRight size={18} />
              ) : (
                <ChevronLeft size={18} />
              )}
            </button>

            <div className="topbar-breadcrumb">
              <span className="hide-mobile">
                {portalCode} · {portalLabel}
              </span>
              <span className="hide-mobile">/</span>
              <strong>{pageTitle}</strong>
            </div>
          </div>

          <div className="topbar-search">
            <Search size={14} className="topbar-search-icon" />
            <input
              type="search"
              placeholder="Quick jump (risk, user, numbering, audit)…"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && globalSearch.trim()) {
                  const q = globalSearch.toLowerCase();
                  const hit = navItems.find((n) => n.label.toLowerCase().includes(q));
                  if (hit) {
                    onSelectNav(hit.id);
                    setGlobalSearch('');
                  }
                }
              }}
              aria-label="Search portal navigation"
            />
          </div>

          <div className="topbar-right">
            {topBarExtra}
            <span className="env-pill">{EOS_CONFIG.environment} ENV</span>
            <span className="topbar-clock">{clock} IST</span>
            <ConnectivityPill state={connectivity} />
            {onSyncNow && (
              <button
                type="button"
                className="icon-btn"
                onClick={onSyncNow}
                title="Refresh / sync now"
                aria-label="Sync now"
              >
                <RefreshCw size={16} />
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={() => setNotifOpen(true)}
              title="Notification centre"
              aria-label={`Notifications (${unreadCount} unread)`}
            >
              <Bell size={17} />
              {unreadCount > 0 && <span className="dot" />}
            </button>
          </div>
        </header>

        <main className="workspace">{children}</main>
      </div>

      <Drawer
        open={notifOpen}
        title="Notification Centre"
        subtitle={`${unreadCount} unread · ${EOS_CONFIG.siteName}`}
        onClose={() => setNotifOpen(false)}
        footer={
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              onMarkNotificationsRead();
              setNotifOpen(false);
            }}
          >
            Mark all as read
          </button>
        }
      >
        {notifications.length === 0 ? (
          <div className="empty-state">
            <h3>No notifications</h3>
            <p className="text-small">All operational alerts are clear.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {notifications.map((n) => (
              <div
                key={n.id}
                className="panel"
                style={{
                  padding: 12,
                  borderLeft: `3px solid ${n.severity === 'CRITICAL' ? 'var(--balsons-red)' : n.severity === 'HIGH' ? 'var(--status-warning)' : 'var(--balsons-teal)'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 13 }}>{n.event}</strong>
                  <SeverityBadge severity={n.severity} />
                </div>
                <div className="text-small text-muted mono" style={{ marginTop: 4 }}>
                  {n.recordRef} · {formatDateTimeIN(n.timestamp)}
                </div>
                <div className="text-small" style={{ marginTop: 6 }}>
                  {n.nextAction}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    onSelectNav(n.targetPage);
                    setNotifOpen(false);
                  }}
                >
                  Open {n.targetPage}
                </button>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
};
