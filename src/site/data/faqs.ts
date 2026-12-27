import { CLINIC_INFO, DIRECT_BILLING_INSURERS, OSTEOPATHY_FEES } from './clinicData';

/*
 * Questions people type into Google and AI assistants, answered in full sentences that still make sense
 * when quoted alone. Every fact here already appears elsewhere on the site or was confirmed by the clinic:
 * do not add prices, credentials, results or coverage that the clinic has not confirmed.
 */
export interface Faq { q: string; a: string }

const insurers = `${DIRECT_BILLING_INSURERS.slice(0, -1).join(', ')} and ${DIRECT_BILLING_INSURERS.at(-1)}`;
const bill = `Yes. We bill most major insurers directly, including ${insurers}. How much your plan pays depends on your coverage.`;
const [first, short, long] = OSTEOPATHY_FEES;

export const CLINIC_FAQS: Faq[] = [
  { q: 'What does Trinova Wellness Centre offer?', a: 'Trinova is a multidisciplinary clinic in Brampton, Ontario. One team offers chiropractic care, osteopathy, registered massage therapy, psychotherapy, psychological assessments, BrainCore neurofeedback, nutrition coaching, custom orthotics, and rehab after car accidents and workplace injuries.' },
  { q: 'Do I need a doctor’s referral?', a: `No. You can book any service online or by calling ${CLINIC_INFO.phoneDisplay}. Some insurance plans ask for a referral before they pay you back, so check your plan.` },
  { q: 'Which insurance companies do you bill directly?', a: `We bill ${insurers} directly, along with other major insurers. We also bill auto insurers for car accident claims and WSIB for workplace injuries.` },
  { q: 'Can I have an appointment by video?', a: 'Yes, for psychotherapy, psychological consultations and nutrition coaching. Chiropractic, osteopathy, massage, orthotics, neurofeedback and body scans are in person at our Brampton clinic.' },
  { q: 'Where is the clinic, and is there parking?', a: `We are at ${CLINIC_INFO.address}, ${CLINIC_INFO.city}, ${CLINIC_INFO.province} ${CLINIC_INFO.postalCode}, about an 8-minute walk from Brampton GO. Parking on site is free, and there is an elevator to the second floor.` },
  { q: 'When are you open?', a: 'Monday to Friday from 8:30 AM to 7:30 PM and Saturday from 9:00 AM to 4:00 PM. Sunday visits are by special appointment.' },
];

/** Keyed by the ids in services.ts. The gut reset answers its questions on /programs/balance. */
export const SERVICE_FAQS: Record<string, Faq[]> = {
  chiropractic: [
    { q: 'Do I need a referral to see a chiropractor in Brampton?', a: `No. You can book with Trinova’s chiropractor online or by calling ${CLINIC_INFO.phoneDisplay}.` },
    { q: 'Who is the chiropractor at Trinova?', a: 'Dr. Paulette Higgins-Moncrieffe, D.C. She focuses on back and neck pain, joint mobility, posture and sports injuries.' },
    { q: 'How long does a chiropractic appointment take?', a: 'Plan for 45 to 60 minutes at your first visit, which includes the assessment. Follow-up visits take 15 to 30 minutes.' },
    { q: 'Can you bill my insurance for chiropractic care?', a: bill },
  ],
  osteopathy: [
    { q: 'How much does osteopathy cost in Brampton?', a: `At Trinova the first visit is $${first.price} for ${first.minutes} minutes. Follow-ups are $${short.price} for ${short.minutes} minutes or $${long.price} for ${long.minutes} minutes.` },
    { q: 'Is osteopathy covered by insurance or OHIP?', a: 'OHIP does not cover osteopathy. Many workplace plans do, and major insurers including Sun Life, Manulife, Canada Life, Green Shield and Blue Cross have paid claims for our patients. We can check your plan for free before you book.' },
    { q: 'Which osteopathic practitioners work at Trinova, and when?', a: 'Yvonne Farquharson sees patients on Mondays and Tuesdays from 12 to 7 PM. Sukhmine Deol sees patients on Wednesdays from 3:30 to 7:30 PM. Vishma Lamichhane is available on request.' },
    { q: 'What is the difference between osteopathy, chiropractic and massage?', a: 'They overlap, but osteopathy uses gentle manual techniques and looks at how the whole body moves together. If chiropractic or massage would suit you better, our team will tell you.' },
    { q: 'Do I need a referral for osteopathy?', a: 'No, you can book directly. A few insurance plans ask for a referral before they pay you back, and we will tell you if yours does.' },
  ],
  massage: [
    { q: 'Do I need a doctor’s note for massage therapy in Brampton?', a: 'You don’t need one to book at Trinova. Some employer plans ask for a referral before they pay you back for massage therapy, so check with your insurer.' },
    { q: 'Who is the massage therapist at Trinova?', a: 'Seyi Oladipo, a Registered Massage Therapist (RMT) with the College of Massage Therapists of Ontario. Seyi offers deep tissue massage, trigger point release and stretching.' },
    { q: 'How long are massage appointments?', a: 'You can book 30, 45 or 60 minutes.' },
    { q: 'Can you bill my insurance for massage therapy?', a: bill },
  ],
  psychotherapy: [
    { q: 'Can I see a Trinova therapist online?', a: 'Yes. Sessions are in person in Brampton or by secure video from anywhere in Ontario, on a phone, tablet or computer.' },
    { q: 'Who provides therapy at Trinova?', a: 'Jennifer Anthony, PhD, RP, and Stacy Yong, M.Psy, RP, are registered psychotherapists. Shanna-Kay Stephens, MSW, RSW, is a registered social worker who sees teens, adults, couples and families.' },
    { q: 'What types of therapy do you offer?', a: 'Our therapists use Cognitive Behavioural Therapy (CBT), EMDR and Cognitive Processing Therapy for trauma, Dialectical Behaviour Therapy (DBT) skills, emotion-focused therapy, and couples and family therapy.' },
    { q: 'How long is a therapy session?', a: 'Sessions are 50 minutes.' },
    { q: 'Is psychotherapy covered by insurance?', a: 'Many extended health plans cover it under psychotherapy or psychological services. Plans differ on which professionals they cover, so tell us your insurer and we can match you with the right therapist.' },
  ],
  'clinical-psychology': [
    { q: 'Who does psychological assessments at Trinova?', a: 'Dr. Bita Sharifzadeh, C.Psych, PhD, conducts psychological testing and evaluations and supervises the psychology team.' },
    { q: 'What can a psychological assessment be used for?', a: 'People come for a clearer diagnosis, for a treatment plan, or for formal documentation for insurance, workplace or legal claims.' },
    { q: 'How long does an assessment take, and can it be done by video?', a: 'Assessments take 60 to 90 minutes, in person in Brampton or by secure video.' },
  ],
  'nutrition-coaching': [
    { q: 'Who provides nutrition coaching at Trinova?', a: 'Michelle Ching, CNP, a holistic nutritionist who works with people on bloating, food sensitivities, blood sugar and daily energy.' },
    { q: 'Can I do nutrition coaching online?', a: 'Yes. You can meet in person in Brampton or by video from anywhere in Ontario.' },
    { q: 'How long are nutrition appointments?', a: 'The first consultation is 60 minutes. Follow-ups are 30 to 45 minutes.' },
    { q: 'Is nutrition coaching covered by insurance?', a: 'Some plans pay for it under nutritional counselling or a health spending account. Check that your plan covers a Certified Nutritional Practitioner (CNP), because some plans only cover registered dietitians.' },
  ],
  braincore: [
    { q: 'How many neurofeedback sessions will I need?', a: 'Most plans run 20 to 30 sessions, usually twice a week. Each session takes 30 to 45 minutes.' },
    { q: 'What happens in a BrainCore neurofeedback session?', a: 'You sit in a recliner and watch a movie while small sensors on your scalp read your brainwaves. When your brain settles into a calm, focused pattern, the picture stays clear. Nothing is put into your body, and no medication is used.' },
    { q: 'Do you offer neurofeedback for children in Brampton?', a: 'Yes. We see children, teens and adults. Families most often ask about focus, sleep and screen habits.' },
    { q: 'Can neurofeedback be done online?', a: 'No. The sensors need to be fitted in person at our clinic at Unit 204, 178 John Street, Brampton.' },
    { q: 'Is neurofeedback covered by insurance?', a: 'It is sometimes covered under psychological services or a health spending account. Ask your insurer before you start, and we can give you the details they need.' },
  ],
  esteck: [
    { q: 'What does the ES Teck scan measure?', a: 'It estimates your stress balance, heart recovery, circulation and body hydration. It is a screening, not a diagnosis, and it does not replace tests your doctor orders.' },
    { q: 'Does the ES Teck scan hurt?', a: 'No. You rest your hands and feet on smooth metal plates while two sensors touch your forehead. There are no needles or blood tests.' },
    { q: 'How long does the body scan take?', a: 'About 3 minutes. It is part of your first consultation, and your clinician explains the results during the visit.' },
  ],
  orthotics: [
    { q: 'How long do custom orthotics take?', a: 'The foot exam takes about 30 minutes, and your orthotics are ready in about 2 weeks.' },
    { q: 'Do I need a prescription for custom orthotics?', a: 'You can book an exam without one. Most employer plans ask for a doctor’s prescription before they pay for orthotics.' },
    { q: 'Do you fit compression stockings in Brampton?', a: 'Yes. We fit medical-grade compression stockings as well as custom orthotics.' },
  ],
  'mva-wsib': [
    { q: 'Do I pay for treatment after a car accident?', a: 'For approved claims we bill your auto insurer directly, so there is no out-of-pocket payment. We submit your treatment plan through HCAI for you.' },
    { q: 'Do you accept WSIB claims in Brampton?', a: 'Yes. We treat approved workplace injuries and bill WSIB directly.' },
    { q: 'What care can I get after an accident?', a: 'One plan can combine chiropractic care, registered massage therapy, osteopathy and trauma counselling. Counselling is available in person or by video.' },
  ],
};
