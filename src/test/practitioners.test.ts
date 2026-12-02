import { describe, expect, it } from 'vitest';
import { PRACTITIONERS } from '@/site/data/clinicData';
import yvonnePhoto from '@/assets/yvonne-farquharson.png.asset.json';
import sukhminePhoto from '@/assets/sukhmine-deol.png.asset.json';

describe('Clinic osteopath directory', () => {
  it('lists Yvonne Farquharson with her supplied photo', () => {
    const practitioner = PRACTITIONERS.find(person => person.name === 'Yvonne Farquharson');
    expect(practitioner?.imageUrl).toBe(yvonnePhoto.url);
    expect(practitioner?.department).toBe('Physical Rehab');
  });

  it('lists Sukhmine Deol as a manual osteopath with her supplied photo', () => {
    const practitioner = PRACTITIONERS.find(person => person.name === 'Sukhmine Deol');
    expect(practitioner?.role).toBe('Osteopathic Manual Practitioner');
    expect(practitioner?.imageUrl).toBe(sukhminePhoto.url);
  });
});