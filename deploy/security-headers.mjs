import assert from 'node:assert/strict';

export function nginxHeaders(conf) {
  const headers = [...conf.matchAll(/^ {4}add_header (\S+) "([^"]+)" always;$/gm)].map(([, name, value]) => [
    name,
    value,
  ]);
  assert.equal(
    headers.length,
    conf.match(/\badd_header\b/g)?.length ?? 0,
    'Every add_header must be at server level with always, because one inside a location drops the inherited ones',
  );
  return Object.fromEntries(headers);
}

export function assertSecurityHeaders(get, label) {
  const policy = new Map(
    (get('content-security-policy') ?? '').split(';').map((directive) => {
      const [name, ...sources] = directive.trim().split(/\s+/);
      return [name, sources.join(' ')];
    }),
  );
  assert.equal(policy.get('default-src'), "'none'", `${label}: default-src`);
  assert.equal(policy.get('script-src'), "'self'", `${label}: script-src`);
  assert.equal(policy.get('frame-ancestors'), "'none'", `${label}: frame-ancestors`);
  assert.equal(get('x-content-type-options'), 'nosniff', `${label}: X-Content-Type-Options`);
  assert.equal(get('x-frame-options'), 'DENY', `${label}: X-Frame-Options`);
  assert.equal(get('referrer-policy'), 'no-referrer', `${label}: Referrer-Policy`);
}
