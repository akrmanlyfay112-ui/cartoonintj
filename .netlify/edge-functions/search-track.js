const SUPABASE_URL = "https://yvwvidmoajgxqthwbazk.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_V7UpAIy0acWh_I4tfrB-fA_jbe47gEP";
export default async (request) => {
  if (request.method !== "POST") return new Response("Method Not Allowed", {status:405});
  let body; try { body = await request.json(); } catch { return new Response("Bad Request", {status:400}); }
  const session_id=String(body.session_id||""), term=String(body.term||"").replace(/\s+/g," ").trim().slice(0,80);
  if(!/^[a-zA-Z0-9-]{12,80}$/.test(session_id)||term.length<2||/@|\d{8,}/.test(term)) return new Response("Invalid event",{status:400});
  const result=await fetch(`${SUPABASE_URL}/rest/v1/search_events`,{method:"POST",headers:{apikey:SUPABASE_PUBLIC_KEY,Authorization:`Bearer ${SUPABASE_PUBLIC_KEY}`,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({session_id,search_term:term})});
  if(!result.ok)return new Response("Analytics storage unavailable",{status:502});
  return new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
};
export const config={path:"/api/search-track"};
