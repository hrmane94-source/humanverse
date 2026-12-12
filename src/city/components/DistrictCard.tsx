import { DISTRICTS, DNA_CONNECTIONS, type DistrictDef } from '../data/dna';
import { STATS, type IssueId } from '../data/stats';

interface DistrictCardProps {
  district: DistrictDef;
  isCompleted: boolean;
  onEnterWorld: (id: IssueId) => void;
  onOpenDna: (focusId: IssueId) => void;
  onClose: () => void;
}

export function DistrictCard({
  district,
  isCompleted,
  onEnterWorld,
  onOpenDna,
  onClose,
}: DistrictCardProps) {
  const stat = STATS[district.id];
  const links = DNA_CONNECTIONS.filter((c) => c.a === district.id || c.b === district.id);

  const statHeadline =
    stat.value === null
      ? 'Verified figure coming soon'
      : `${stat.value.toLocaleString()} ${stat.unit} ${stat.claim}`;

  return (
    <div className="overlay-backdrop overlay-backdrop--modal" role="dialog" aria-modal="true" aria-label={district.name}>
      <div className="songshan-card">
        <button type="button" className="songshan-close" onClick={onClose} aria-label="Close district preview">
          ×
        </button>

        <div className="songshan-kicker">
          {district.playable ? 'Playable District' : 'District Preview · Opening Soon'} · {district.subtitle}
        </div>
        <h2 className="songshan-title">{district.name}</h2>

        <p style={{ margin: '12px 0 0', fontSize: 15.5, lineHeight: 1.6, color: 'rgba(244, 240, 255, 0.92)' }}>
          {district.summary}
        </p>

        <div className="songshan-tile" style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#a8f6ff' }}>
              Featured Voice
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginTop: 2 }}>
              {district.characterName} — {district.characterRole}
            </div>
          </div>
          {district.playable && (
            <span className="sample-badge" style={{ borderColor: district.beaconColor, color: '#ffffff', background: 'rgba(60, 244, 255, 0.14)' }}>
              {isCompleted ? 'Completed' : '6-Scene Story'}
            </span>
          )}
        </div>

        <div className="stat-callout-box">
          <div className="stat-callout-figure">{statHeadline}</div>
          <div className="stat-callout-meta">
            {stat.value === null ? (
              <span>{stat.claim} · </span>
            ) : null}
            Source: {stat.source} ({stat.year}) ·{' '}
            <a href={stat.url} target="_blank" rel="noreferrer">
              Reference link
            </a>
          </div>
        </div>

        <div>
          <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#ffc3ef' }}>
            Connected in Social DNA ({links.length})
          </div>
          <div className="dna-chip-list">
            {links.map((conn) => {
              const otherId = conn.a === district.id ? conn.b : conn.a;
              const other = DISTRICTS.find((d) => d.id === otherId);
              return (
                <span key={conn.id} className="dna-chip">
                  {other?.shortName ?? otherId} · {conn.strength}
                </span>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 24 }}>
          <button
            type="button"
            className="songshan-pill-btn songshan-pill-btn--ghost"
            onClick={() => onOpenDna(district.id)}
          >
            Inspect Social DNA
          </button>

          {district.playable ? (
            <button
              type="button"
              className="songshan-pill-btn"
              onClick={() => onEnterWorld(district.id)}
            >
              {isCompleted ? 'Replay District' : 'Enter District'}
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="songshan-pill-btn songshan-pill-btn--ghost songshan-pill-btn--disabled"
            >
              Opening Soon
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
