import { describe, expect, it } from "vitest";
import gateway from "../src/research-source-gateway";
import { BoundResearchSourceAdapter } from "../src/research-source";
import { searchWeb } from "../src/bemax/web/search";
import type { Env } from "../src/types";
import { withEmbeddedResearchSource } from "../src/embedded-research-source";

const time=new Date(Date.now()-60_000).toISOString();
const entries=[
  {url:"https://agency.gov/sports",title:"New York sports wagering",source:"Synthetic agency",publishedAt:time,keywords:["sportsbook","regulations"]},
  {url:"https://agency.gov/other",title:"Additional sports regulations",source:"Synthetic agency",publishedAt:time,keywords:["sportsbook"]},
  {url:"https://records.gov/rules",title:"New York sportsbook rules",source:"Synthetic office",publishedAt:time,keywords:["sportsbook","regulations"]},
];
function setup(status=200, retryAfter?: string) {
  const calls:string[]=[];
  const reader={idFromName:(host:string)=>host,get:(host:string)=>({fetch:async (_url:string,init:RequestInit)=>{
    const data=JSON.parse(init.body as string);calls.push(data.url);
    if(status!==200) return Response.json({error:"retry"},{status,headers:retryAfter ? {"Retry-After":retryAfter} : undefined});
    return Response.json({pageStatus:"read",pageText:`Synthetic verified excerpt from ${host}.`,contentSha256:"a".repeat(64),fetchedAt:new Date().toISOString()});
  }})} as unknown as DurableObjectNamespace;
  const env={WEB_DOMAIN_READER:reader,WEB_ALLOWED_DOMAINS:"agency.gov,records.gov",RESEARCH_SOURCE_CATALOG:JSON.stringify(entries)};
  const binding={fetch:(url:string,init:RequestInit)=>gateway.fetch(new Request(url,init),env)} as unknown as Fetcher;
  return {env,binding,calls};
}
const request=(query:string)=>new Request("https://research-source.internal/search",{method:"POST",body:JSON.stringify({query})});

describe("curated non-Brave research source",()=>{
  it("keeps a configured external source authoritative and the embedded source opt-in",()=>{
    const {env,binding}=setup();
    const configured={...env,DB:{} as D1Database,BROWSER:{} as Pick<BrowserRun,"quickAction">,
      RESEARCH_READER_QUOTA:{} as DurableObjectNamespace,RESEARCH_READER_DAILY_LIMIT:"3"};
    expect(withEmbeddedResearchSource(configured).RESEARCH_SOURCE).toBeUndefined();
    expect(withEmbeddedResearchSource({...configured,RESEARCH_SOURCE_EMBEDDED_ENABLED:"true",BROWSER:undefined}).RESEARCH_SOURCE).toBeUndefined();
    expect(withEmbeddedResearchSource({...configured,RESEARCH_SOURCE_EMBEDDED_ENABLED:"true",RESEARCH_READER_QUOTA:undefined}).RESEARCH_SOURCE).toBeUndefined();
    expect(withEmbeddedResearchSource({...configured,RESEARCH_SOURCE_EMBEDDED_ENABLED:"true",RESEARCH_READER_DAILY_LIMIT:undefined}).RESEARCH_SOURCE).toBeUndefined();
    expect(withEmbeddedResearchSource({...configured,RESEARCH_SOURCE_EMBEDDED_ENABLED:"true",RESEARCH_READER_DAILY_LIMIT:"no"}).RESEARCH_SOURCE).toBeUndefined();
    expect(withEmbeddedResearchSource({...configured,RESEARCH_SOURCE_EMBEDDED_ENABLED:"true",RESEARCH_SOURCE:binding}).RESEARCH_SOURCE).toBe(binding);
    expect(withEmbeddedResearchSource({...configured,RESEARCH_SOURCE_EMBEDDED_ENABLED:"true"}).RESEARCH_SOURCE).toBeDefined();
  });
  it("does not call the reader when the shared quota refuses a reservation",async()=>{
    const {env,calls}=setup();
    const quota={idFromName:(name:string)=>name,get:()=>({fetch:async()=>new Response(null,{status:429,headers:{"Retry-After":"120"}})})} as unknown as DurableObjectNamespace;
    const configured={...env,DB:{} as D1Database,BROWSER:{} as Pick<BrowserRun,"quickAction">,RESEARCH_SOURCE_EMBEDDED_ENABLED:"true",
      RESEARCH_READER_QUOTA:quota,RESEARCH_READER_DAILY_LIMIT:"1"};
    const response=await withEmbeddedResearchSource(configured).RESEARCH_SOURCE!.fetch(request("sportsbook"));
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("120");
    expect(calls).toEqual([]);
  });
  it("provides read pages to both research and BEEMAX with one request per domain",async()=>{
    const {env,binding,calls}=setup();
    const response=await gateway.fetch(request("Research New York sportsbook regulations"),env);
    const data=await response.json() as {results:{url:string}[]};
    expect(response.status).toBe(200);expect(data.results).toHaveLength(2);expect(calls).toHaveLength(2);
    const adapter=new BoundResearchSourceAdapter(binding,"Research New York sportsbook regulations");
    const output=await adapter.summarize(await adapter.search("Research New York sportsbook regulations"));
    expect(output.citations).toHaveLength(2);expect(output.findings[0]?.citation).toBe("source-1");
    const sources=await searchWeb({BEEMAX_WEB_SEARCH:binding} as Env,"New York sportsbook regulations");
    expect(sources).toHaveLength(2);expect(sources[0]?.pageStatus).toBe("read");
  });
  it("fails closed without approved configuration and rejects non-allowlisted URLs",async()=>{
    const {env}=setup();
    expect((await gateway.fetch(request("sportsbook"),{...env,RESEARCH_SOURCE_CATALOG:undefined})).status).toBe(503);
    expect((await gateway.fetch(request("sportsbook"),{...env,WEB_ALLOWED_DOMAINS:"other.gov"})).status).toBe(503);
    expect((await gateway.fetch(request("sportsbook"),{...env,RESEARCH_SOURCE_CATALOG:JSON.stringify([{...entries[0],url:"http://localhost/"}])})).status).toBe(503);
  });
  it("propagates temporary reader failures for durable retry",async()=>{
    const {env}=setup(429,"120");
    const response=await gateway.fetch(request("sportsbook"),env);
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("120");
  });
  it("does not fetch catalog entries unrelated to the query",async()=>{
    const {env,calls}=setup();
    expect(await (await gateway.fetch(request("quantum computing"),env)).json()).toEqual({results:[]});
    expect(calls).toHaveLength(0);
  });
});
