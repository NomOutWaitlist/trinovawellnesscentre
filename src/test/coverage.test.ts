import { describe, expect, it } from 'vitest';
import { BASE_SERVICES } from '@/site/data/services';
import { COVERAGE_SERVICES, coverageService, validateCoverage } from '@/lib/coverage';

const valid = { name: 'Test Visitor', phone: '9055550123', email: 'test@example.com', service: 'massage', insurer: 'Not sure', consent: true };

describe('All-service coverage requests', () => {
  it('supports every clinic service, not only osteopathy', () => {
    for (const service of BASE_SERVICES) {
      expect(coverageService(service.id)?.label).toBe(service.title);
      expect(validateCoverage({ ...valid, service: service.id })).toBe('');
    }
    expect(COVERAGE_SERVICES).toContainEqual({ value: 'not-sure', label: 'Not sure / multiple services' });
  });
  it('does not silently turn an unknown service into osteopathy', () => {
    expect(coverageService('unknown')).toBeUndefined();
    expect(validateCoverage({ ...valid, service: 'unknown' })).toContain('choose a service');
  });
  it('requires contact permission before submission', () => {
    expect(validateCoverage({ ...valid, consent: false })).toContain('agree to be contacted');
  });
  it('requires valid contact details', () => {
    expect(validateCoverage({ ...valid, email: 'test@' })).toContain('valid email');
    expect(validateCoverage({ ...valid, phone: '123' })).toContain('10-digit');
    expect(validateCoverage({ ...valid, phone: '+1 (905) 555-0123' })).toBe('');
  });
});