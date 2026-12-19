import React from 'react';
import type { ConnectivityState } from '../../types/eos';

const META: Record<ConnectivityState, { label: string; cls: string }> = {
  CONNECTED: { label: 'Connected', cls: 'connected' },
  SYNCING: { label: 'Syncing', cls: 'syncing' },
  SAVED: { label: 'Saved', cls: 'saved' },
  PENDING_SYNC: { label: 'Pending Sync', cls: 'pending' },
  CONNECTION_LOST: { label: 'Connection Lost', cls: 'lost' },
  SYNC_ERROR: { label: 'Sync Error', cls: 'error' },
};

export const ConnectivityPill: React.FC<{ state: ConnectivityState; title?: string }> = ({
  state,
  title,
}) => {
  const { label, cls } = META[state];
  return (
    <span className={`conn-pill ${cls}`} title={title || label} role="status" aria-live="polite">
      <span className="conn-dot" aria-hidden="true" />
      {label}
    </span>
  );
};
