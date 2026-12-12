import { useCallback, useEffect, useRef, useState } from 'react';
import { CityHud, type ActiveOverlay, type CityHudHandle } from './components/CityHud';
import { CityScene } from './components/CityScene';
import { CommunityOverlay } from './components/CommunityOverlay';
import { ControlsPanel } from './components/ControlsPanel';
import { DistrictCard } from './components/DistrictCard';
import { ImpactOverlay } from './components/ImpactOverlay';
import { SocialDnaOverlay } from './components/SocialDnaOverlay';
import { SupportOverlay } from './components/SupportOverlay';
import { WorldPlayer } from './components/WorldPlayer';
import { DISTRICTS } from './data/dna';
import type { IssueId } from './data/stats';
import {
  loadImpactProgress,
  recordDistrictExplored,
  recordWorldCompleted,
  resetImpactProgress,
} from './lib/impact';
import type { QualityMode } from './three/buildCityScene';
import type { ImpactProgress } from './worlds/types';

function detectPrefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function CityApp() {
  const hudRef = useRef<CityHudHandle | null>(null);

  const [isDay, setIsDay] = useState(false);
  const [transit, setTransit] = useState(true);
  const [showData, setShowData] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(detectPrefersReducedMotion);
  const [qualityMode, setQualityMode] = useState<QualityMode>('auto');
  const [effectiveQuality, setEffectiveQuality] = useState<'high' | 'low'>('high');
  const [webglSupported, setWebglSupported] = useState(true);

  const [hoveredDistrict, setHoveredDistrict] = useState<IssueId | null>(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState<IssueId | null>(null);
  const [activeWorldId, setActiveWorldId] = useState<IssueId | null>(null);
  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>(null);
  const [dnaFocusId, setDnaFocusId] = useState<IssueId | null>(null);

  const [flyRequest, setFlyRequest] = useState<{ id: IssueId; seq: number } | null>(null);
  const [resetSeq, setResetSeq] = useState(0);
  const [impact, setImpact] = useState<ImpactProgress>(() => loadImpactProgress());

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activeWorldId) {
        setActiveWorldId(null);
      } else if (selectedDistrictId) {
        setSelectedDistrictId(null);
      } else if (activeOverlay) {
        setActiveOverlay(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeOverlay, activeWorldId, selectedDistrictId]);

  const handleSelectDistrict = useCallback((id: IssueId) => {
    setActiveOverlay(null);
    setActiveWorldId(null);
    setSelectedDistrictId(id);
    setFlyRequest((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
    setImpact(recordDistrictExplored(id));
  }, []);

  const handleProjectLabels = useCallback(
    (projected: Record<IssueId, { x: number; y: number; visible: boolean }>) => {
      hudRef.current?.updateProjectedLabels(projected);
    },
    [],
  );

  const handleEnterWorld = (id: IssueId) => {
    setSelectedDistrictId(null);
    setActiveOverlay(null);
    setActiveWorldId(id);
  };

  const handleOpenDna = useCallback((focusId?: IssueId | null) => {
    setSelectedDistrictId(null);
    setActiveWorldId(null);
    setDnaFocusId(focusId ?? null);
    setActiveOverlay('dna');
  }, []);

  const handleWorldComplete = (worldId: IssueId, touchedIssues: IssueId[]) => {
    setImpact(recordWorldCompleted(worldId, touchedIssues));
  };

  const handleResetImpact = () => {
    setImpact(resetImpactProgress());
  };

  const selectedDistrict = selectedDistrictId
    ? DISTRICTS.find((d) => d.id === selectedDistrictId) ?? null
    : null;

  const isScenePaused = Boolean(activeWorldId || selectedDistrict || activeOverlay);

  return (
    <div className={`city-root ${isDay ? 'is-day' : ''}`}>
      <CityScene
        isDay={isDay}
        transit={transit}
        paused={isScenePaused}
        reducedMotion={reducedMotion}
        qualityMode={qualityMode}
        socialDnaOpen={activeOverlay === 'dna'}
        hoveredDistrict={hoveredDistrict}
        flyRequest={flyRequest}
        resetSeq={resetSeq}
        onSelectDistrict={handleSelectDistrict}
        onHoverDistrict={setHoveredDistrict}
        onOpenSocialDna={() => handleOpenDna(null)}
        onProjectLabels={handleProjectLabels}
        onQualityChange={setEffectiveQuality}
        onWebglSupported={setWebglSupported}
      />

      <CityHud
        ref={hudRef}
        webglSupported={webglSupported}
        isDay={isDay}
        transit={transit}
        showData={showData}
        exploredDistricts={impact.exploredDistricts}
        hoveredDistrict={hoveredDistrict}
        activeOverlay={activeOverlay}
        onToggleShowData={() => setShowData((v) => !v)}
        onToggleDay={() => setIsDay((v) => !v)}
        onToggleTransit={() => setTransit((v) => !v)}
        onToggleOverlay={(next) => {
          setDnaFocusId(null);
          setSelectedDistrictId(null);
          setActiveOverlay(next);
        }}
        onHoverDistrict={setHoveredDistrict}
        onSelectDistrict={handleSelectDistrict}
      />

      {selectedDistrict && !activeWorldId && (
        <DistrictCard
          district={selectedDistrict}
          isCompleted={impact.completedWorlds.includes(selectedDistrict.id)}
          onEnterWorld={handleEnterWorld}
          onOpenDna={(id) => handleOpenDna(id)}
          onClose={() => setSelectedDistrictId(null)}
        />
      )}

      {activeWorldId && (
        <WorldPlayer
          worldId={activeWorldId}
          onComplete={handleWorldComplete}
          onOpenDna={(id) => handleOpenDna(id)}
          onOpenSupport={() => {
            setActiveWorldId(null);
            setActiveOverlay('support');
          }}
          onExit={() => setActiveWorldId(null)}
        />
      )}

      {activeOverlay === 'controls' && (
        <ControlsPanel
          qualityMode={qualityMode}
          effectiveQuality={effectiveQuality}
          reducedMotion={reducedMotion}
          onChangeQuality={setQualityMode}
          onToggleReducedMotion={() => setReducedMotion((v) => !v)}
          onResetCamera={() => setResetSeq((s) => s + 1)}
          onClose={() => setActiveOverlay(null)}
        />
      )}

      {activeOverlay === 'dna' && (
        <SocialDnaOverlay
          initialFocusId={dnaFocusId}
          impact={impact}
          reducedMotion={reducedMotion}
          onJumpToDistrict={(id) => handleSelectDistrict(id)}
          onClose={() => setActiveOverlay(null)}
        />
      )}

      {activeOverlay === 'impact' && (
        <ImpactOverlay
          impact={impact}
          onReset={handleResetImpact}
          onClose={() => setActiveOverlay(null)}
        />
      )}

      {activeOverlay === 'community' && (
        <CommunityOverlay onClose={() => setActiveOverlay(null)} />
      )}

      {activeOverlay === 'support' && (
        <SupportOverlay onClose={() => setActiveOverlay(null)} />
      )}
    </div>
  );
}
