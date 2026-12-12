export const DONATE_URL = '';

export interface HelplineEntry {
  id: string;
  name: string;
  number: string;
  hours: string;
  note: string;
}

// VERIFY BEFORE LAUNCH
export const HELPLINES: HelplineEntry[] = [
  {
    id: 'childline',
    name: 'Childline India',
    number: '1098',
    hours: '24/7 Free Emergency',
    note: 'Support for children in distress, school dropout intervention, and protection.',
  },
  {
    id: 'women',
    name: 'Women Helpline',
    number: '181',
    hours: '24/7 Toll-Free',
    note: 'Emergency response, safety assistance, and counselling for women across India.',
  },
  {
    id: 'cybercrime',
    name: 'National Cyber Crime Helpline',
    number: '1930',
    hours: '24/7 Financial & Online Fraud',
    note: 'Immediate reporting for online scams, UPI fraud, and digital harassment.',
  },
  {
    id: 'telemanas',
    name: 'Tele-MANAS Mental Health',
    number: '14416',
    hours: '24/7 Confidential',
    note: 'Free national mental health helpline with multilingual counsellors.',
  },
  {
    id: 'elderline',
    name: 'Elderline (Senior Citizens)',
    number: '14567',
    hours: '8 AM – 8 PM Daily',
    note: 'Guidance on pensions, legal aid, health support, and elder care.',
  },
];
