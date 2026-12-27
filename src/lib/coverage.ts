import { BASE_SERVICES } from '@/site/data/services';

export const COVERAGE_SERVICES = [
  ...BASE_SERVICES.map(service => ({ value: service.id, label: service.title })),
  { value: 'not-sure', label: 'Not sure / multiple services' },
];

export function coverageService(value?: string) {
  return COVERAGE_SERVICES.find(service => service.value === value);
}

export function validateCoverage(input: { name: string; phone: string; email: string; service: string; insurer: string; consent: boolean }) {
  if (!input.name.trim()) return 'Please enter your full name.';
  const digits = input.phone.replace(/\D/g, '');
  if (!(digits.length === 10 || (digits.length === 11 && digits.startsWith('1')))) return 'Please enter a 10-digit phone number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return 'Please enter a valid email address.';
  if (!coverageService(input.service)) return 'Please choose a service, or Not sure / multiple services.';
  if (!input.insurer) return 'Please choose your insurance provider, or Not sure.';
  if (!input.consent) return 'Please agree to be contacted about this request.';
  return '';
}