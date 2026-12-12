import { HELPLINES } from '../config';

interface SupportOverlayProps {
  onClose: () => void;
}

export function SupportOverlay({ onClose }: SupportOverlayProps) {
  return (
    <div className="overlay-backdrop overlay-backdrop--modal" role="dialog" aria-modal="true" aria-label="Need Support">
      <div className="songshan-card">
        <button type="button" className="songshan-close" onClick={onClose} aria-label="Close Need Support">
          ×
        </button>

        <div className="songshan-kicker">Free &amp; Confidential Helplines · India</div>
        <h2 className="songshan-title">Need Support?</h2>

        <p style={{ margin: '12px 0 18px', fontSize: 14.5, lineHeight: 1.58, color: 'var(--hv-muted)' }}>
          If any story touches something you or someone close to you is experiencing, free public helplines are listed below.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {HELPLINES.map((item) => (
            <div key={item.id} className="songshan-tile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{item.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--hv-muted)', marginTop: 2 }}>{item.note}</div>
                <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: '#ffc3ef', marginTop: 4 }}>
                  {item.hours}
                </div>
              </div>

              <a
                href={`tel:${item.number}`}
                className="songshan-pill-btn"
                style={{ padding: '9px 18px', fontSize: 13 }}
              >
                Call {item.number}
              </a>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="songshan-pill-btn songshan-pill-btn--ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
