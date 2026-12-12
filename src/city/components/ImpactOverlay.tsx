import { DISTRICTS } from '../data/dna';
import { computeImpactScore } from '../lib/impact';
import type { ImpactProgress } from '../worlds/types';

interface ImpactOverlayProps {
  impact: ImpactProgress;
  onReset: () => void;
  onClose: () => void;
}

export function ImpactOverlay({ impact, onReset, onClose }: ImpactOverlayProps) {
  const { score, badge, nextMilestone } = computeImpactScore(impact);
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className="overlay-backdrop overlay-backdrop--modal" role="dialog" aria-modal="true" aria-label="My Impact">
      <div className="songshan-card">
        <button type="button" className="songshan-close" onClick={onClose} aria-label="Close My Impact">
          ×
        </button>

        <div className="songshan-kicker">Personal Journey · Saved Locally</div>
        <h2 className="songshan-title">My Impact</h2>

        <div className="impact-ring-wrap">
          <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label={`Impact score ${score} percent`}>
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="10"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="url(#hvImpactGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 60 60)"
            />
            <defs>
              <linearGradient id="hvImpactGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3cf4ff" />
                <stop offset="100%" stopColor="#ff3bb6" />
              </linearGradient>
            </defs>
            <text
              x="60"
              y="58"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="24"
              fontWeight="700"
              style={{ fontFamily: 'var(--hv-font-hud)' }}
            >
              {score}
            </text>
            <text
              x="60"
              y="76"
              textAnchor="middle"
              fill="#a8f6ff"
              fontSize="10"
              style={{ fontFamily: 'var(--hv-font-mono)' }}
            >
              / 100
            </text>
          </svg>

          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 11, color: '#ffc3ef', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Current Badge
            </div>
            <div style={{ fontFamily: 'var(--hv-font-serif)', fontSize: 26, fontWeight: 700, margin: '2px 0 6px' }}>
              {badge}
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--hv-muted)', lineHeight: 1.5 }}>
              {nextMilestone}
            </div>
          </div>
        </div>

        <div className="meters-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          <div className="songshan-tile">
            <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: 'var(--hv-cyan)' }}>
              DISTRICTS EXPLORED
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
              {impact.exploredDistricts.length} / {DISTRICTS.length}
            </div>
          </div>
          <div className="songshan-tile">
            <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: '#ff9ee4' }}>
              WORLDS COMPLETED
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
              {impact.completedWorlds.length} / 3
            </div>
          </div>
          <div className="songshan-tile">
            <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: '#45ff9e' }}>
              ISSUES TOUCHED
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
              {impact.touchedIssues.length} / {DISTRICTS.length}
            </div>
          </div>
        </div>

        {impact.touchedIssues.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: '#ffc3ef', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Social Issues Crossed In Your Choices
            </div>
            <div className="dna-chip-list">
              {impact.touchedIssues.map((id) => {
                const d = DISTRICTS.find((item) => item.id === id);
                return (
                  <span key={id} className="dna-chip">
                    {d?.shortName ?? id}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
          <button type="button" className="songshan-pill-btn songshan-pill-btn--ghost" onClick={onReset}>
            Reset Progress
          </button>
          <button type="button" className="songshan-pill-btn" onClick={onClose}>
            Back to City
          </button>
        </div>
      </div>
    </div>
  );
}
