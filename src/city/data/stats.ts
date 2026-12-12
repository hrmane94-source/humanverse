export type IssueId =
  | 'education'
  | 'digital'
  | 'elderly'
  | 'women'
  | 'mental'
  | 'poverty'
  | 'accessibility'
  | 'cybercrime';

export interface IssueStat {
  value: number | null;
  unit: string;
  claim: string;
  source: string;
  year: number;
  url: string;
}

// All values are intentionally null until verified figures (UNICEF India, UDISE+, NCRB, Census, etc.) are filled.
export const STATS: Record<IssueId, IssueStat> = {
  education: {
    value: null,
    unit: 'children in India',
    claim: 'leave school early or lack foundational learning resources every year',
    source: 'UDISE+ / UNICEF India (pending verification)',
    year: 2025,
    url: 'https://udiseplus.gov.in/',
  },
  digital: {
    value: null,
    unit: 'people in India',
    claim: 'still lack reliable personal internet access or practical digital skills',
    source: 'NFHS / Telecom & Digital Literacy Reports (pending verification)',
    year: 2025,
    url: 'https://www.mospi.gov.in/',
  },
  elderly: {
    value: null,
    unit: 'elders in India',
    claim: 'experience chronic loneliness, care gaps, or economic insecurity each year',
    source: 'LASI / HelpAge India / Census (pending verification)',
    year: 2025,
    url: 'https://www.iipsindia.ac.in/',
  },
  women: {
    value: null,
    unit: 'women in India',
    claim: 'face barriers to safe public transit, workplaces, and digital spaces',
    source: 'NCRB / NFHS Reports (pending verification)',
    year: 2025,
    url: 'https://ncrb.gov.in/',
  },
  mental: {
    value: null,
    unit: 'people in India',
    claim: 'navigate untreated mental health stress without accessible local care',
    source: 'NMHS / Tele-MANAS Reports (pending verification)',
    year: 2025,
    url: 'https://telemanas.mohfw.gov.in/',
  },
  poverty: {
    value: null,
    unit: 'households in India',
    claim: 'face income volatility and food insecurity after a single shock',
    source: 'NITI Aayog / Periodic Labour Force Survey (pending verification)',
    year: 2025,
    url: 'https://www.mospi.gov.in/',
  },
  accessibility: {
    value: null,
    unit: 'persons with disabilities in India',
    claim: 'encounter physical or digital barriers to schools, transit, and jobs',
    source: 'Census of India / DEPwD (pending verification)',
    year: 2025,
    url: 'https://depwd.gov.in/',
  },
  cybercrime: {
    value: null,
    unit: 'citizens in India',
    claim: 'report online financial fraud or digital impersonation each year',
    source: 'NCRB / I4C Cyber Crime Reports (pending verification)',
    year: 2025,
    url: 'https://cybercrime.gov.in/',
  },
};
