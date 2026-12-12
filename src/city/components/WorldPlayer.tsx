import { useMemo, useState } from 'react';
import { DONATE_URL, HELPLINES } from '../config';
import { DISTRICTS } from '../data/dna';
import { STATS, type IssueId } from '../data/stats';
import { requestAnotherDay, type BonusSceneResult } from '../lib/anotherDay';
import educationRaw from '../worlds/education.json';
import digitalRaw from '../worlds/digital.json';
import elderlyRaw from '../worlds/elderly.json';
import type { ChoiceOption, PlayStepRecord, WorldData, WorldMeters } from '../worlds/types';

const WORLDS: Partial<Record<IssueId, WorldData>> = {
  education: educationRaw as WorldData,
  digital: digitalRaw as WorldData,
  elderly: elderlyRaw as WorldData,
};

function clampMeter(v: number): number {
  return Math.max(0, Math.min(100, v));
}

interface WorldPlayerProps {
  worldId: IssueId;
  onComplete: (worldId: IssueId, touchedIssues: IssueId[]) => void;
  onOpenDna: (focusId: IssueId) => void;
  onOpenSupport: () => void;
  onExit: () => void;
}

export function WorldPlayer({
  worldId,
  onComplete,
  onOpenDna,
  onOpenSupport,
  onExit,
}: WorldPlayerProps) {
  const world = WORLDS[worldId];

  const [sceneIndex, setSceneIndex] = useState(0);
  const [meters, setMeters] = useState<WorldMeters>(() =>
    world
      ? { ...world.character.initialMeters }
      : { hope: 50, learning: 50, health: 50, money: 50 },
  );
  const [history, setHistory] = useState<PlayStepRecord[]>([]);
  const [touched, setTouched] = useState<IssueId[]>([]);
  const [barrierNotice, setBarrierNotice] = useState<string | null>(null);
  const [endingBeat, setEndingBeat] = useState<0 | 1 | 2 | 3>(0); // 0 = playing, 1 = recap, 2 = stat, 3 = action
  const [bonusAvailable, setBonusAvailable] = useState(true);
  const [bonusLoading, setBonusLoading] = useState(false);
  const [bonusScene, setBonusScene] = useState<BonusSceneResult | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const uniqueTouched = useMemo(() => [...new Set(touched)], [touched]);

  if (!world) {
    return null;
  }

  const currentScene = world.scenes[sceneIndex];

  const handleChoice = (choice: ChoiceOption) => {
    if (choice.locked) {
      setBarrierNotice(choice.barrier || 'This path is blocked by structural barriers outside the character’s control.');
      return;
    }

    setBarrierNotice(null);
    setBonusScene(null);

    const nextMeters: WorldMeters = {
      hope: clampMeter(meters.hope + choice.effects.hope),
      learning: clampMeter(meters.learning + choice.effects.learning),
      health: clampMeter(meters.health + choice.effects.health),
      money: clampMeter(meters.money + choice.effects.money),
    };
    setMeters(nextMeters);

    const nextHistory: PlayStepRecord[] = [
      ...history,
      {
        sceneTitle: currentScene.title,
        choiceLabel: choice.label,
        touches: choice.touches,
      },
    ];
    setHistory(nextHistory);

    const nextTouched = [...new Set<IssueId>([...touched, ...choice.touches])];
    setTouched(nextTouched);

    if (choice.next === 'end' || sceneIndex + 1 >= world.scenes.length) {
      onComplete(world.id, nextTouched);
      setEndingBeat(1);
    } else {
      const targetIdx = world.scenes.findIndex((s) => s.id === choice.next);
      setSceneIndex(targetIdx >= 0 ? targetIdx : sceneIndex + 1);
    }
  };

  const handleAnotherDay = async () => {
    if (!currentScene || bonusLoading) return;
    setBonusLoading(true);
    const res = await requestAnotherDay({
      worldId: world.id,
      worldTitle: world.title,
      characterName: world.character.name,
      sceneTitle: currentScene.title,
      sceneText: currentScene.text,
    });
    setBonusLoading(false);
    if (!res) {
      // Endpoint not configured or offline — hide cleanly without breaking the story
      setBonusAvailable(false);
      return;
    }
    setBonusScene(res);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `I just walked through ${world.character.name}'s week in "${world.title}" on The Humanverse.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'The Humanverse', text: shareText, url: shareUrl });
        setShareNote('Shared.');
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        setShareNote('Link copied to clipboard.');
        return;
      }
      setShareNote('Copy this page link from your browser bar to share.');
    } catch {
      setShareNote('Share cancelled.');
    }
  };

  const stat = STATS[world.id];
  const statStatement =
    stat.value === null
      ? `Verified figure coming soon — ${stat.unit} ${stat.claim}.`
      : `${stat.value.toLocaleString()} ${stat.unit} ${stat.claim}.`;

  const meterDefs: Array<{ key: keyof WorldMeters; label: string; color: string }> = [
    { key: 'hope', label: 'Hope', color: '#ff57c8' },
    { key: 'learning', label: 'Learning', color: '#3cf4ff' },
    { key: 'health', label: 'Health', color: '#45ff9e' },
    { key: 'money', label: 'Money', color: '#ffbe4d' },
  ];

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label={world.title}>
      <div className="world-shell">
        <button type="button" className="songshan-close" onClick={onExit} aria-label="Return to city">
          ×
        </button>

        <div className="world-header">
          <div>
            <div className="songshan-kicker">{world.districtLabel}</div>
            <h2 className="songshan-title">{world.title}</h2>
            <div className="world-character-meta">
              Playing as {world.character.name}, {world.character.age} · {world.character.bio}
            </div>
          </div>
        </div>

        {/* Four soft meters */}
        <div className="meters-grid" aria-label="Wellbeing meters">
          {meterDefs.map((m) => (
            <div key={m.key} className="meter-box">
              <div className="meter-head">
                <span>{m.label}</span>
                <span>{meters[m.key]}</span>
              </div>
              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{ width: `${meters[m.key]}%`, background: m.color }}
                />
              </div>
            </div>
          ))}
        </div>

        {endingBeat === 0 && currentScene && (
          <>
            <div className="scene-card">
              <div className="scene-day">
                Scene {sceneIndex + 1} of {world.scenes.length} · {currentScene.dayLabel}
              </div>
              <h3 className="scene-title">{currentScene.title}</h3>
              <p className="scene-text">{currentScene.text}</p>

              {bonusScene && (
                <div className="stat-callout-box" style={{ marginTop: 16, marginBottom: 4 }}>
                  <div className="scene-day">{bonusScene.dayLabel}</div>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>{bonusScene.title}</div>
                  <div style={{ fontSize: 14, lineHeight: 1.55 }}>{bonusScene.text}</div>
                </div>
              )}

              <div className="choices-stack">
                {currentScene.choices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    className={`choice-btn ${choice.locked ? 'is-locked' : ''}`}
                    onClick={() => handleChoice(choice)}
                  >
                    <span>{choice.label}</span>
                    {choice.locked ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontFamily: 'var(--hv-font-mono)', color: '#ffd37d', whiteSpace: 'nowrap' }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <rect x="3" y="11" width="18" height="11" rx="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        LOCKED
                      </span>
                    ) : (
                      <span style={{ color: 'var(--hv-cyan)', fontFamily: 'var(--hv-font-mono)', fontSize: 12 }}>→</span>
                    )}
                  </button>
                ))}
              </div>

              {barrierNotice && (
                <div className="barrier-banner" role="status">
                  <strong>Why this option is locked:</strong> {barrierNotice}
                </div>
              )}
            </div>

            <div className="world-bonus-row">
              {bonusAvailable ? (
                <button
                  type="button"
                  className="hud-cyan-btn"
                  disabled={bonusLoading}
                  onClick={handleAnotherDay}
                >
                  {bonusLoading ? 'Loading reflection...' : 'Another day (Bonus)'}
                </button>
              ) : (
                <span style={{ fontSize: 12, color: 'var(--hv-muted)' }} />
              )}

              <button type="button" className="hud-cyan-btn" onClick={onExit}>
                Back to City Map
              </button>
            </div>
          </>
        )}

        {/* BEAT 1: RECAP */}
        {endingBeat === 1 && (
          <div className="ending-beat">
            <div className="songshan-kicker">Ending · Beat 1 of 3 · Week Recap</div>
            <h3 className="scene-title" style={{ marginBottom: 8 }}>{world.ending.headline}</h3>
            <p className="scene-text">{world.ending.reflection}</p>

            <div className="songshan-tile" style={{ marginTop: 16 }}>
              <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 11, color: 'var(--hv-cyan)', marginBottom: 8 }}>
                YOUR CHOICES THIS WEEK
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5, color: 'rgba(245, 240, 255, 0.9)' }}>
                {history.map((step, i) => (
                  <div key={i}>
                    <strong>{i + 1}. {step.sceneTitle}:</strong> {step.choiceLabel}
                  </div>
                ))}
              </div>
            </div>

            {uniqueTouched.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontFamily: 'var(--hv-font-mono)', fontSize: 10.5, color: '#ffc3ef', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Connected Issues Touched Along Your Path
                </div>
                <div className="dna-chip-list">
                  {uniqueTouched.map((id) => {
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
              <button type="button" className="songshan-pill-btn" onClick={() => setEndingBeat(2)}>
                Next: The Wider Picture →
              </button>
            </div>
          </div>
        )}

        {/* BEAT 2: FULL-SCREEN STAT */}
        {endingBeat === 2 && (
          <div className="ending-beat">
            <div className="songshan-kicker">Ending · Beat 2 of 3 · Across India</div>
            <div className="ending-stat-hero">
              <p className="ending-stat-big">{statStatement}</p>
              <div className="stat-callout-meta">
                Source: {stat.source} ({stat.year}) ·{' '}
                <a href={stat.url} target="_blank" rel="noreferrer">
                  View official reference
                </a>
              </div>
            </div>
            <p className="scene-text" style={{ color: 'var(--hv-muted)' }}>
              One character’s story lasts six days; real households navigate these overlapping barriers all year round.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22 }}>
              <button type="button" className="songshan-pill-btn songshan-pill-btn--ghost" onClick={() => setEndingBeat(1)}>
                ← Back
              </button>
              <button type="button" className="songshan-pill-btn" onClick={() => setEndingBeat(3)}>
                Next: Take Action →
              </button>
            </div>
          </div>
        )}

        {/* BEAT 3: ACTION PANEL */}
        {endingBeat === 3 && (
          <div className="ending-beat">
            <div className="songshan-kicker">Ending · Beat 3 of 3 · Act &amp; Connect</div>
            <h3 className="scene-title" style={{ marginBottom: 8 }}>Carry This Story Forward</h3>
            <p className="scene-text" style={{ color: 'var(--hv-muted)' }}>
              Support grassroots work, share this district with friends, or explore how {world.title} links to other challenges in Social DNA.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
              {DONATE_URL ? (
                <a href={DONATE_URL} target="_blank" rel="noreferrer" className="songshan-pill-btn">
                  Donate
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="songshan-pill-btn songshan-pill-btn--ghost songshan-pill-btn--disabled"
                >
                  Donation link coming soon
                </button>
              )}

              <button type="button" className="songshan-pill-btn" onClick={handleShare}>
                Share Story
              </button>

              <button
                type="button"
                className="songshan-pill-btn songshan-pill-btn--ghost"
                onClick={() => onOpenDna(world.id)}
              >
                See Links in Social DNA
              </button>

              <button
                type="button"
                className="songshan-pill-btn songshan-pill-btn--ghost"
                onClick={onExit}
              >
                Visit Another District
              </button>
            </div>

            {shareNote && (
              <div style={{ marginTop: 12, fontFamily: 'var(--hv-font-mono)', fontSize: 12, color: 'var(--hv-cyan)' }}>
                {shareNote}
              </div>
            )}
          </div>
        )}

        {/* Persistent helpline strip */}
        <div className="helpline-strip">
          <span>
            Need support? {HELPLINES.slice(0, 3).map((h) => `${h.name.split(' ')[0]} ${h.number}`).join(' · ')}
          </span>
          <button type="button" className="hud-cyan-btn" style={{ padding: '4px 10px', fontSize: 10 }} onClick={onOpenSupport}>
            All Helplines
          </button>
        </div>
      </div>
    </div>
  );
}
