const SUPABASE_URL = "https://yvwvidmoajgxqthwbazk.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_V7UpAIy0acWh_I4tfrB-fA_jbe47gEP";
export default async (request, context) => {
  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  let body; try { body = await request.json(); } catch { return new Response("Bad Request", { status: 400 }); }
  const session_id = String(body.session_id || ""), event_type = String(body.event_type || "");
  if (!/^[a-zA-Z0-9-]{12,80}$/.test(session_id) || !["pageview","heartbeat"].includes(event_type)) return new Response("Invalid event", { status: 400 });
  const seconds = Math.max(0, Math.min(120, Math.round(Number(body.seconds_spent) || 0))), geo = context.geo || {};
  let source_host = null;
  try { const ref = request.headers.get("referer"); if (ref) { const host = new URL(ref).hostname.toLowerCase(); if (host && !host.endsWith("cartoonintj.netlify.app")) source_host = host.slice(0,180); } } catch {}
  const ua = (request.headers.get("user-agent") || "").toLowerCase();
  const device_type = /ipad|tablet/.test(ua) ? "لوحي" : /mobile|android|iphone/.test(ua) ? "هاتف" : ua ? "حاسوب" : "غير معروف";
  const browser_type = /edg\//.test(ua) ? "Edge" : /opr\//.test(ua) ? "Opera" : /firefox\//.test(ua) ? "Firefox" : /chrome\//.test(ua) ? "Chrome" : /safari\//.test(ua) ? "Safari" : "غير معروف";
  const payload = {session_id,event_type,seconds_spent:seconds,page_path:String(body.page_path || "/").slice(0,300),country:String((typeof geo.country === "string" ? geo.country : (geo.country && (geo.country.name || geo.country.code))) || "").slice(0,100) || null,city:String(geo.city || "").slice(0,100) || null,timezone:String(geo.timezone || "").slice(0,100) || null,source_host,device_type,browser_type};
  const headers = {apikey:SUPABASE_PUBLIC_KEY,Authorization:`Bearer ${SUPABASE_PUBLIC_KEY}`,"Content-Type":"application/json",Prefer:"return=minimal"};
  let result = await fetch(`${SUPABASE_URL}/rest/v1/visitor_events`, {method:"POST",headers,body:JSON.stringify(payload)});
  if (!result.ok) { const legacy = {...payload}; delete legacy.browser_type; result = await fetch(`${SUPABASE_URL}/rest/v1/visitor_events`, {method:"POST",headers,body:JSON.stringify(legacy)}); }
  if (!result.ok) return new Response("Analytics storage unavailable", { status: 502 });
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
};
export const config = { path: "/api/visitor-track" };
