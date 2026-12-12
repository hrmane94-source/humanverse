import type { QualityMode } from '../three/buildCityScene';

interface ControlsPanelProps {
  qualityMode: QualityMode;
  effectiveQuality: 'high' | 'low';
  reducedMotion: boolean;
  onChangeQuality: (mode: QualityMode) => void;
  onToggleReducedMotion: () => void;
  onResetCamera: () => void;
  onClose: () => void;
}

export function ControlsPanel({
  qualityMode,
  effectiveQuality,
  reducedMotion,
  onChangeQuality,
  onToggleReducedMotion,
  onResetCamera,
  onClose,
}: ControlsPanelProps) {
  return (
    <div className="overlay-backdrop overlay-backdrop--modal" role="dialog" aria-modal="true" aria-label="City controls">
      <div className="songshan-card songshan-card--compact">
        <button type="button" className="songshan-close" onClick={onClose} aria-label="Close controls">
          ×
        </button>
        <div className="songshan-kicker">Navigation & Rendering</div>
        <h2 className="songshan-title">City Controls</h2>

        <div className="choices-stack" style={{ marginTop: 18 }}>
          <div className="songshan-tile">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Explore the 3D City</div>
            <div style={{ fontSize: 13.5, color: 'var(--hv-muted)', lineHeight: 1.55 }}>
              Drag to orbit around the skyline. Scroll or pinch to zoom. Click any glowing beacon or district label to fly in and preview its story.
            </div>
          </div>

          <div className="songshan-tile">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 700 }}>Render Quality</span>
              <span style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 11, color: 'var(--hv-cyan)' }}>
                Active: {effectiveQuality.toUpperCase()}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['auto', 'high', 'low'] as QualityMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`hud-cyan-btn ${qualityMode === mode ? 'is-active' : ''}`}
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => onChangeQuality(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="songshan-tile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 700 }}>Reduced Motion</div>
              <div style={{ fontSize: 12.5, color: 'var(--hv-muted)' }}>
                Instant camera jumps &amp; calm lights
              </div>
            </div>
            <button
              type="button"
              className={`hud-cyan-btn ${reducedMotion ? 'is-active' : ''}`}
              onClick={onToggleReducedMotion}
            >
              {reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 22 }}>
          <button
            type="button"
            className="songshan-pill-btn songshan-pill-btn--ghost"
            onClick={() => {
              onResetCamera();
              onClose();
            }}
          >
            Reset Camera
          </button>
          <button type="button" className="songshan-pill-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
