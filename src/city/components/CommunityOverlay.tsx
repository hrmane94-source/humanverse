import communityData from '../data/community.json';

interface CommunityOverlayProps {
  onClose: () => void;
}

export function CommunityOverlay({ onClose }: CommunityOverlayProps) {
  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Community">
      <div className="dna-stage">
        {/* Left floating frosted panel */}
        <div className="dna-side-col">
          <div className="dna-frosted-panel">
            <h3 className="dna-panel-title">Most Visited District</h3>
            <div style={{ fontFamily: 'var(--hv-font-serif)', fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
              {communityData.mostVisitedDistrict.name}
            </div>
            <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 11, color: 'var(--hv-cyan)' }}>
              {communityData.mostVisitedDistrict.sharePercent}% OF SAMPLE VISITS
            </div>
          </div>

          <div className="dna-frosted-panel">
            <h3 className="dna-panel-title">District Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
              {communityData.districtBreakdown.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span>{item.name}</span>
                  <span style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: item.status === 'Playable' ? '#45ff9e' : '#ffd37d' }}>
                    {item.status === 'Playable' ? `${item.sampleRuns}` : item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center glossy violet glass speech bubble */}
        <div className="dna-glass-bubble">
          <button type="button" className="songshan-close" onClick={onClose} aria-label="Close Community">
            ×
          </button>

          <span className="sample-badge">{communityData.sampleLabel}</span>
          <div style={{ marginTop: 10 }}>
            <h2 className="songshan-title">Community Pulse</h2>
          </div>

          <p style={{ margin: '10px 0 18px', fontSize: 14, color: 'var(--hv-muted)', lineHeight: 1.55 }}>
            {communityData.note}
          </p>

          <div className="meters-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <div className="songshan-tile">
              <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: 'var(--hv-cyan)' }}>
                SAMPLE STORIES COMPLETED
              </div>
              <div style={{ fontFamily: 'var(--hv-font-hud)', fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                {communityData.worldsCompleted.toLocaleString()}
              </div>
            </div>
            <div className="songshan-tile">
              <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: '#ff9ee4' }}>
                DISTRICTS LIVE NOW
              </div>
              <div style={{ fontFamily: 'var(--hv-font-hud)', fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                {communityData.activeDistrictsUnlocked} / {communityData.totalDistricts}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="songshan-pill-btn" onClick={onClose}>
              Return to City
            </button>
          </div>
        </div>

        {/* Right floating frosted panel */}
        <div className="dna-side-col">
          <div className="dna-frosted-panel">
            <h3 className="dna-panel-title">Shared Reflections ({communityData.sampleLabel})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {communityData.recentNotes.map((note, idx) => (
                <div key={idx} className="songshan-tile" style={{ fontSize: 12.5, lineHeight: 1.5, color: 'rgba(245, 240, 255, 0.9)' }}>
                  {note}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
