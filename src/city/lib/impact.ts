import type { IssueId } from '../data/stats';
import type { ImpactProgress } from '../worlds/types';

const STORAGE_KEY = 'humanverse_impact_v1';

const DEFAULT_PROGRESS: ImpactProgress = {
  exploredDistricts: [],
  completedWorlds: [],
  touchedIssues: [],
};

export function loadImpactProgress(): ImpactProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<ImpactProgress>;
    return {
      exploredDistricts: Array.isArray(parsed.exploredDistricts) ? parsed.exploredDistricts : [],
      completedWorlds: Array.isArray(parsed.completedWorlds) ? parsed.completedWorlds : [],
      touchedIssues: Array.isArray(parsed.touchedIssues) ? parsed.touchedIssues : [],
      lastCompletedWorld: parsed.lastCompletedWorld,
      lastTouchedInWorld: Array.isArray(parsed.lastTouchedInWorld) ? parsed.lastTouchedInWorld : undefined,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveImpactProgress(next: ImpactProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordDistrictExplored(id: IssueId): ImpactProgress {
  const cur = loadImpactProgress();
  if (!cur.exploredDistricts.includes(id)) {
    cur.exploredDistricts = [...cur.exploredDistricts, id];
    saveImpactProgress(cur);
  }
  return cur;
}

export function recordWorldCompleted(worldId: IssueId, touched: IssueId[]): ImpactProgress {
  const cur = loadImpactProgress();
  if (!cur.exploredDistricts.includes(worldId)) {
    cur.exploredDistricts = [...cur.exploredDistricts, worldId];
  }
  if (!cur.completedWorlds.includes(worldId)) {
    cur.completedWorlds = [...cur.completedWorlds, worldId];
  }
  const merged = new Set<IssueId>([...cur.touchedIssues, ...touched]);
  cur.touchedIssues = [...merged];
  cur.lastCompletedWorld = worldId;
  cur.lastTouchedInWorld = [...new Set(touched)];
  saveImpactProgress(cur);
  return cur;
}

export function resetImpactProgress(): ImpactProgress {
  const clean: ImpactProgress = {
    exploredDistricts: [],
    completedWorlds: [],
    touchedIssues: [],
  };
  saveImpactProgress(clean);
  return clean;
}

export function computeImpactScore(progress: ImpactProgress): {
  score: number;
  badge: string;
  nextMilestone: string;
} {
  const districtPts = progress.exploredDistricts.length * 6; // up to 48
  const worldPts = progress.completedWorlds.length * 12; // up to 36
  const dnaPts = progress.touchedIssues.length * 2; // up to 16
  const score = Math.min(100, districtPts + worldPts + dnaPts);

  let badge = 'City Observer';
  let nextMilestone = 'Explore 2 districts to earn Witness.';
  if (score >= 80) {
    badge = 'Civic Bridgebuilder';
    nextMilestone = 'All core stories and connections mapped.';
  } else if (score >= 50) {
    badge = 'System Mapper';
    nextMilestone = 'Complete remaining playable districts to reach Bridgebuilder.';
  } else if (score >= 22) {
    badge = 'Empathy Witness';
    nextMilestone = 'Finish a story and inspect Social DNA links.';
  }

  return { score, badge, nextMilestone };
}
