import { forwardRef, useImperativeHandle, useRef } from 'react';
import { DISTRICTS } from '../data/dna';
import { STATS, type IssueId } from '../data/stats';

export type ActiveOverlay =
  | null
  | 'controls'
  | 'dna'
  | 'impact'
  | 'community'
  | 'support';

export interface CityHudHandle {
  updateProjectedLabels: (projected: Record<IssueId, { x: number; y: number; visible: boolean }>) => void;
}

interface CityHudProps {
  webglSupported: boolean;
  isDay: boolean;
  transit: boolean;
  showData: boolean;
  exploredDistricts: IssueId[];
  hoveredDistrict: IssueId | null;
  activeOverlay: ActiveOverlay;
  onToggleShowData: () => void;
  onToggleDay: () => void;
  onToggleTransit: () => void;
  onToggleOverlay: (next: ActiveOverlay) => void;
  onHoverDistrict: (id: IssueId | null) => void;
  onSelectDistrict: (id: IssueId) => void;
}

const ACCENT_HEX_MAP: Record<IssueId, string> = {
  education: '#ffc83d',
  digital: '#38f6ff',
  elderly: '#ffa463',
  women: '#ff4fd8',
  mental: '#a97bff',
  poverty: '#45ff98',
  accessibility: '#bde8ff',
  cybercrime: '#ff5a36',
};

export const CityHud = forwardRef<CityHudHandle, CityHudProps>(function CityHud(
  {
    webglSupported,
    isDay,
    transit,
    showData,
    exploredDistricts,
    hoveredDistrict,
    activeOverlay,
    onToggleShowData,
    onToggleDay,
    onToggleTransit,
    onToggleOverlay,
    onHoverDistrict,
    onSelectDistrict,
  },
  ref,
) {
  const pinRefs = useRef<Partial<Record<IssueId, HTMLButtonElement | null>>>({});

  useImperativeHandle(ref, () => ({
    updateProjectedLabels(projected) {
      for (const district of DISTRICTS) {
        const el = pinRefs.current[district.id];
        if (!el) continue;
        const p = projected[district.id];
        if (!p || !p.visible) {
          el.style.transform = 'translate3d(-9999px, -9999px, 0)';
          el.style.opacity = '0';
          continue;
        }
        el.style.opacity = '1';
        el.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0) translate(-50%, -100%)`;
      }
    },
  }));

  const formatDistrictStat = (id: IssueId): string => {
    const stat = STATS[id];
    if (stat.value === null) return 'Data coming soon';
    return `${stat.value.toLocaleString()} ${stat.unit}`;
  };

  return (
    <>
      {webglSupported ? (
        <div className="district-labels-layer" aria-label="District markers">
          {DISTRICTS.map((d) => {
            const isHovered = hoveredDistrict === d.id;
            const isVisited = exploredDistricts.includes(d.id);
            const pinColor = ACCENT_HEX_MAP[d.id] ?? d.beaconColor;

            return (
              <button
                key={d.id}
                ref={(el) => {
                  pinRefs.current[d.id] = el;
                }}
                type="button"
                className={`district-pin ${isHovered ? 'is-hovered' : ''} ${!d.playable ? 'is-soon' : ''}`}
                style={{ '--pin-color': pinColor } as React.CSSProperties}
                onMouseEnter={() => onHoverDistrict(d.id)}
                onMouseLeave={() => onHoverDistrict(null)}
                onFocus={() => onHoverDistrict(d.id)}
                onBlur={() => onHoverDistrict(null)}
                onClick={() => onSelectDistrict(d.id)}
              >
                {showData && (
                  <span className="district-pin__stat">{formatDistrictStat(d.id)}</span>
                )}
                <span className="district-pin__top">
                  <span className="district-pin__dot" />
                  <span>{d.shortName}</span>
                  {isVisited && (
                    <span className="district-pin__check" title="Visited" aria-label="Visited">
                      ✓
                    </span>
                  )}
                </span>
                <span className="district-pin__expand">
                  {d.playable ? 'ENTER' : 'OPENING SOON'}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="webgl-fallback-bg">
          <div className="webgl-fallback-panel">
            <div className="webgl-fallback-note">
              3D city view unavailable on this browser · Interactive district index
            </div>
            <div className="webgl-fallback-grid">
              {DISTRICTS.map((d) => {
                const isVisited = exploredDistricts.includes(d.id);
                const pinColor = ACCENT_HEX_MAP[d.id] ?? d.beaconColor;
                return (
                  <button
                    key={d.id}
                    type="button"
                    className="fallback-district-card"
                    onClick={() => onSelectDistrict(d.id)}
                  >
                    <div className="district-pin__top" style={{ marginBottom: 6, justifyContent: 'space-between' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <span
                          className="district-pin__dot"
                          style={{ background: pinColor, boxShadow: `0 0 8px ${pinColor}` }}
                        />
                        <span>{d.name}</span>
                      </span>
                      {isVisited && <span className="district-pin__check">✓</span>}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'rgba(235, 244, 255, 0.78)', lineHeight: 1.45 }}>
                      {d.summary}
                    </div>
                    <div className="district-pin__tag" style={{ marginTop: 10 }}>
                      {d.playable ? `ENTER · ${d.characterName}` : 'OPENING SOON'}
                    </div>
                    {showData && (
                      <div className="district-pin__stat" style={{ marginTop: 8 }}>
                        {formatDistrictStat(d.id)}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="hud-layer">
        {/* Top-left */}
        <div className="hud-corner-tl">
          <h1 className="hud-wordmark">THE HUMANVERSE</h1>
          <a className="hud-back-film" href="index.html">
            ← Back to the film
          </a>
          <button
            type="button"
            className={`hud-cyan-btn ${showData ? 'is-active' : ''}`}
            onClick={onToggleShowData}
          >
            {showData ? 'HIDE DATA' : 'SHOW DATA'}
          </button>
        </div>

        {/* Top-right */}
        <div className="hud-corner-tr">
          <div className="hud-live-pill">
            <span className="hud-live-dot" />
            <span>LIVE SIMULATION // CONNECTED</span>
          </div>
          <button
            type="button"
            className={`hud-cyan-btn ${transit ? 'is-active' : ''}`}
            onClick={onToggleTransit}
          >
            TRANSIT
          </button>
        </div>

        {/* Bottom-left */}
        <div className="hud-corner-bl">
          <button
            type="button"
            className={`hud-cyan-btn ${isDay ? 'is-active' : ''}`}
            onClick={onToggleDay}
          >
            {isDay ? 'NIGHT' : 'DAY'} / {isDay ? 'DUSK' : 'NIGHT'}
          </button>
        </div>

        {/* Bottom-center action bar */}
        <nav className="hud-action-bar" aria-label="City navigation">
          <button
            type="button"
            className={`hud-bar-btn ${activeOverlay === 'dna' ? 'is-active' : ''}`}
            onClick={() => onToggleOverlay(activeOverlay === 'dna' ? null : 'dna')}
          >
            SOCIAL DNA
          </button>
          <button
            type="button"
            className={`hud-bar-btn ${activeOverlay === 'impact' ? 'is-active' : ''}`}
            onClick={() => onToggleOverlay(activeOverlay === 'impact' ? null : 'impact')}
          >
            MY IMPACT
          </button>
          <button
            type="button"
            className={`hud-bar-btn ${activeOverlay === 'community' ? 'is-active' : ''}`}
            onClick={() => onToggleOverlay(activeOverlay === 'community' ? null : 'community')}
          >
            COMMUNITY
          </button>
          <button
            type="button"
            className={`hud-bar-btn hud-bar-btn--support ${activeOverlay === 'support' ? 'is-active' : ''}`}
            onClick={() => onToggleOverlay(activeOverlay === 'support' ? null : 'support')}
          >
            NEED SUPPORT
          </button>
        </nav>

        {/* Bottom-right */}
        <div className="hud-corner-br">
          <button
            type="button"
            className={`hud-cyan-btn ${activeOverlay === 'controls' ? 'is-active' : ''}`}
            onClick={() => onToggleOverlay(activeOverlay === 'controls' ? null : 'controls')}
          >
            CONTROLS
          </button>
        </div>

        {/* Bottom status strip */}
        <div className="hud-status-strip">
          <span>
            CITY WELLBEING: -- | DISTRICTS: {DISTRICTS.length} | EXPLORED: {exploredDistricts.length}/{DISTRICTS.length}
          </span>
          <span>PROCESSING DATA STREAM...</span>
        </div>
      </div>
    </>
  );
});
