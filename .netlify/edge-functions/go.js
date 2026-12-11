// /api/go?e=<episode_id>
// Creates a ShrtFly redirect for an episode; if unavailable, safely redirects to its original URL.
const SUPABASE_URL = "https://yvwvidmoajgxqthwbazk.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_V7UpAIy0acWh_I4tfrB-fA_jbe47gEP";
const SKIP_HOSTS = ["crunchyroll.com", "osnplus.com", "youtube.com", "youtu.be", "netflix.com", "shahid.net", "shrtfly.com"];
const cache = new Map();
const TTL = 6 * 60 * 60 * 1000;
const hostSkipped = (host) => SKIP_HOSTS.some((domain) => host === domain || host.endsWith("." + domain));
const redirect = (url) => new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
export default async (request) => {
  const id = new URL(request.url).searchParams.get("e") || "";
  if (!/^[0-9a-zA-Z-]{1,64}$/.test(id)) return new Response("Bad Request", { status: 400 });
  let target;
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/episodes?id=eq.${encodeURIComponent(id)}&select=url&limit=1`, { headers: { apikey: SUPABASE_PUBLIC_KEY, Authorization: `Bearer ${SUPABASE_PUBLIC_KEY}` } });
    const rows = response.ok ? await response.json() : [];
    target = rows[0]?.url;
  } catch (_) {}
  let parsed;
  try { parsed = new URL(String(target)); } catch (_) { return new Response("Not found", { status: 404 }); }
  if (!["http:", "https:"].includes(parsed.protocol)) return new Response("Not found", { status: 404 });
  const key = Netlify.env.get("SHRTFLY_API_KEY") || "";
  if (!key || hostSkipped(parsed.hostname.toLowerCase())) return redirect(parsed.href);
  const cached = cache.get(id);
  if (cached && cached.source === parsed.href && Date.now() - cached.at < TTL) return redirect(cached.url);
  try {
    const api = `https://shrtfly.com/api?api=${encodeURIComponent(key)}&url=${encodeURIComponent(parsed.href)}`;
    const response = await fetch(api, { signal: AbortSignal.timeout(5000) });
    const data = await response.json();
    const short = data?.status === "success" && data.shortenedUrl ? new URL(data.shortenedUrl) : null;
    if (short && short.protocol === "https:") { cache.set(id, { url: short.href, source: parsed.href, at: Date.now() }); return redirect(short.href); }
  } catch (_) {}
  return redirect(parsed.href);
};
export const config = { path: "/api/go" };
