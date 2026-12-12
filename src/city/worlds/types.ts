import type { IssueId } from '../data/stats';

export interface WorldMeters {
  hope: number;
  learning: number;
  health: number;
  money: number;
}

export interface ChoiceOption {
  id: string;
  label: string;
  locked: boolean;
  barrier?: string;
  effects: WorldMeters;
  touches: IssueId[];
  next: string;
}

export interface SceneNode {
  id: string;
  dayLabel: string;
  title: string;
  text: string;
  choices: ChoiceOption[];
}

export interface WorldData {
  id: IssueId;
  title: string;
  districtLabel: string;
  character: {
    name: string;
    age: number;
    bio: string;
    initialMeters: WorldMeters;
  };
  scenes: SceneNode[];
  ending: {
    headline: string;
    reflection: string;
  };
}

export interface PlayStepRecord {
  sceneTitle: string;
  choiceLabel: string;
  touches: IssueId[];
}

export interface ImpactProgress {
  exploredDistricts: IssueId[];
  completedWorlds: IssueId[];
  touchedIssues: IssueId[];
  lastCompletedWorld?: IssueId;
  lastTouchedInWorld?: IssueId[];
}
