#!/usr/bin/env node
// HWS evidence collector: a few read-only GET requests and one TLS handshake against a domain the client has authorized.
// It records raw facts with UTC timestamps. It scores nothing and replaces none of the external tests.
// usage: node collect-evidence.mjs --url https://example.com --authorized "who authorized, when" [--out docs/security/evidence/2026-01-01]
import tls from 'node:tls';
import fs from 'node:fs';
import path from 'node:path';
import { dnsChecks } from './dns-checks.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args[i + 1]; };
const url = opt('url'), who = opt('authorized'), out = opt('out');
if (!url || !who || who.length < 8) {
  console.error('usage: collect-evidence.mjs --url https://domain --authorized "who authorized this test and when" [--out dir]\nRefusing to run without the URL and a written authorization note.');
  process.exit(2);
}
let u; try { u = new URL(url); } catch { console.error('invalid URL'); process.exit(2); }
const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
const UA = 'HWS-Security-Evidence/1.0 (authorized self-check)';
const now = () => new Date().toISOString();
const get = async (target, extra = {}) => {
  try {
    const r = await fetch(target, { redirect: 'manual', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000), ...extra });
    return { status: r.status, headers: r.headers, location: r.headers.get('location'), at: now() };
  } catch (e) { return { error: String(e.cause?.code || e.message), at: now() }; }
};

const expected = {
  'strict-transport-security': (v) => /max-age=(\d+)/.test(v) && Number(v.match(/max-age=(\d+)/)[1]) >= 15552000,
  'content-security-policy': (v) => /default-src|script-src/.test(v),
  'x-content-type-options': (v) => /nosniff/i.test(v),
  'referrer-policy': (v) => v.length > 0,
  'permissions-policy': (v) => v.length > 0,
  'x-frame-options': (v) => /deny|sameorigin/i.test(v),
  'cross-origin-opener-policy': (v) => v.length > 0,
};

const result = { tool: 'hws-collect-evidence 1.1', started: now(), target: u.origin, authorized: who, checks: [] };
const add = (name, ok, detail) => result.checks.push({ name, ok, detail, at: now() });

// 1. HTTP -> HTTPS redirect
if (!local) {
  const r = await get('http://' + u.host + '/');
  if (r.error) add('http-redirects-to-https', null, 'not tested: ' + r.error);
  else add('http-redirects-to-https', r.status >= 300 && r.status < 400 && /^https:/i.test(r.location || ''), `status ${r.status}, location ${r.location}`);
}
// 2. Headers and cookies
const home = await get(u.origin + '/');
if (home.error) add('https-reachable', false, home.error);
else {
  add('https-reachable', true, `status ${home.status}`);
  for (const [h, test] of Object.entries(expected)) {
    const v = home.headers.get(h);
    add('header ' + h, v ? test(v) : false, v ? v.slice(0, 300) : 'missing');
  }
  const csp = home.headers.get('content-security-policy') || '';
  if (csp) add('csp-no-unsafe-inline-in-script-src', !/script-src[^;]*'unsafe-inline'/.test(csp) && !/(^|;)\s*default-src[^;]*'unsafe-inline'/.test(csp) || /script-src[^;]*nonce-/.test(csp), csp.slice(0, 200));
  for (const h of ['server', 'x-powered-by']) { const v = home.headers.get(h); if (v) add('header ' + h + ' exposes software', !/\d/.test(v), v); }
  const cookies = home.headers.getSetCookie ? home.headers.getSetCookie() : [];
  for (const c of cookies) {
    const name = c.split('=')[0];
    add('cookie ' + name, /;\s*secure/i.test(c) && /;\s*samesite=/i.test(c), `Secure:${/;\s*secure/i.test(c)} HttpOnly:${/;\s*httponly/i.test(c)} SameSite:${(c.match(/samesite=(\w+)/i) || [])[1] || 'none set'}`);
  }
  if (!cookies.length) add('cookies set on first response', true, 'none');
}
// 3. TLS (https only)
if (u.protocol === 'https:') {
  await new Promise((res) => {
    const s = tls.connect({ host: u.hostname, port: Number(u.port) || 443, servername: u.hostname, timeout: 15000, rejectUnauthorized: false }, () => {
      const c = s.getPeerCertificate(); const days = Math.floor((new Date(c.valid_to) - Date.now()) / 864e5);
      add('tls-certificate-valid', s.authorized, `${s.authorized ? 'trusted' : 'not trusted: ' + s.authorizationError}, issuer ${c.issuer?.O || c.issuer?.CN}, expires ${c.valid_to} (${days} days)`);
      add('tls-version', ['TLSv1.3', 'TLSv1.2'].includes(s.getProtocol()), `negotiated ${s.getProtocol()}, cipher ${s.getCipher()?.name}. Old protocol support is not tested here: use SSL Labs`);
      s.end(); res();
    });
    s.on('error', (e) => { add('tls-handshake', false, e.code || e.message); res(); });
    s.on('timeout', () => { add('tls-handshake', false, 'timeout'); s.destroy(); res(); });
  });
}
// 4. Well-known files
for (const p of ['/.well-known/security.txt', '/robots.txt', '/sitemap.xml']) {
  const r = await get(u.origin + p);
  let ok = !r.error && r.status === 200, d = r.error || `status ${r.status}`;
  if (ok && p.endsWith('security.txt')) { const t = await (await fetch(u.origin + p, { headers: { 'user-agent': UA } })).text(); ok = /^Contact:/mi.test(t) && /^Expires:/mi.test(t); d += ok ? ', Contact and Expires present' : ', missing Contact or Expires'; }
  add('file ' + p, ok, d);
}
// 5. DNS
if (!local) for (const c of await dnsChecks(u.hostname)) add(c.name, c.ok, c.detail);
result.finished = now();
const lines = [`# Evidence: ${u.origin}`, `Collected ${result.started} UTC. Authorized by: ${who}.`, 'Raw facts only. No grade is given and external tests are still required.', '', '| check | result | detail | UTC |', '|---|---|---|---|', ...result.checks.map((c) => `| ${c.name} | ${c.ok === null ? 'NOT RUN' : c.ok ? 'pass' : 'FAIL'} | ${String(c.detail).replace(/\|/g, '/')} | ${c.at} |`)];
const md = lines.join('\n');
console.log(md);
if (out) { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'collect-evidence.json'), JSON.stringify(result, null, 2)); fs.writeFileSync(path.join(out, 'collect-evidence.md'), md + '\n'); console.log('\nsaved to ' + out); }
