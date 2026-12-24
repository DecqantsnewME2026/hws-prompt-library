// Read-only DNS lookups for the evidence collector: CAA, and SPF and DMARC when the domain receives mail.
// DKIM (needs the selector) and DNSSEC are not checked here.
import { promises as dns } from 'node:dns';

const none = (e) => (['ENODATA', 'ENOTFOUND'].includes(e.code) ? [] : null);

export async function dnsChecks(hostname, resolver = dns) {
  const domain = hostname.replace(/^www\./, '');
  const ask = async (method, name) => resolver[method](name).catch(none);
  const [caa, mx, txt, dmarc] = await Promise.all([
    ask('resolveCaa', domain), ask('resolveMx', domain), ask('resolveTxt', domain), ask('resolveTxt', `_dmarc.${domain}`),
  ]);
  const record = (answer, start) => answer?.map((parts) => parts.join('')).find((v) => v.toLowerCase().startsWith(start));
  const check = (name, answer, found, missing) => ({
    name: `dns ${name}`,
    ok: answer === null ? null : Boolean(found),
    detail: answer === null ? 'not tested: DNS lookup failed' : found || missing,
  });
  const results = [check('CAA', caa, caa?.length ? `${caa.length} record(s)` : '', `no CAA record on ${domain}`)];
  if (mx?.length === 0) return [...results, { name: 'dns mail records', ok: null, detail: `no MX on ${domain}: SPF and DMARC not evaluated` }];
  return [
    ...results,
    check('SPF', txt, record(txt, 'v=spf1'), 'no SPF record'),
    check('DMARC', dmarc, record(dmarc, 'v=dmarc1'), 'no DMARC record'),
  ];
}
