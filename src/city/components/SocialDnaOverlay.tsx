import { useEffect, useMemo, useState } from 'react';
import { DISTRICTS, DNA_CONNECTIONS, DNA_DISCLAIMER, type DnaConnection } from '../data/dna';
import type { IssueId } from '../data/stats';
import type { ImpactProgress } from '../worlds/types';

interface SocialDnaOverlayProps {
  initialFocusId?: IssueId | null;
  impact: ImpactProgress;
  reducedMotion: boolean;
  onJumpToDistrict: (id: IssueId) => void;
  onClose: () => void;
}

const STRENGTH_WIDTH: Record<DnaConnection['strength'], number> = {
  weak: 1.5,
  medium: 2.8,
  strong: 4.5,
};

export function SocialDnaOverlay({
  initialFocusId,
  impact,
  reducedMotion,
  onJumpToDistrict,
  onClose,
}: SocialDnaOverlayProps) {
  const [selectedNode, setSelectedNode] = useState<IssueId>(
    initialFocusId ?? impact.lastCompletedWorld ?? 'education',
  );
  const [selectedConnId, setSelectedConnId] = useState<string | null>(null);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => p + dt * 0.65);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  const districtMap = useMemo(() => {
    const map: Partial<Record<IssueId, (typeof DISTRICTS)[number]>> = {};
    for (const d of DISTRICTS) map[d.id] = d;
    return map;
  }, []);

  const nodeConnections = useMemo(
    () => DNA_CONNECTIONS.filter((c) => c.a === selectedNode || c.b === selectedNode),
    [selectedNode],
  );

  const neighborIds = useMemo(() => {
    const set = new Set<IssueId>([selectedNode]);
    for (const c of nodeConnections) {
      set.add(c.a);
      set.add(c.b);
    }
    return set;
  }, [nodeConnections, selectedNode]);

  const activeConnection = useMemo(
    () => DNA_CONNECTIONS.find((c) => c.id === selectedConnId) ?? nodeConnections[0] ?? null,
    [selectedConnId, nodeConnections],
  );

  const touchedSet = useMemo(() => new Set<IssueId>(impact.touchedIssues), [impact.touchedIssues]);

  // Project 8 nodes along a double-helix curve inside a 500x340 SVG viewBox
  const projectedNodes = useMemo(() => {
    return DISTRICTS.map((d, idx) => {
      const t = idx / (DISTRICTS.length - 1);
      const x = 68 + t * 364;
      const strandAngle = t * Math.PI * 2.2 + phase + (idx % 2 === 0 ? 0 : Math.PI);
      const y = 170 + Math.sin(strandAngle) * 78;
      const depth = Math.cos(strandAngle); // -1..1
      return {
        district: d,
        x,
        y,
        depth,
        radius: 13 + depth * 3.5,
      };
    });
  }, [phase]);

  const posMap = useMemo(() => {
    const m: Partial<Record<IssueId, { x: number; y: number; depth: number; radius: number }>> = {};
    for (const p of projectedNodes) m[p.district.id] = p;
    return m;
  }, [projectedNodes]);

  const lastWorld = impact.lastCompletedWorld ? districtMap[impact.lastCompletedWorld] : undefined;
  const lastTouchedNames = (impact.lastTouchedInWorld ?? [])
    .filter((id) => id !== impact.lastCompletedWorld)
    .map((id) => districtMap[id]?.shortName ?? id);

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Social DNA network">
      <div className="dna-stage">
        {/* Left floating frosted panels */}
        <div className="dna-side-col">
          <div className="dna-frosted-panel">
            <h3 className="dna-panel-title">Connection Stream</h3>
            <div style={{ fontSize: 13, lineHeight: 1.5, color: 'rgba(244, 240, 255, 0.9)', marginBottom: 10 }}>
              Selected: <strong>{districtMap[selectedNode]?.name}</strong>
            </div>
            <div style={{ maxHeight: 220, overflowY: 'auto', paddingRight: 4 }}>
              {nodeConnections.map((conn) => {
                const otherId = conn.a === selectedNode ? conn.b : conn.a;
                const other = districtMap[otherId];
                const isAct = activeConnection?.id === conn.id;
                return (
                  <button
                    key={conn.id}
                    type="button"
                    className={`dna-connection-btn ${isAct ? 'is-active' : ''}`}
                    onClick={() => setSelectedConnId(conn.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 2 }}>
                      <span>↔ {other?.shortName ?? otherId}</span>
                      <span style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10, color: 'var(--hv-cyan)', textTransform: 'uppercase' }}>
                        {conn.strength}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--hv-muted)' }}>{conn.reason}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="dna-frosted-panel">
            <h3 className="dna-panel-title">Network Status</h3>
            <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 11, color: '#ccf9ff', lineHeight: 1.6 }}>
              NODES: {DISTRICTS.length} SOCIAL ISSUES
              <br />
              MAPPED LINKS: {DNA_CONNECTIONS.length}
              <br />
              YOUR TOUCHED: {touchedSet.size}/{DISTRICTS.length}
            </div>
          </div>
        </div>

        {/* Central glossy violet glass speech bubble */}
        <div className="dna-glass-bubble">
          <button type="button" className="songshan-close" onClick={onClose} aria-label="Close Social DNA">
            ×
          </button>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, paddingRight: 36 }}>
            <div>
              <div className="songshan-kicker">{DNA_DISCLAIMER}</div>
              <h2 className="songshan-title" style={{ marginBottom: 4 }}>Social DNA</h2>
            </div>
          </div>

          {lastWorld && lastTouchedNames.length > 0 && (
            <div className="barrier-banner" style={{ marginTop: 10, background: 'rgba(255, 59, 182, 0.16)', borderColor: 'rgba(255, 130, 220, 0.5)', color: '#ffe6f7' }}>
              Your choices in <strong>{lastWorld.shortName}</strong> also touched{' '}
              <strong>{lastTouchedNames.join(', ')}</strong>.
            </div>
          )}

          {/* Rotating 3D double helix + orbiting rings */}
          <div className="dna-helix-wrap">
            <svg
              viewBox="0 0 500 340"
              style={{ width: '100%', height: 'auto', maxHeight: 350, overflow: 'visible' }}
              role="img"
              aria-label="Interactive double helix of connected social issues"
            >
              {/* Faint background network filaments & orbiting elliptical rings */}
              <ellipse
                cx="250"
                cy="170"
                rx="222"
                ry="118"
                fill="none"
                stroke="rgba(255, 160, 232, 0.18)"
                strokeWidth="1.2"
                strokeDasharray="4 6"
              />
              <ellipse
                cx="250"
                cy="170"
                rx="186"
                ry="88"
                fill="none"
                stroke="rgba(60, 244, 255, 0.18)"
                strokeWidth="1"
              />

              {/* Connections */}
              {DNA_CONNECTIONS.map((conn) => {
                const pA = posMap[conn.a];
                const pB = posMap[conn.b];
                if (!pA || !pB) return null;
                const involvesSelected = conn.a === selectedNode || conn.b === selectedNode;
                const isActiveConn = activeConnection?.id === conn.id;
                const touchesPlayed = touchedSet.has(conn.a) && touchedSet.has(conn.b);
                const strokeColor = isActiveConn
                  ? '#3cf4ff'
                  : involvesSelected
                    ? '#ff7ce0'
                    : touchesPlayed
                      ? 'rgba(255, 92, 200, 0.58)'
                      : 'rgba(255, 255, 255, 0.14)';

                return (
                  <line
                    key={conn.id}
                    x1={pA.x}
                    y1={pA.y}
                    x2={pB.x}
                    y2={pB.y}
                    stroke={strokeColor}
                    strokeWidth={STRENGTH_WIDTH[conn.strength] + (isActiveConn ? 1.5 : 0)}
                    strokeOpacity={involvesSelected || isActiveConn ? 0.96 : 0.45}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      if (conn.a !== selectedNode && conn.b !== selectedNode) {
                        setSelectedNode(conn.a);
                      }
                      setSelectedConnId(conn.id);
                    }}
                  />
                );
              })}

              {/* Issue Nodes sorted by depth */}
              {[...projectedNodes]
                .sort((a, b) => a.depth - b.depth)
                .map(({ district, x, y, radius }) => {
                  const isSel = district.id === selectedNode;
                  const isNeighbor = neighborIds.has(district.id);
                  const isTouched = touchedSet.has(district.id);
                  const dimmed = !isNeighbor;

                  return (
                    <g
                      key={district.id}
                      style={{ cursor: 'pointer', opacity: dimmed ? 0.34 : 1 }}
                      onClick={() => {
                        setSelectedNode(district.id);
                        setSelectedConnId(null);
                      }}
                    >
                      {(isSel || isTouched) && (
                        <circle
                          cx={x}
                          cy={y}
                          r={radius + 7}
                          fill="none"
                          stroke={isSel ? '#3cf4ff' : '#ff4fd8'}
                          strokeWidth={isSel ? 2.2 : 1.4}
                          strokeOpacity={0.85}
                        />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={radius}
                        fill={district.beaconColor}
                        stroke="#ffffff"
                        strokeWidth={isSel ? 2.4 : 1.2}
                      />
                      <text
                        x={x}
                        y={y + radius + 14}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="10.5"
                        fontWeight={isSel ? '700' : '500'}
                        style={{ fontFamily: 'var(--hv-font-mono)', pointerEvents: 'none' }}
                      >
                        {district.shortName}
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>

          {/* Orbiting character avatar badges */}
          <div className="dna-orbit-badges" aria-label="Character voices">
            {DISTRICTS.map((d) => {
              const isSel = d.id === selectedNode;
              const isTouched = touchedSet.has(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  className={`dna-avatar-pill ${isSel ? 'is-selected' : ''} ${isTouched ? 'is-touched' : ''}`}
                  onClick={() => {
                    setSelectedNode(d.id);
                    setSelectedConnId(null);
                  }}
                >
                  <span className="dna-avatar-dot" style={{ background: d.characterColor }} />
                  <span>{d.characterName}</span>
                  <span style={{ opacity: 0.65, fontSize: 10.5 }}>· {d.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right floating frosted panels */}
        <div className="dna-side-col">
          <div className="dna-frosted-panel">
            <h3 className="dna-panel-title">Selected Link Reason</h3>
            {activeConnection ? (
              <>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
                  {districtMap[activeConnection.a]?.shortName} ↔ {districtMap[activeConnection.b]?.shortName}
                </div>
                <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: 'var(--hv-cyan)', textTransform: 'uppercase', marginBottom: 8 }}>
                  Strength: {activeConnection.strength}
                </div>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: 'rgba(244, 240, 255, 0.92)' }}>
                  {activeConnection.reason}
                </p>
              </>
            ) : (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--hv-muted)' }}>
                Click any glowing helix node or strand to read how these challenges compound each other.
              </p>
            )}
          </div>

          <div className="dna-frosted-panel">
            <h3 className="dna-panel-title">Community Updates</h3>
            <p style={{ margin: '0 0 12px', fontSize: 13, lineHeight: 1.5, color: 'var(--hv-muted)' }}>
              {districtMap[selectedNode]?.summary}
            </p>
            <button
              type="button"
              className="songshan-pill-btn"
              style={{ width: '100%', padding: '9px 14px', fontSize: 10.5 }}
              onClick={() => onJumpToDistrict(selectedNode)}
            >
              Open {districtMap[selectedNode]?.shortName} District
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
