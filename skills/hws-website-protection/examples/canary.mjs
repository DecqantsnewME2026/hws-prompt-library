// Canary identifier and decoy endpoint for our own Pages/Workers functions.
// Grants nothing, blocks nobody, stores no IP, user agent or body.
const HOUR = 3_600_000;
const seen = new Map(); // per server instance only

async function record(request, env, project, kind, now = Date.now()) {
  const key = `${project}:${kind}`;
  if (now - (seen.get(key) ?? -Infinity) < HOUR) return null;
  seen.set(key, now);
  const url = new URL(request.url);
  const event = { project, kind, method: request.method, path: url.pathname.slice(0, 200), time: new Date(now).toISOString() };
  console.warn("hh-canary", JSON.stringify(event));
  try {
    await env.CANARY_LOG?.put(`${key}:${event.time}`, JSON.stringify(event), { expirationTtl: 90 * 24 * 3600 });
  } catch {
    // logging must never change the response
  }
  return event;
}

const presented = (request) =>
  [request.headers.get("authorization")?.replace(/^Bearer\s+/i, ""), request.headers.get("x-api-key")];

/** Call from middleware. Returns the event or null; the caller keeps serving the request as usual. */
export async function checkCanary(request, env, project, now) {
  if (!env.CANARY_TOKEN || !presented(request).includes(env.CANARY_TOKEN)) return null;
  return record(request, env, project, "token-presented", now);
}

/** Handler for a route nothing legitimate calls. Always a plain 404. */
export async function decoy(request, env, project, now) {
  const kind = env.CANARY_TOKEN && presented(request).includes(env.CANARY_TOKEN) ? "decoy-with-token" : "decoy";
  await record(request, env, project, kind, now);
  return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
}

export const resetForTests = () => seen.clear();
