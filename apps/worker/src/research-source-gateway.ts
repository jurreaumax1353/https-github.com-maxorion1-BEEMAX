import { approvedWebUrl } from "./bemax/web/domain-reader.js";
import { boundedJson, retryAfterSeconds, sanitizeExternalText } from "./bemax/web/search.js";
export { WebDomainReader } from "./bemax/web/domain-reader.js";

type Env = { WEB_DOMAIN_READER?: DurableObjectNamespace; WEB_ALLOWED_DOMAINS?: string; RESEARCH_SOURCE_CATALOG?: string };
type CatalogEntry = { url:string; title:string; source:string; publishedAt:string; keywords:string[] };
const stopwords = new Set(["research","about","the","and","for","with","from","into","this","that","what","when","where","does","are"]);
const words = (value:string) => [...new Set((value.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter((item)=>!stopwords.has(item)))].slice(0,30);

/** The catalog is administrator supplied; it contains no credentials or user-provided URLs. */
function catalog(env:Env):CatalogEntry[] | null {
  if (!env.RESEARCH_SOURCE_CATALOG || env.RESEARCH_SOURCE_CATALOG.length > 65536 || !env.WEB_ALLOWED_DOMAINS) return null;
  let parsed:unknown;
  try { parsed=JSON.parse(env.RESEARCH_SOURCE_CATALOG); } catch { return null; }
  if (!Array.isArray(parsed) || parsed.length===0 || parsed.length>100) return null;
  const entries:CatalogEntry[]=[], seen=new Set<string>();
  for (const item of parsed) {
    if (!item || typeof item!=="object" || Array.isArray(item)) return null;
    const row=item as Record<string,unknown>, url=approvedWebUrl(row.url,env.WEB_ALLOWED_DOMAINS);
    if (!url || seen.has(url) || typeof row.title!=="string" || !row.title.trim() || row.title.length>200 ||
        typeof row.source!=="string" || !row.source.trim() || row.source.length>200 || typeof row.publishedAt!=="string" ||
        !Number.isFinite(Date.parse(row.publishedAt)) || Date.parse(row.publishedAt)>Date.now() ||
        !Array.isArray(row.keywords) || row.keywords.length>20 || row.keywords.some((value)=>typeof value!=="string" || !value.trim() || value.length>80)) return null;
    if (sanitizeExternalText(row.title,200).flagged || sanitizeExternalText(row.source,200).flagged ||
        row.keywords.some((value:string)=>sanitizeExternalText(value,80).flagged)) return null;
    seen.add(url); entries.push({url,title:row.title.trim(),source:row.source.trim(),publishedAt:new Date(row.publishedAt).toISOString(),keywords:row.keywords.map((value:string)=>value.trim())});
  }
  return entries;
}

/** Validate configuration before a workflow claims an execution. */
export function hasResearchCatalog(env: Env): boolean {
  return catalog(env) !== null;
}

/** Service binding for a small curated catalog, not a general web search index. */
export async function searchCuratedResearch(request:Request, env:Env, quota?:DurableObjectNamespace):Promise<Response> {
    if (new URL(request.url).pathname!=="/search" || request.method!=="POST") return Response.json({error:"Not found"},{status:404});
    let body:unknown;
    try { body=await boundedJson(new Response(request.body),2048); } catch { return Response.json({error:"Invalid request"},{status:400}); }
    if (!body || typeof body!=="object" || Array.isArray(body) || typeof (body as {query?:unknown}).query!=="string") return Response.json({error:"Invalid query"},{status:400});
    const query=(body as {query:string}).query.trim(), terms=words(query);
    if (!query || query.length>400 || terms.length===0) return Response.json({error:"Invalid query"},{status:400});
    const entries=catalog(env);
    if (!entries || !env.WEB_DOMAIN_READER) return Response.json({error:"Research source service is not configured"},{status:503});
    const ranked=entries.map((item,index)=>({item,index,score:terms.filter((term)=>words([item.title,item.source,...item.keywords].join(" ")).includes(term)).length}))
      .filter((entry)=>entry.score>0).sort((a,b)=>b.score-a.score || a.index-b.index);
    const hosts=new Set<string>();
    const selected=ranked.filter(({item})=>{const host=new URL(item.url).hostname;if(hosts.has(host))return false;hosts.add(host);return true;}).slice(0,5);
    let retryable=false, retryAfter=0;
    const results:Record<string,unknown>[]=[];
    for (const {item} of selected) {
      try {
        if (quota) {
          const reservation=await quota.get(quota.idFromName("daily-research-reader")).fetch("https://quota.internal/reserve",{method:"POST"});
          if (!reservation.ok) {
            retryable=true;
            retryAfter=Math.max(retryAfter,retryAfterSeconds(reservation.headers.get("Retry-After")) ?? 0);
            continue;
          }
        }
        const host=new URL(item.url).hostname;
        const stub=env.WEB_DOMAIN_READER.get(env.WEB_DOMAIN_READER.idFromName(host));
        const response=await stub.fetch("https://reader.internal/read",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:item.url,query})});
        if (!response.ok) { if(response.status===429 || response.status>=500) {
          retryable=true;
          retryAfter=Math.max(retryAfter,retryAfterSeconds(response.headers.get("Retry-After")) ?? 0);
        } continue; }
        const raw=await boundedJson(response,32768);
        if (!raw || typeof raw!=="object") continue;
        const page=raw as Record<string,unknown>;
        if (page.pageStatus!=="read" || typeof page.pageText!=="string" || !page.pageText.trim() || page.pageText.length>4000 ||
            typeof page.fetchedAt!=="string" || !Number.isFinite(Date.parse(page.fetchedAt)) || Date.parse(page.fetchedAt)>Date.now() ||
            typeof page.contentSha256!=="string" || !/^[a-f0-9]{64}$/.test(page.contentSha256)) continue;
        results.push({url:item.url,title:item.title,source:item.source,publishedAt:item.publishedAt,accessedAt:page.fetchedAt,
          snippet:page.pageText.slice(0,1200),pageStatus:"read",pageText:page.pageText,truncated:page.truncated===true,
          contentSha256:page.contentSha256,fetchedAt:page.fetchedAt});
      } catch { retryable=true; }
    }
    if (!results.length && retryable) return Response.json({error:"Research sources temporarily unavailable"},{status:503,headers:retryAfter ? {"Retry-After":String(retryAfter)} : undefined});
    return Response.json({results},{headers:{"Cache-Control":"no-store"}});
}

export default { fetch(request:Request, env:Env):Promise<Response> { return searchCuratedResearch(request, env); } } satisfies ExportedHandler<Env>;
