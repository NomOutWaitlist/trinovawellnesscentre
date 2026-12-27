/** The six things people most often come in for, and who looks after each. Drives the figure on the home screen. */
export interface Concern {
  /** Sent with the booking request, so reception sees the same wording as before. */
  id: string;
  /** Short wording for the label beside the body. */
  label: string;
  title: string;
  description: string;
  whatWeDo: string[];
  /** Ids from PRACTITIONERS. */
  team: string[];
  bookCategory: string;
  /** Where the label sits beside the whole figure on the home screen, and the point on the body it names (centimetres). */
  callout: { side: 'left' | 'right'; top: number; text?: string; at: [number, number, number] };
}

export const CONCERNS: Concern[] = [
  {
    id: 'Sleep & Insomnia',
    label: 'Can’t sleep',
    title: 'Sleep and nervous system reset',
    description: 'Brain training for restless nighttime brainwaves, plus gentle osteopathy to ease neck and jaw tension.',
    whatWeDo: ['Train overactive nighttime brainwaves', 'Gentle craniosacral release for the head and neck', 'A drug-free plan for steadier sleep'],
    team: ['jennifer-anthony', 'vishma-lamichhane'],
    bookCategory: 'Drug-Free Brain Training',
    callout: { side: 'left', top: 3, at: [-5.5, 163, 5] },
  },
  {
    id: 'Back & Neck Pain',
    label: 'Stiff back or neck',
    title: 'Spine alignment and muscle relief',
    description: 'Gentle chiropractic adjustments and deep tissue massage to release knots and ease pressure on your joints.',
    whatWeDo: ['Find which joints are stuck and why', 'Release neck, shoulder and lower back tension', 'Custom orthotics if your feet are straining your spine'],
    team: ['dr-paulette-higgins-moncrieffe', 'seyi-oladipo'],
    bookCategory: 'Spine, Pain & Muscle Care',
    callout: { side: 'left', top: 21, text: 'Stiff back\nor neck', at: [-9, 139, -3] },
  },
  {
    id: 'Bloating & Gut Trouble',
    label: 'Bloating',
    title: '12-week gut reset',
    description: 'Step-by-step nutrition coaching to calm daily bloating and find out which foods upset your system.',
    whatWeDo: ['Identify your trigger foods', 'Settle stomach discomfort and gas', 'Body scans before and after the program'],
    team: ['michelle-ching', 'jennifer-anthony'],
    bookCategory: '12-Week Gut Reset',
    callout: { side: 'left', top: 43, at: [-3, 104, 8] },
  },
  {
    id: 'ADHD & Brain Fog',
    label: 'Can’t focus',
    title: 'Drug-free brain training',
    description: 'You sit back and watch a movie while gentle sensors help your brain practise staying calm and focused.',
    whatWeDo: ['Painless and medication-free', 'For children, teens and adults', 'See your brainwave changes on screen'],
    team: ['jennifer-anthony'],
    bookCategory: 'Drug-Free Brain Training',
    callout: { side: 'right', top: 3, at: [5.5, 165, 4] },
  },
  {
    id: 'Anxiety & Stress',
    label: 'Anxious or stressed',
    title: 'Therapy and nervous system calming',
    description: 'Confidential talk therapy, including CBT and EMDR, to break the cycle of racing thoughts and burnout.',
    whatWeDo: ['Therapists with hospital experience at CAMH', 'EMDR for painful memories', 'Practical tools for daily anxiety'],
    team: ['jennifer-anthony', 'stacy-yong'],
    bookCategory: 'Therapy & Mental Health',
    callout: { side: 'right', top: 37, text: 'Anxious or\nstressed', at: [4, 122, 9] },
  },
  {
    id: 'Car Crash / MVA Injury',
    label: 'Car accident',
    title: 'Car accident and WSIB recovery',
    description: 'Physical rehab and trauma counselling in one plan, with approved claims billed directly.',
    whatWeDo: ['Direct billing to auto insurers and WSIB', 'Whiplash, spine and soft tissue rehab', 'Support for driving anxiety and trauma'],
    team: ['stacy-yong', 'dr-paulette-higgins-moncrieffe', 'seyi-oladipo'],
    bookCategory: 'Spine, Pain & Muscle Care',
    callout: { side: 'right', top: 19, text: 'Car\naccident', at: [6, 142, 1] },
  },
];
