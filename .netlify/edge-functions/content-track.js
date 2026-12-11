const SUPABASE_URL = "https://yvwvidmoajgxqthwbazk.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_V7UpAIy0acWh_I4tfrB-fA_jbe47gEP";
export default async (request) => {
  if(request.method!=="POST")return new Response("Method Not Allowed",{status:405});
  let body;try{body=await request.json()}catch{return new Response("Bad Request",{status:400})}
  const type=String(body.content_type||""),id=String(body.content_id||"");
  if(!["show","episode","article"].includes(type)||!id||id.length>100)return new Response("Invalid event",{status:400});
  const payload={content_type:type,content_id:id,show_id:body.show_id?String(body.show_id).slice(0,100):null};
  const result=await fetch(`${SUPABASE_URL}/rest/v1/content_events`,{method:"POST",headers:{apikey:SUPABASE_PUBLIC_KEY,Authorization:`Bearer ${SUPABASE_PUBLIC_KEY}`,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(payload)});
  if(!result.ok)return new Response("Analytics storage unavailable",{status:502});
  return new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
};
export const config={path:"/api/content-track"};
