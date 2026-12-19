import React from 'react';
import { Printer } from 'lucide-react';
import { EOS_CONFIG, formatDateIN } from '../../config/constants';
import type { EmployeeRecord } from './types';

// Deterministic lightweight QR-style verification matrix SVG (85.6 × 54 mm CR80 standard)
function buildMatrix(seed: string): boolean[][] {
  const size = 15;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  // Finder corners
  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        grid[r0 + r][c0 + c] =
          r === 0 || r === 4 || c === 0 || c === 4 || (r === 2 && c === 2);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inCorner =
        (r < 6 && c < 6) || (r < 6 && c >= size - 6) || (r >= size - 6 && c < 6);
      if (inCorner) continue;
      h ^= (r * 31 + c * 17);
      h = Math.imul(h, 16777619);
      grid[r][c] = (h >>> 0) % 2 === 0;
    }
  }
  return grid;
}

export const Cr80CardPreview: React.FC<{ employee: EmployeeRecord }> = ({ employee }) => {
  const matrix = buildMatrix(`${employee.id}|${employee.activeCardRef}`);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 16,
        }}
      >
        {/* CR80 FRONT — 85.6mm × 54mm ratio */}
        <div
          style={{
            aspectRatio: '85.6 / 54',
            background: '#FFFFFF',
            border: '1px solid #C1D1D6',
            borderRadius: 10,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div
            style={{
              background: '#102D35',
              color: '#FFFFFF',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '3px solid #0097B2',
            }}
          >
            <img
              src="/assets/balsons-logo.jpg"
              alt="BALSONS"
              style={{ height: 22, background: '#FFFFFF', padding: '2px 5px', borderRadius: 3 }}
            />
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em' }}>
              {EOS_CONFIG.siteName.toUpperCase()}
            </span>
          </div>

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: 12 }}>
            <div
              style={{
                width: 62,
                height: 76,
                borderRadius: 6,
                background: 'var(--balsons-teal-soft)',
                border: '1.5px solid #0097B2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 700,
                color: '#102D35',
                flexShrink: 0,
              }}
            >
              {employee.photoInitials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#102D35', lineHeight: 1.2 }}>
                {employee.fullName}
              </div>
              <div style={{ fontSize: 11.5, color: '#62757C', marginTop: 2 }}>
                {employee.designation} · {employee.department}
              </div>
              <div
                className="mono"
                style={{ fontSize: 11.5, fontWeight: 700, color: '#007A90', marginTop: 6 }}
              >
                {employee.id}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 5, flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: '#EDF2F4',
                    color: '#102D35',
                  }}
                >
                  {employee.category === 'MONTHLY_EMPLOYEE' ? 'MONTHLY' : 'DAILY WAGE'}
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: '#FDECEC',
                    color: '#C43232',
                  }}
                >
                  BG: {employee.bloodGroup}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              background: '#F4F8F9',
              borderTop: '1px solid #DCE6E9',
              padding: '4px 12px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 9.5,
              color: '#62757C',
            }}
          >
            <span>Card Ref: <strong className="mono">{employee.activeCardRef}</strong></span>
            <span>Area: <strong>{employee.workArea}</strong></span>
          </div>
        </div>

        {/* CR80 BACK */}
        <div
          style={{
            aspectRatio: '85.6 / 54',
            background: '#FFFFFF',
            border: '1px solid #C1D1D6',
            borderRadius: 10,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div
            style={{
              background: '#0097B2',
              color: '#FFFFFF',
              padding: '5px 12px',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            IDENTIFICATION &amp; VERIFICATION
          </div>

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 14, padding: 12 }}>
            <svg
              width={78}
              height={78}
              viewBox="0 0 15 15"
              style={{ border: '1px solid #DCE6E9', padding: 3, background: '#FFFFFF', flexShrink: 0 }}
              aria-label={`QR verification code for ${employee.activeCardRef}`}
            >
              {matrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#102D35" /> : null,
                ),
              )}
            </svg>
            <div style={{ fontSize: 10.5, lineHeight: 1.5, color: '#102D35' }}>
              <div><strong>S/O:</strong> {employee.fatherName}</div>
              <div><strong>Joined:</strong> {formatDateIN(employee.joiningDate)}</div>
              <div><strong>Emergency Ph:</strong> {employee.phone}</div>
              <div><strong>Status:</strong> {employee.status}</div>
              <div style={{ fontSize: 9.5, color: '#62757C', marginTop: 4 }}>
                Factory entry alone does not authorise work. Valid JTRWF permit &amp; induction required.
              </div>
            </div>
          </div>

          <div
            style={{
              background: '#102D35',
              color: '#FFFFFF',
              padding: '4px 12px',
              fontSize: 9,
              textAlign: 'center',
            }}
          >
            {EOS_CONFIG.brandFull} · Return if found · {EOS_CONFIG.adminEmail}
          </div>
        </div>
      </div>

      <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
          <Printer size={14} /> Print CR80 Duplex Card
        </button>
      </div>
    </div>
  );
};
