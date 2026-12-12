import { useEffect, useRef } from 'react';
import type { IssueId } from '../data/stats';
import { isWebGLAvailable, mountCityScene, type CitySceneHandle, type QualityMode } from '../three/buildCityScene';

interface CitySceneProps {
  isDay: boolean;
  transit: boolean;
  paused: boolean;
  reducedMotion: boolean;
  qualityMode: QualityMode;
  socialDnaOpen: boolean;
  hoveredDistrict: IssueId | null;
  flyRequest: { id: IssueId; seq: number } | null;
  resetSeq: number;
  onSelectDistrict: (id: IssueId) => void;
  onHoverDistrict: (id: IssueId | null) => void;
  onOpenSocialDna: () => void;
  onProjectLabels: (projected: Record<IssueId, { x: number; y: number; visible: boolean }>) => void;
  onQualityChange: (effective: 'high' | 'low') => void;
  onWebglSupported: (supported: boolean) => void;
}

export function CityScene({
  isDay,
  transit,
  paused,
  reducedMotion,
  qualityMode,
  socialDnaOpen,
  hoveredDistrict,
  flyRequest,
  resetSeq,
  onSelectDistrict,
  onHoverDistrict,
  onOpenSocialDna,
  onProjectLabels,
  onQualityChange,
  onWebglSupported,
}: CitySceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<CitySceneHandle | null>(null);

  const callbacksRef = useRef({
    onSelectDistrict,
    onHoverDistrict,
    onOpenSocialDna,
    onProjectLabels,
    onQualityChange,
    onWebglSupported,
  });
  callbacksRef.current = {
    onSelectDistrict,
    onHoverDistrict,
    onOpenSocialDna,
    onProjectLabels,
    onQualityChange,
    onWebglSupported,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      callbacksRef.current.onWebglSupported(false);
      return;
    }
    callbacksRef.current.onWebglSupported(true);

    const handle = mountCityScene(
      container,
      { isDay, transit, reducedMotion, qualityMode, socialDnaOpen },
      {
        onSelectDistrict: (id) => callbacksRef.current.onSelectDistrict(id),
        onHoverDistrict: (id) => callbacksRef.current.onHoverDistrict(id),
        onOpenSocialDna: () => callbacksRef.current.onOpenSocialDna(),
        onProjectLabels: (p) => callbacksRef.current.onProjectLabels(p),
        onQualityChange: (eff) => callbacksRef.current.onQualityChange(eff),
        onWebglLost: (lost) => {
          if (lost) callbacksRef.current.onWebglSupported(false);
        },
      },
    );
    handleRef.current = handle;

    return () => {
      handle.dispose();
      handleRef.current = null;
    };
    // Mount WebGL canvas once per lifecycle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    handleRef.current?.setDayMode(isDay);
  }, [isDay]);

  useEffect(() => {
    handleRef.current?.setTransit(transit);
  }, [transit]);

  useEffect(() => {
    handleRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    handleRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    handleRef.current?.setQualityMode(qualityMode);
  }, [qualityMode]);

  useEffect(() => {
    handleRef.current?.setSocialDnaOpen(socialDnaOpen);
  }, [socialDnaOpen]);

  useEffect(() => {
    handleRef.current?.setHoveredDistrict(hoveredDistrict);
  }, [hoveredDistrict]);

  useEffect(() => {
    if (flyRequest) {
      handleRef.current?.flyToDistrict(flyRequest.id);
    }
  }, [flyRequest]);

  useEffect(() => {
    if (resetSeq > 0) {
      handleRef.current?.resetView();
    }
  }, [resetSeq]);

  return <div ref={mountRef} className="city-canvas-mount" aria-hidden="true" />;
}
