import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dnsChecks } from './dns-checks.mjs';

const fail = (code) => async () => { throw Object.assign(new Error(code), { code }); };
const by = (checks) => Object.fromEntries(checks.map((c) => [c.name, c.ok]));

test('reports present and missing records on the bare domain', async () => {
  const asked = [];
  const resolver = {
    resolveCaa: fail('ENODATA'),
    resolveMx: async () => [{ exchange: 'mx.test' }],
    resolveTxt: async (name) => { asked.push(name); return name.startsWith('_dmarc') ? [['v=DMARC1; p=none']] : [['v=spf1 -all']]; },
  };
  assert.deepEqual(by(await dnsChecks('www.site.test', resolver)), { 'dns CAA': false, 'dns SPF': true, 'dns DMARC': true });
  assert.deepEqual(asked, ['site.test', '_dmarc.site.test']);
});

test('a failed lookup is not tested, never a fail; no MX skips mail records', async () => {
  const resolver = { resolveCaa: fail('ETIMEOUT'), resolveMx: fail('ENODATA'), resolveTxt: fail('ENODATA') };
  assert.deepEqual(by(await dnsChecks('site.test', resolver)), { 'dns CAA': null, 'dns mail records': null });
});
