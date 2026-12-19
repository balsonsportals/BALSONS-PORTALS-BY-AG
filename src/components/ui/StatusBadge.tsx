import React from 'react';
import type { AlertSeverity, RecordState } from '../../types/eos';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'teal';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, variant = 'neutral' }) => {
  return <span className={`badge badge-${variant}`}>{label}</span>;
};

export function recordStateVariant(state: RecordState): BadgeVariant {
  switch (state) {
    case 'APPROVED':
    case 'COMPLETED':
    case 'VALID':
      return 'success';
    case 'PENDING_APPROVAL':
      return 'warning';
    case 'NEEDS_FIX':
    case 'BLOCKED':
    case 'CANCELLED':
      return 'danger';
    case 'DRAFT':
    default:
      return 'neutral';
  }
}

export function severityVariant(severity: AlertSeverity): BadgeVariant {
  switch (severity) {
    case 'CRITICAL':
      return 'danger';
    case 'HIGH':
      return 'warning';
    case 'MEDIUM':
      return 'info';
    case 'LOW':
    default:
      return 'neutral';
  }
}

export const RecordStateBadge: React.FC<{ state: RecordState }> = ({ state }) => (
  <StatusBadge label={state.replace(/_/g, ' ')} variant={recordStateVariant(state)} />
);

export const SeverityBadge: React.FC<{ severity: AlertSeverity }> = ({ severity }) => (
  <StatusBadge label={severity} variant={severityVariant(severity)} />
);
