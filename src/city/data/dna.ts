import type { IssueId } from './stats';

export type LinkStrength = 'weak' | 'medium' | 'strong';

export interface DistrictDef {
  id: IssueId;
  name: string;
  shortName: string;
  subtitle: string;
  playable: boolean;
  worldFile?: 'education' | 'digital' | 'elderly';
  beaconColor: string;
  beaconHex: number;
  position: [number, number]; // [x, z] in city coordinates
  summary: string;
  characterName: string;
  characterRole: string;
  characterColor: string;
}

export interface DnaConnection {
  id: string;
  a: IssueId;
  b: IssueId;
  strength: LinkStrength;
  reason: string;
}

export const DNA_DISCLAIMER = 'How issues connect (illustrative, not statistics)';

export const DISTRICTS: DistrictDef[] = [
  {
    id: 'education',
    name: 'Education Inequality',
    shortName: 'Education',
    subtitle: 'Underprivileged Kids',
    playable: true,
    worldFile: 'education',
    beaconColor: '#38f6ff',
    beaconHex: 0x38f6ff,
    position: [-14, -10],
    summary: 'Walk with Asha, 13, as school fees, household chores, and missing books decide which doors open.',
    characterName: 'Asha',
    characterRole: 'Student, 13',
    characterColor: '#38f6ff',
  },
  {
    id: 'digital',
    name: 'Digital Illiteracy',
    shortName: 'Digital Divide',
    subtitle: 'Digital Divide',
    playable: true,
    worldFile: 'digital',
    beaconColor: '#48ff9b',
    beaconHex: 0x48ff9b,
    position: [12, -13],
    summary: 'Follow Ravi, 19, sharing one cracked phone across four people while portals and OTPs gatekeep basic services.',
    characterName: 'Ravi',
    characterRole: 'First-gen Learner, 19',
    characterColor: '#48ff9b',
  },
  {
    id: 'elderly',
    name: 'Elderly Neglect',
    shortName: 'Elderly Care',
    subtitle: 'Senior Isolation',
    playable: true,
    worldFile: 'elderly',
    beaconColor: '#ffbe4d',
    beaconHex: 0xffbe4d,
    position: [-17, 11],
    summary: 'Spend a week with Dadi (Kamla Devi, 72) navigating pension biometrics, empty afternoons, and steep stairs.',
    characterName: 'Dadi',
    characterRole: 'Retired Tailor, 72',
    characterColor: '#ffbe4d',
  },
  {
    id: 'women',
    name: "Women's Safety",
    shortName: "Women's Safety",
    subtitle: 'Public & Digital Safety',
    playable: false,
    beaconColor: '#ff4fd8',
    beaconHex: 0xff4fd8,
    position: [2, -2],
    summary: 'Unlit bus stops, night-shift commutes, and online harassment shape when and how women move through the city.',
    characterName: 'Meena',
    characterRole: 'Nurse, 26',
    characterColor: '#ff4fd8',
  },
  {
    id: 'mental',
    name: 'Mental Health',
    shortName: 'Mental Health',
    subtitle: 'Silent Pressure & Care',
    playable: false,
    beaconColor: '#a97bff',
    beaconHex: 0xa97bff,
    position: [17, 6],
    summary: 'Exam pressure, isolation, and financial strain remain unspoken where community support and counselling feel out of reach.',
    characterName: 'Kabir',
    characterRole: 'Delivery Rider, 23',
    characterColor: '#a97bff',
  },
  {
    id: 'poverty',
    name: 'Poverty and Food Insecurity',
    shortName: 'Poverty & Food',
    subtitle: 'Daily Wage Fragility',
    playable: false,
    beaconColor: '#ff7a45',
    beaconHex: 0xff7a45,
    position: [-3, 16],
    summary: 'One missed wage or clinic bill cascades into skipped meals, debt cycles, and pulled-out schoolbooks.',
    characterName: 'Priya',
    characterRole: 'Domestic Worker, 34',
    characterColor: '#ff7a45',
  },
  {
    id: 'accessibility',
    name: 'Accessibility for Disabled People',
    shortName: 'Accessibility',
    subtitle: 'Barriers in Design',
    playable: false,
    beaconColor: '#5cb8ff',
    beaconHex: 0x5cb8ff,
    position: [13, 17],
    summary: 'Missing ramps, unlabelled transit, and screen-reader-hostile portals turn everyday errands into obstacles.',
    characterName: 'Arjun',
    characterRole: 'Accountant, 28',
    characterColor: '#5cb8ff',
  },
  {
    id: 'cybercrime',
    name: 'Cybercrime Awareness',
    shortName: 'Cybercrime',
    subtitle: 'Scams & Digital Trust',
    playable: false,
    beaconColor: '#ff4b72',
    beaconHex: 0xff4b72,
    position: [-2, -18],
    summary: 'Fake KYC alerts, predatory loan apps, and impersonation scams target first-time smartphone users.',
    characterName: 'Kavita',
    characterRole: 'Shop Owner, 41',
    characterColor: '#ff4b72',
  },
];

export const DNA_CONNECTIONS: DnaConnection[] = [
  {
    id: 'poverty-edu',
    a: 'poverty',
    b: 'education',
    strength: 'strong',
    reason: "Families who can't afford fees pull children out of school.",
  },
  {
    id: 'poverty-mental',
    a: 'poverty',
    b: 'mental',
    strength: 'strong',
    reason: 'Money stress weighs heavily on mental health.',
  },
  {
    id: 'poverty-digital',
    a: 'poverty',
    b: 'digital',
    strength: 'strong',
    reason: 'No money for devices or mobile data.',
  },
  {
    id: 'poverty-elder',
    a: 'poverty',
    b: 'elderly',
    strength: 'medium',
    reason: 'Elders depend on thin family or pension support.',
  },
  {
    id: 'poverty-access',
    a: 'poverty',
    b: 'accessibility',
    strength: 'medium',
    reason: 'Exclusion from jobs and essential services.',
  },
  {
    id: 'edu-digital',
    a: 'education',
    b: 'digital',
    strength: 'strong',
    reason: 'Digital skills are learned in school, and many schools lack them.',
  },
  {
    id: 'edu-women',
    a: 'education',
    b: 'women',
    strength: 'strong',
    reason: 'Girls are often pulled out of school first.',
  },
  {
    id: 'edu-access',
    a: 'education',
    b: 'accessibility',
    strength: 'medium',
    reason: 'Inaccessible schools exclude disabled children.',
  },
  {
    id: 'women-mental',
    a: 'women',
    b: 'mental',
    strength: 'medium',
    reason: 'Fear and harassment wear down wellbeing.',
  },
  {
    id: 'women-cyber',
    a: 'women',
    b: 'cybercrime',
    strength: 'medium',
    reason: 'Women are targeted by online harassment and fraud.',
  },
  {
    id: 'digital-cyber',
    a: 'digital',
    b: 'cybercrime',
    strength: 'strong',
    reason: 'Low digital literacy raises exposure to scams.',
  },
  {
    id: 'elder-digital',
    a: 'elderly',
    b: 'digital',
    strength: 'strong',
    reason: 'Elders get cut off from digital public services.',
  },
  {
    id: 'elder-mental',
    a: 'elderly',
    b: 'mental',
    strength: 'strong',
    reason: 'Loneliness and social isolation.',
  },
  {
    id: 'elder-cyber',
    a: 'elderly',
    b: 'cybercrime',
    strength: 'medium',
    reason: 'Elders are targeted by KYC and pension scams.',
  },
  {
    id: 'access-mental',
    a: 'accessibility',
    b: 'mental',
    strength: 'weak',
    reason: 'Isolation and daily barriers affect wellbeing.',
  },
  {
    id: 'access-digital',
    a: 'accessibility',
    b: 'digital',
    strength: 'medium',
    reason: 'Apps and websites that are not built to be accessible.',
  },
];
