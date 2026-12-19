import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  meta?: string;
  tone?: 'default' | 'alert' | 'warning' | 'success';
  icon?: React.ReactNode;
  onClick?: () => void;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  meta,
  tone = 'default',
  icon,
  onClick,
}) => {
  const toneClass = tone === 'default' ? '' : tone;
  if (onClick) {
    return (
      <button type="button" className={`kpi-card ${toneClass}`} onClick={onClick}>
        <div className="kpi-label">
          <span>{label}</span>
          {icon}
        </div>
        <div className="kpi-value">{value}</div>
        {meta && <div className="kpi-meta">{meta}</div>}
      </button>
    );
  }
  return (
    <div className={`kpi-card ${toneClass}`}>
      <div className="kpi-label">
        <span>{label}</span>
        {icon}
      </div>
      <div className="kpi-value">{value}</div>
      {meta && <div className="kpi-meta">{meta}</div>}
    </div>
  );
};
