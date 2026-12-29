import { describe, expect, it } from 'vitest';
import { getCorsOrigins } from './cors';

describe('getCorsOrigins', () => {
  it('always allows the production web app and localhost', () => {
    const origins = getCorsOrigins(undefined);
    expect(origins).toContain('https://somali-app.softlinksolution.org');
    expect(origins).toContain('http://localhost:3000');
  });

  it('merges and de-duplicates extra origins from env', () => {
    const origins = getCorsOrigins(
      'https://somali-app.softlinksolution.org, https://staging.example.com,,',
    );
    expect(origins).toContain('https://staging.example.com');
    expect(
      origins.filter((o) => o === 'https://somali-app.softlinksolution.org'),
    ).toHaveLength(1);
  });
});
