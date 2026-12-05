<!-- coderabbit-ai-generated:v1 -->

# Curated research source service

`wrangler.research-source.toml` defines a private Cloudflare Worker that can serve both the `RESEARCH_SOURCE` and `BEEMAX_WEB_SEARCH` contracts. It uses the existing Cloudflare Browser Run reader and a small administrator supplied catalog. It does not use Brave and does not search the whole web. No sources, approved domains, live service or binding are configured by default.

## Configure after review

Provide `WEB_ALLOWED_DOMAINS` as comma-separated exact hostnames and `RESEARCH_SOURCE_CATALOG` as a JSON array of objects containing `url`, `title`, `source`, `publishedAt` and `keywords`. Each URL must be HTTPS, on an allowed hostname, and must have an explicitly verified publication or update timestamp. Use only sources approved for the intended work. The service searches the catalog metadata and keywords, then reads at most one matching page per domain and up to five domains per request. No catalog or invalid configuration fails closed.

The catalog is an operator assertion: the service does not independently authenticate the document title, owner or publication date. It returns the reader's extracted text and capture time; the research adapter applies its existing freshness and source-quality checks and requires Governor review. The service is a narrow lexical catalog, not a durable snapshot store, a vector index or a comprehensive web search engine. Source text remains untrusted and heuristic filtering cannot guarantee detection of injected instructions.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:59cfcc2bdda282dd96f21b3ac2e349c796f35c7bd5884b106a0f58de2ee623b9 -->

The reader checks robots.txt, enforces a shared per-domain delay and blocks redirects and subresources. The first request after a policy refresh may return a temporary error until the delay passes. If no source could be read, the service propagates the longest reported retry delay; the workflow runtime waits at least that long before trying again. Delays above 24 hours fail closed for operator review. A hostname allowlist does not prove DNS resolves to a public destination; validate network isolation and egress controls before production use.

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:d7aca89391d94c579962b2110b1ef2bda47192bb5a11f98a252142a054ed0bf9 -->

After deploying and validating the private Worker under the release process, an administrator may bind it to the Portal as `RESEARCH_SOURCE` and, if the curated catalog is suitable for chat, as `BEEMAX_WEB_SEARCH`. Configure `RESEARCH_EXECUTION_MODE=research` only after the existing research release gate is satisfied. Do not expose the Worker on a public route. Local tests use synthetic data; live source retrieval and deployment have not been verified.

## Optional embedded Portal reader

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:7bdb694dd7b00bf0a27781da874881da35b39f2dff48db607fde785ffb586a8d -->

The Portal Worker can instead use the same curated gateway internally, without deploying a third Worker. The explicit `RESEARCH_SOURCE` service binding takes precedence and is not governed by the embedded reader quota. Embedded research is disabled by default and requires `RESEARCH_SOURCE_EMBEDDED_ENABLED=true`, a valid approved catalog and domain list, `BROWSER` and `WEB_DOMAIN_READER` bindings, a `RESEARCH_READER_QUOTA` Durable Object binding, and a positive `RESEARCH_READER_DAILY_LIMIT`. The default limit is zero and the default Portal configuration does not create these bindings. Once enabled, the same source is used by HTTP execution and scheduled recovery.

The quota uses one shared Durable Object to reserve each attempted reader call across domains, before any reader or browser call. It counts unsuccessful attempts, including robots policy refreshes, and resets at midnight UTC. The limit can be set from 1 to 10000; an exhausted quota returns a retry delay until the next UTC day, while invalid configuration fails closed. The limit counts calls, not browser time or dollars.

After reviewing Cloudflare plan limits, network isolation, DNS and egress risks, and the release checklist, an administrator can add a `[browser]` binding named `BROWSER`, plus `WEB_DOMAIN_READER` and `RESEARCH_READER_QUOTA` Durable Object bindings to the Portal deployment configuration. The Portal exports `WebDomainReader` and `ResearchReaderQuota`; configure both as SQLite Durable Objects. Set the catalog, domain list, positive daily limit and embedded enable flag on that deployment. Set `RESEARCH_EXECUTION_MODE=research` and enable the existing production runtime gate only after validating the service. Catalog entries are not discovered or verified by Exa. Governor review is still required.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:3796d705228cfbb0d6f22b3ffceedd797734716854f31aa729e361a69b0d8ce7 -->

Browser Run and other Cloudflare resources have account-dependent limits and possible charges. As of December 5, 2026, Cloudflare documents 10 minutes of browser time per day on the Workers Free plan, shared across Browser Run methods. Check the actual account plan and usage before any live request. [Browser Run pricing](https://developers.cloudflare.com/browser-rendering/platform/pricing/) and [limits](https://developers.cloudflare.com/browser-rendering/platform/limits/) may change.

The Workers spending limit applies to Workers requests and CPU, excludes the subscription fee and separate product charges, and can be exceeded while usage is reported and blocking takes effect. It is therefore not an exact account-wide $0 cap. Durable Objects and other resources need their own account review. See [Cloudflare spending limits](https://developers.cloudflare.com/workers/platform/spend-management/). The reader's daily attempt limit also does not measure browser time or costs. Leave the embedded reader disabled until account usage, costs and release requirements have been reviewed.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:1b1def979965461c9c0842a32e4706eac6aa105daa82afc54db0bee3f56c7fb3 -->

A cold domain consumes a reader attempt to load its robots policy before a subsequent attempt can read the page. With a limit of one attempt per UTC day, the policy can expire before the next UTC reset, so a read may repeatedly stall. Allowance also depends on other requests sharing the quota; do not increase it without checking account limits. No real provider calls or live source verification were performed in local tests.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->
